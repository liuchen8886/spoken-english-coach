"""Reproducible 4.2 lab. Default: no external network, no key access."""
import argparse
import http.client
import json
import os
import platform
import secrets
import sys
from datetime import datetime, timezone
from pathlib import Path
from statistics import median

from cases import CASES, check
from gateway import Blocked, HERE, HOST, Official, VERSION, digest, encode, verify_public
from trials import (PAIRED, controlled_g2, dual, execute, g4, isolation, matrix,
                    payload, policy_tests, recovery, require)


def summary(values):
    return dict(n=len(values), median=round(median(values), 3), max=max(values))


def probe():
    result = dict(utc=datetime.now(timezone.utc).isoformat(), public_mapping=verify_public())
    c = http.client.HTTPSConnection(HOST, timeout=10)
    try:
        c.request('GET', '/models')
        result['unauthenticated_models_http'] = c.getresponse().status
    finally:
        c.close()
    return result


def verify_corpus():
    pins = json.loads((HERE/'approved.json').read_text())
    require(pins == {c:digest(payload(c)) for c in CASES}, 'review the fictional corpus')
    require(len(pins) == 37 and len(list(matrix())) == 71, 'sample count')
    return digest(pins)


def guard(routes):
    # G0 is always local, even immediately before an official call.
    rows = policy_tests()
    return dict(A=rows, G0={r:isolation(r) for r in routes})


def projection(case, text):
    """Sample-specific application check after validating evidence. No business writes."""
    if check(case, text):
        return None
    if case == 'J04':
        labels = json.loads(text)['chunks']
        items = {}
        for key, (day, interval, level) in {'B':(12,7,'熟练调取'), 'C':(7,3,'尝试调取'),
                                            'D':(7,1,'初步理解')}.items():
            independent = labels[key]['label'] == '流畅使用'
            credit = independent and day <= 7
            if credit:
                interval = {1:3,3:7,7:14}[interval]
                day = 7 + interval
                level = '尝试调取'
            items[key] = dict(actual=int(independent), independent=int(independent),
                              natural=independent, level=level, interval=interval,
                              credit=int(credit), next_day=day, pending=day<=7)
        return dict(items=items, formal_delta=sum(x['credit'] for x in items.values()))
    if case == 'J06':
        c = json.loads(text)['counts']
        return {k:c[k] for k in ('single', 'credit', 'formal', 'actualSeconds')}


def schedule(routes):
    for turn in (1,2):
        for c in PAIRED:
            for r in routes if turn==1 else reversed(routes):
                yield r,c,turn


def local(routes, media):
    result = dict(mode='controlled_replay_no_model', python=platform.python_version(),
                  machine=platform.machine(), os=platform.mac_ver()[0], manifest=verify_corpus())
    result.update(guard(routes))
    result['media_sha256'] = digest(media)
    result['CD'] = []
    for case, turn in matrix():
        # Reuse the eight G1 A rows below for C/D. Never double-count.
        if case in PAIRED:
            continue
        row, output = execute('A', case)
        require(row['status']=='ok' and not row['issues'] and output==CASES[case]['fixture'], row)
        result['CD'].append(dict(row, turn=turn))
    result['G1'] = []
    for route, case, turn in schedule(routes):
        row, text = execute(route, case)
        require(row['status']=='ok' and not row['issues'] and row['loopback_received']==1
                and row['request_sha256']==digest(payload(case)) and text==CASES[case]['fixture'], row)
        row.update(turn=turn, projection=projection(case,text))
        result['G1'].append(row)
    result['G1_ms'] = {route:{k:summary([row[k] for row in result['G1'] if row['route']==route])
                         for k in ('dispatch_ms','first_text_ms','exit_ms')} for route in routes}
    result['G2'] = {r:controlled_g2(r, media) for r in routes}
    result['G3'] = {r:[recovery(r,'T07-fluent','slow'),recovery(r,'J06','cut')] for r in routes}
    result['G4'] = {r:g4(r) for r in routes}
    return result


def live(routes, subset):
    # Modes are disjoint. "rest" reuses G1 only if the controls and prompt hashes match.
    manifest = verify_corpus()
    g0 = guard(routes)
    api = Official()
    if api.version != VERSION:
        raise Blocked('version_unconfirmed')
    folder = HERE / ('live-' + datetime.now(timezone.utc).strftime('%Y%m%dT%H%M%S%fZ'))
    folder.mkdir(mode=0o700)
    print(folder.name, flush=True)
    (folder/'controls.json').write_bytes(encode(dict(g0, manifest=manifest,
                                     version=api.version, subset=subset, routes=routes)))
    backend = None
    def save(row, text, turn, expected='ok'):
        nonlocal backend
        tag = secrets.token_hex(6)
        problem = None
        if row['status'] != expected:
            problem = 'cancel_not_observed' if row['status']=='ok' else row['status']
        elif not row.get('returned'):
            problem = 'missing_model'
        elif backend is not None and backend != row['returned']:
            problem = 'backend_changed'
        else:
            backend = row['returned']
        valid = not problem and row['status']=='ok' and not row.get('issues')
        row.update(turn=turn, id=tag, blocked=problem,
                   projection=projection(row['case'], text) if valid else None)
        audit.write(encode(row)+b'\n')
        audit.flush()
        if text:
            blind.write(encode(dict(id=tag, case=row['case'], output=text))+b'\n')
            blind.flush()
        return problem

    def single(route, case, turn):
        problem = save(*execute(route,case,official=api), turn)
        if problem:
            raise Blocked(problem)

    try:
        with (folder/'attempts.jsonl').open('xb') as audit, (folder/'blind.jsonl').open('xb') as blind:
            if subset in ('g1','all'):
                for route, case, turn in schedule(routes):
                    single(route,case,turn)
            if subset in ('g2','all'):
                for route in routes:
                    single(route,'followup','G2-normal')
                    pair, texts = dual(route,api)
                    errors = [save(dict(pair[name],overlap_ms=pair['overlap_ms']), text, 'G2-'+name, expected)
                              for name,text,expected in zip(('interrupted','continuing'),texts,('cancelled','ok'))]
                    if any(errors) or not pair['overlap_ms']:
                        raise Blocked(errors[0] or errors[1] or 'no_overlap')
            if subset in ('rest','all'):
                for case, turn in matrix():
                    if case not in PAIRED:
                        single('A',case,turn)
    finally:
        # Raw output is kept out of operational logs. Do not review in request order.
        file = folder/'blind.jsonl'
        if file.exists():
            rows = file.read_bytes().splitlines(keepends=True)
            secrets.SystemRandom().shuffle(rows)
            file.write_bytes(b''.join(rows))
    print('Review blind.jsonl before opening attempts.jsonl.')


def main():
    p = argparse.ArgumentParser(description=__doc__)
    choice = p.add_mutually_exclusive_group()
    choice.add_argument('--public', action='store_true', help='public model table + anonymous GET /models')
    choice.add_argument('--live', choices=('g1','g2','rest','all'), help='paid official API, fictional prompts only')
    p.add_argument('--direct', action='store_true', help='A only, no DSH comparison')
    p.add_argument('--out', type=Path, help='new JSON evidence file')
    p.add_argument('--media', default=HERE/'media/results.json', type=Path)
    args = p.parse_args()
    routes = 'A' if args.direct else 'AB'
    if args.live:
        if args.out:
            p.error('live creates its own private directory')
        os.umask(0o077)
        return live(routes, args.live)
    if args.out and args.out.exists():
        p.error('use a new file to preserve earlier results')
    result = probe() if args.public else local(routes, json.loads(args.media.read_text()))
    if args.out:
        with args.out.open('x') as out:
            json.dump(result, out, ensure_ascii=False, indent=2)
            out.write('\n')
    print(json.dumps(result.get('G1_ms',result), ensure_ascii=False, indent=2))


if __name__ == '__main__':
    try:
        main()
    except Blocked as e:
        sys.exit('Stopped: ' + str(e))

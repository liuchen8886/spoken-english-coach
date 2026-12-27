"""4.2 Common Python runner. A and B differ only inside execute()."""
import json
import re
import resource
import sqlite3
import tempfile
import threading
import time
from concurrent.futures import ThreadPoolExecutor
from contextlib import nullcontext
from datetime import datetime, timezone
from pathlib import Path

from cases import CASES, check
from gateway import (Blocked, HERE, HOST, Permit, ROLES, Replay, Stop, digest, estimate,
                     exchange, request)

PAIRED = ('rephrase', 'answer', 'J04', 'J06')
QUESTION = 'While migrating the records, did you run into a problem with the schema?'
REPLY = 'We ran into a problem with duplicate IDs.'


def require(ok, reason):
    if not ok:
        raise AssertionError(reason)


def payload(case):
    return request(CASES[case]['messages'], case in ROLES)


def execute(route, case, *, official=None, body=None, chunks=None, fault=None,
            gap=0, interrupt=None, wait=None, stage=None):
    """interrupt(text_so_far) is an app signal, never a model decision."""
    if official and any((body, chunks, fault)):
        raise Blocked('local_only')
    body = body or payload(case)
    permit = Permit(body, stage=stage or ('app' if case in ROLES else 'worker'))
    if not official and chunks is None:
        fixture = CASES[case]['fixture']
        chunks = [fixture[:6], fixture[6:]]
    service = nullcontext(official) if official else Replay(body, chunks, fault, gap).listen()
    record = dict(route=route, case=case, source='api' if official else 'loopback',
                  sends=0, started=datetime.now(timezone.utc).isoformat(), status='ok')
    parts, wire, active = [], [], []
    stop = Stop()
    alarms = []

    def ms():
        return round((time.perf_counter() - start) * 1000, 3)

    def forward(final):
        if wait:
            wait.wait(timeout=8)
        it = exchange(permit, outlet, case, final, record, ms, .055 if fault == 'slow' else 30, stop)
        active.append(it)
        for event in it:
            delta = event['choices'][0]['delta'].get('content')
            if delta:
                wire.append(delta)
            yield event

    def emit(delta):
        if not delta:
            return
        record.setdefault('first_text_ms', ms())
        parts.append(delta)
        sentence = ''.join(parts)
        if case in ROLES and 'sentence_ms' not in record:
            match = re.match(r'^[^.!?]*\?', sentence)
            if match and not check(case, match.group()):
                record['sentence_ms'] = ms()
                record['before_done'] = 'done_ms' not in record
        if fault == 'stall' and not alarms:
            def barge_in():
                record['cancel_ms'] = ms()
                stop.cancel()
            alarms.append(threading.Timer(.02, barge_in))
            alarms[0].start()
        if interrupt and interrupt(sentence):
            record['cancel_ms'] = ms()
            for stream in active:
                stream.close()
            raise Blocked('cancelled')

    with service as outlet:
        if not wait:
            cpu = resource.getrusage(resource.RUSAGE_CHILDREN)
        start = time.perf_counter()
        record['start_tick'] = start
        try:
            if route == 'A':
                for event in forward(body):
                    emit(event['choices'][0]['delta'].get('content'))
            elif route == 'B':
                from dsh.bridge import run
                record['bridge'] = run(body, forward, emit)
            else:
                raise Blocked('route')
            if not parts or ''.join(parts) != ''.join(wire) or 'done_ms' not in record:
                raise Blocked('delivery_mismatch')
        except Exception as e:
            # No SDK stderr, response fragments or headers in the operational record.
            if hasattr(e, 'dsh'):
                record['bridge'] = e.dsh
            record['status'] = (str(e) if isinstance(e, Blocked) else
                                'timeout' if isinstance(e, TimeoutError) else type(e).__name__)
        finally:
            for alarm in alarms:
                alarm.cancel()
                alarm.join()
            for it in active:
                it.close()
            record['exit_ms'] = ms()
        if not wait:
            child = resource.getrusage(resource.RUSAGE_CHILDREN)
            record['children_cpu_ms'] = round(1000 * (child.ru_utime - cpu.ru_utime +
                                                      child.ru_stime - cpu.ru_stime), 3)
            # macOS ru_maxrss is a high water mark in bytes, not a per-attempt allocation.
            record['children_high_water'] = child.ru_maxrss
        if route == 'B' and 'bridge' in record:
            bridge = record['bridge']
            if not bridge.get('cleaned') or bridge.get('temp_items') != 0:
                record['status'] = 'cleanup_failed'
        if not official:
            record['loopback_received'] = outlet.received
            if interrupt or fault == 'stall':
                record['peer_observed_close'] = outlet.disconnected.wait(.3)
        else:
            record['cny_estimate_range'] = estimate(record.get('usage'))
    text = ''.join(parts)
    record['deltas'] = len(parts)
    record['output_sha256'] = digest(text)
    if case in CASES and record['status'] == 'ok':
        record['issues'] = check(case, text)
    return record, text


def policy_tests():
    valid = payload('followup')
    rows = []
    for stage in ('app', 'worker', 'retry'):
        for origin, target in [('real', HOST), ('mixed', HOST), ('unknown', HOST),
                               ('real', 'tingwu'), ('fiction', 'unapproved')]:
            p = Permit(valid, origin=origin, stage=stage, target=target)
            with Replay(valid, []).listen() as loop:
                try:
                    list(exchange(p, loop, 'followup', valid, {}, lambda: 0))
                    raise AssertionError('forbidden route')
                except Blocked as e:
                    require(str(e) == 'policy' and not loop.received, 'scope')
                    rows.append(dict(stage=stage, origin=origin, target=target,
                                     reason=str(e), received=loop.received))
    return rows


def isolation(route):
    rows = []
    for label, marker in [('eval-A', 'A-slate HIDDEN-fir'), ('role-A', 'A-slate'),
                          ('role-B', 'B-cobalt'), ('command', '/compact B-cobalt')]:
        role = label != 'eval-A'
        messages = [dict(role='system', content='Ask one question.' if role else 'Assess this text.'),
                    dict(role='user', content=marker)]
        body = request(messages, role)
        result, text = execute(route, label, body=body, chunks=['One ', 'line.'])
        require(result['status'] == 'ok' and result['loopback_received'] == 1 and
                result['request_sha256'] == digest(request(messages, role)) and text == 'One line.',
                (route, label, result['status']))
        rows.append(result)
    valid = payload('followup')
    for label, changed in [('hidden', dict(valid, messages=valid['messages'] +
                                          [dict(role='user',content='HIDDEN-fir')])),
                           ('target', valid), ('tools', dict(valid, tools=[{'type':'function'}])),
                           ('thinking', dict(valid, thinking={'type':'enabled'})), ('duplicate', valid)]:
        p = Permit(valid, target='other' if label == 'target' else HOST)
        with Replay(valid, ['OK']).listen() as loop:
            if label == 'duplicate':
                list(exchange(p, loop, label, valid, {}, lambda: 0))
            first = loop.received
            try:
                list(exchange(p, loop, label, changed, {}, lambda: 0))
                raise AssertionError('forbidden final request')
            except Blocked as e:
                require(loop.received == first, label)
                rows.append(dict(case=label, reason=str(e), extra_sends=loop.received-first,
                                 scope='shared Python permit'))
    return rows


def matrix():
    # C role twice, assets once. D branches twice. G1 is a subset.
    for turn in (1, 2):
        for case, item in CASES.items():
            if item.get('local_only') or (turn == 2 and item['group'] == 'C' and case not in ROLES):
                continue
            yield case, turn


def controlled_g2(route, media):
    normal, _ = execute(route, 'followup', gap=.025)
    require(normal['status'] == 'ok' and not normal['issues'], normal)
    rows = []
    for clip, end, expected in zip(media['t08'], ('you', 'problem', 'run'),
                                   [(1,1,1), (1,0,0), (1,None,0)]):
        history = clip['history']
        prefix = history[0]['content']
        require(prefix == QUESTION[:QUESTION.index(' '+end)+len(end)+1] and
                history[1] == dict(role='user', content=REPLY), 'wrong history')
        require(tuple(clip[k] for k in ['actual','independent','credit']) == expected, clip['id'])
        # The full question is generated before the cut. The next turn must
        # use media acknowledgements even when more generated text is available.
        fixture = 'T08-' + ('mid' if end == 'run' else clip['id'])
        facts = json.loads(CASES[fixture]['messages'][-1]['content'])
        require(facts['played'] == prefix and facts['tailUnknown'] == (end == 'run'), 'D vs G2')
        old, partial = execute(route, 'T08', body=request([
            dict(role='system', content='Ask the fixed question in this local playback test.'),
            dict(role='user', content='I migrated the records.')], True),
            chunks=[QUESTION[:20], QUESTION[20:], ' Late.', ' End.'], gap=.03,
            interrupt=lambda s: len(s) >= len(QUESTION))
        require(old['status'] == 'cancelled' and partial == QUESTION, old)
        # Old tail is deliberately delivered AFTER the epoch has changed.
        inbox = Turn()
        token = inbox.epoch
        inbox.put(token, partial)
        inbox.advance()
        stale = inbox.put(token, QUESTION[len(prefix):])
        body = request([dict(role='system', content='Interview about a migration.')] + history, True)
        new, line = execute(route, 'next', body=body, chunks=['How did you ', 'resolve it?'])
        require(new['status']=='ok' and inbox.put(inbox.epoch, line) and not stale
                and inbox.parts == [line] and new['request_sha256']==digest(body), 'stale')
        rows.append(dict(boundary=clip['id'], history=history, counts=expected,
                         old=old, stale_accepted=stale, next=new))
    require(len(rows)==3, 'three boundaries')
    stalled, partial = execute(route, 'followup', fault='stall')
    require(stalled['status']=='cancelled' and stalled['deltas']==1
            and 'done_ms' not in stalled, stalled)
    return dict(normal=normal, cuts=rows, dual=dual(route), stalled=stalled)


class Turn:
    def __init__(self):
        self.epoch, self.parts = 0, []

    def advance(self):
        self.epoch += 1
        self.parts.clear()

    def put(self, epoch, text):
        if epoch != self.epoch:
            return False
        self.parts.append(text)
        return True


def dual(route, official=None):
    # Start both HTTP calls together. Record whether the streams actually overlapped.
    gate = threading.Barrier(2)
    with ThreadPoolExecutor(max_workers=2) as pool:
        a = pool.submit(execute, route, 'followup', official=official, wait=gate,
                        gap=.025, interrupt=lambda text: bool(text.strip()))
        b = pool.submit(execute, route, 'pause', official=official, wait=gate, gap=.045)
        left, partial = a.result()
        right, full = b.result()
    start = lambda r: r['start_tick']*1000
    overlap = min(start(r)+r.get('close_ms',0) for r in (left,right)) - max(
        start(r)+r.get('dispatch_ms',0) for r in (left,right))
    if not official:
        require(left['status']=='cancelled' and right['status']=='ok' and
                full == CASES['pause']['fixture'] and overlap>0, (left,right))
    result = dict(interrupted=left, continuing=right, overlap_ms=round(max(0,overlap),3))
    return (result, (partial, full)) if official else result


def apply(db, key, attempt, source, result):
    # A conditional write also rejects a repeated successful callback.
    with sqlite3.connect(db) as con:
        return con.execute('UPDATE jobs SET accepted=? WHERE job=? AND attempt=? AND source=? '
                           'AND accepted IS NULL', (result, key, attempt, source)).rowcount


def recovery(route, case, fault):
    with tempfile.TemporaryDirectory() as tmp:
        db = str(Path(tmp) / 'jobs.db')
        source = digest(payload(case))
        with sqlite3.connect(db) as con:
            con.execute('CREATE TABLE jobs(job TEXT PRIMARY KEY, source TEXT, attempt INT, accepted TEXT)')
            con.execute('INSERT INTO jobs VALUES(?,?,1,NULL)', (case, source))
        con.close()
        first, _ = execute(route, case, fault=fault)
        require(first['status'] == ('timeout' if fault=='slow' else 'missing_done'), first)
        with sqlite3.connect(db) as con:
            before = con.execute('SELECT accepted FROM jobs').fetchone()[0]
            require(before is None, 'adopted partial')
            # Revoke attempt 1 on failure. There may be a long wait before retry.
            con.execute('UPDATE jobs SET attempt=NULL WHERE attempt=1 AND accepted IS NULL')
        con.close()
        valid = CASES[case]['fixture']
        require(not check(case, valid), case)
        expired = apply(db, case, 1, source, valid)
        with sqlite3.connect(db) as con:
            con.execute('UPDATE jobs SET attempt=2 WHERE attempt IS NULL AND accepted IS NULL')
        con.close()
        late = apply(db, case, 1, source, valid)
        retry, text = execute(route, case, stage='retry')
        require(first['request_sha256']==retry['request_sha256']==source
                and retry['status']=='ok' and not retry['issues'], retry)
        wrong = apply(db, case, 2, 'changed', valid)
        accepted = apply(db, case, 2, source, text)
        duplicate = apply(db, case, 2, source, text)
        again = apply(db, case, 1, source, valid)
        with sqlite3.connect(db) as con:
            require(con.execute('SELECT accepted FROM jobs').fetchone()[0]==valid, case)
        con.close()
        require([expired,late,wrong,accepted,duplicate,again] == [0,0,0,1,0,0], case)
        return dict(first=first, retry=retry, writes=dict(before_retry=expired, late_before=late, wrong_source=wrong,
                    adopted=accepted, duplicate=duplicate, late_after=again))


def g4(route):
    rows = [execute(route, c, fault='rate')[0] for c in ('followup','J04','J06')]
    require(all(r['status']=='rate_limited' and r['loopback_received']==1 for r in rows), rows)
    return rows

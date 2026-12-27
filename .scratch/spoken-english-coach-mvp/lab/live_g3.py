"""Real DeepSeek API G3: interrupted stream, retry, and late-result rejection."""
import json
import tempfile
from datetime import datetime, timezone
from pathlib import Path
import sqlite3

from cases import CASES, check
from gateway import Official, digest
from trials import apply, execute, payload, require

ROUTES = ('A', 'B')
CASES_TO_RUN = ('T07-fluent', 'J06')


def record_result(route, case, first, retry, writes, partial, text):
    return {
        'route': route,
        'case': case,
        'first_status': first['status'],
        'retry_status': retry['status'],
        'first_exit_ms': first.get('exit_ms'),
        'retry_exit_ms': retry.get('exit_ms'),
        'first_usage': first.get('usage'),
        'retry_usage': retry.get('usage'),
        'retry_cost_estimate_cny': retry.get('cny_estimate_range'),
        'writes': writes,
        'partial_output_sha256': digest(partial),
        'retry_output_sha256': digest(text),
        'retry_issues': check(case, text) if retry['status'] == 'ok' else None,
    }


def run_one(route, case, api):
    with tempfile.TemporaryDirectory() as tmp:
        db = str(Path(tmp) / 'jobs.db')
        source = digest(payload(case))
        with sqlite3.connect(db) as con:
            con.execute('CREATE TABLE jobs(job TEXT PRIMARY KEY, source TEXT, attempt INT, accepted TEXT)')
            con.execute('INSERT INTO jobs VALUES(?,?,1,NULL)', (case, source))
        con.close()

        first, partial = execute(
            route,
            case,
            official=api,
            stage='worker',
            interrupt=lambda text: bool(text.strip()),
        )
        require(first['status'] == 'cancelled', first)
        require(bool(partial), 'no partial output')

        with sqlite3.connect(db) as con:
            con.execute('UPDATE jobs SET attempt=NULL WHERE attempt=1 AND accepted IS NULL')
        con.close()

        before_retry = apply(db, case, 1, source, partial)

        with sqlite3.connect(db) as con:
            con.execute('UPDATE jobs SET attempt=2 WHERE attempt IS NULL AND accepted IS NULL')
        con.close()

        retry, text = execute(
            route,
            case,
            official=api,
            stage='retry',
        )
        require(retry['status'] == 'ok', retry)
        require(first['request_sha256'] == retry['request_sha256'] == source, 'request changed')

        wrong_source = apply(db, case, 2, 'changed', text)
        accepted = apply(db, case, 2, source, text)
        duplicate = apply(db, case, 2, source, text)
        late_after = apply(db, case, 1, source, partial)

        with sqlite3.connect(db) as con:
            stored = con.execute('SELECT accepted FROM jobs').fetchone()[0]
        con.close()

        require(stored == text, 'wrong result stored')
        require([before_retry, wrong_source, accepted, duplicate, late_after] == [0, 0, 1, 0, 0], 'write order failed')

        return record_result(route, case, first, retry, {
            'before_retry': before_retry,
            'wrong_source': wrong_source,
            'accepted': accepted,
            'duplicate': duplicate,
            'late_after': late_after,
        }, partial, text)


def main():
    api = Official()
    result = {
        'mode': 'real DeepSeek API, interrupted stream and retry',
        'at': datetime.now(timezone.utc).isoformat(),
        'routes': list(ROUTES),
        'cases': list(CASES_TO_RUN),
        'runs': [],
    }
    for route in ROUTES:
        for case in CASES_TO_RUN:
            result['runs'].append(run_one(route, case, api))
    out = Path('live-g3-results.json')
    out.write_text(json.dumps(result, ensure_ascii=False, indent=2) + '\n')
    print(json.dumps(result, ensure_ascii=False, indent=2))


if __name__ == '__main__':
    main()

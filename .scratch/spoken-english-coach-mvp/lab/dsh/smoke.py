"""Offline DSH isolation smoke test. No HTTP, user configuration or credentials."""
import json
from datetime import datetime, timezone
from hashlib import sha256

from bridge import ROOT, IsolationError, run


def expect(ok):
    if not ok:
        raise AssertionError('unexpected result')


def body(prompt='One question.'):
    return dict(model='deepseek-flash', temperature=0.2, max_tokens=128,
                stream=True, stream_options={'include_usage':True}, thinking={'type':'disabled'},
                messages=[dict(role='system',content=prompt),
                          dict(role='assistant',content='What changed?'),
                          dict(role='user',content='/compact Is that a question?')])


def check_case(kind):
    opened, received = [], []

    def exchange(final):
        opened.append(final)
        if kind == 'timeout':
            raise TimeoutError
        if kind == 'tool':
            yield {'choices':[{'delta':{'tool_calls':[{'name':'blocked'}]}}]}
            return
        yield {'choices':[{'delta':{'content':'Could you '}}]}
        expect(received == ['Could you '])
        yield {'choices':[{'delta':{'content':'expand?'}}]}
        yield {'choices':[{'delta':{},'finish_reason':'stop'}]}

    def emit(text):
        received.append(text)
        if kind == 'cancel':
            raise InterruptedError

    data = body()
    if kind == 'extra_field':
        data['dsh_session_log'] = {}
    if kind == 'wrong_model':
        data['model'] = 'unapproved'
    if kind == 'drift':
        # DSH trims a section; this must never silently change the authorized message.
        data = body('  One question.  ')
    try:
        stats = run(data, exchange, emit)
        status = 'ok'
    except (TimeoutError, InterruptedError, IsolationError) as exc:
        stats = getattr(exc, "dsh", {})
        status = type(exc).__name__
    expect(status == {'ordinary':'ok','cancel':'InterruptedError','timeout':'TimeoutError'}.get(
        kind, 'IsolationError'))
    expect(opened == ([] if kind in ('drift','wrong_model','extra_field') else [body()]))
    expect(len(received) == {'ordinary':2,'cancel':1}.get(kind,0))
    expect(bool(stats) == (kind not in ('wrong_model','extra_field')))
    if stats:
        expect(stats['cleaned'] and not stats['temp_items'] and 'exit_code' in stats)
    return dict(case=kind,status=status,exchanges=len(opened),deltas=len(received),stats=stats)


if __name__ == '__main__':
    result = dict(at=datetime.now(timezone.utc).isoformat(),mode='in-memory fixture',
                  files={name:sha256((ROOT/name).read_bytes()).hexdigest()
                         for name in ['package-lock.json','agent.mts','bridge.py','restricted.sb','smoke.py']},
                  runs=[])
    for case in ['ordinary','drift','cancel','timeout','tool','wrong_model','extra_field']:
        result['runs'].append(check_case(case))
    print(json.dumps(result,indent=2))

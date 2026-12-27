"""macOS-only DSH subprocess. No alternate transport, credential or fallback."""
import json
import os
import select
import subprocess
import tempfile
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parent
PLUGINS = ['LlmRuntime', 'SessionStore', 'PersistedSessionDataService',
           'SessionProjectionRegistry', 'SystemPrompt', 'ToolsService',
           'native-tool-registry', 'AgentRegistry', 'AgentLoop']


class IsolationError(RuntimeError):
    pass


def check(condition):
    if not condition:
        raise IsolationError('DSH isolation, protocol or parity failed')


def encoded(value):
    return json.dumps(value, ensure_ascii=False, sort_keys=True, allow_nan=False).encode()


def start(work):
    paths = dict(NODE=ROOT/'.runtime/node', MODULES=ROOT/'node_modules',
                 ENTRY=ROOT/'agent.mts', MANIFEST=ROOT/'package.json', WORK=work)
    check(all(path.exists() for path in paths.values()))
    command = ['/usr/bin/sandbox-exec']
    for key, path in paths.items():
        command.extend(['-D', f'{key}={path}'])
    command.extend(['-f', ROOT/'restricted.sb', paths['NODE'], paths['ENTRY']])
    return subprocess.Popen(command, stdin=subprocess.PIPE, stdout=subprocess.PIPE,
                            stderr=subprocess.DEVNULL, cwd=work, close_fds=True,
                            env={'HOME': str(work), 'TMPDIR': str(work)})


def lines(proc):
    pending = bytearray()
    while True:
        deadline = time.monotonic() + 5
        while b'\n' not in pending:
            if not select.select([proc.stdout], [], [], max(0, deadline-time.monotonic()))[0]:
                raise TimeoutError('DSH pipe')
            buf = os.read(proc.stdout.fileno(), 65536)
            check(buf and len(pending) < 1024*1024)
            pending.extend(buf)
        line, _, pending = pending.partition(b'\n')
        try:
            value = json.loads(line)
        except ValueError:
            raise IsolationError('invalid DSH frame') from None
        check(type(value) is dict)
        yield value


def run(request, exchange, emit):
    """Run one attempt. exchange owns the upstream deadline, credentials and permit."""
    beginning = time.perf_counter()

    def ms():
        return round((time.perf_counter() - beginning)*1000, 3)

    messages = request['messages']
    check(messages[0]['role'] == 'system' and messages[-1]['role'] == 'user')
    check(all(set(m) == {'role','content'} and type(m['content']) is str
              and m['role'] in ('assistant','user','system') for m in messages))
    allowed = dict(model='deepseek-flash', messages=messages, stream=True, temperature=0.2,
                   max_tokens=request['max_tokens'], stream_options={'include_usage':True},
                   thinking={'type':'disabled'})
    check(allowed['max_tokens'] in (128, 2048) and encoded(request) == encoded(allowed))
    stats = {}
    try:
        with tempfile.TemporaryDirectory(dir='/private/tmp', prefix='coach-turn-') as temp:
            work = Path(temp)
            proc = start(work)
            events = lines(proc)
            upstream = None

            def send(value):
                proc.stdin.write(encoded(value) + b'\n')
                proc.stdin.flush()

            try:
                hello = next(events)
                check(hello == dict(node='v24.22.3', plugins=PLUGINS, providers=['coach-gate'],
                                    probes=dict(read='EPERM', write='EPERM', connect='EPERM')))
                stats.update(hello, startup_ms=ms())
                send(allowed)
                wire = next(events)
                check(encoded(wire) == encoded(dict(request=allowed, loop=True, tools=0)))
                stats.update(loop=True, tools=0, parity=True, ready_ms=ms())
                upstream = iter(exchange(wire['request']))
                finished = False
                frames = 0
                for event in events:
                    if event == {'next':True} and not finished:
                        try:
                            part = next(upstream)
                        except StopIteration:
                            finished = True
                            send({'end':True})
                        else:
                            send({'chunk':part})
                    elif set(event) == {'delta'} and not finished:
                        frames += 1
                        emit(event['delta'])
                    elif set(event) == {'done'} and finished:
                        info = event['done']
                        check(info['calls'] == 1 and info['frames'] == frames)
                        stats.update(info)
                        check(proc.wait(timeout=3) == 0)
                        check(not proc.stdout.read(1))
                        break
                    else:
                        raise IsolationError('unexpected DSH event')
            finally:
                if proc.poll() is None:
                    proc.kill()
                stats.update(exit_code=proc.wait(), reaped_ms=ms())
                proc.stdout.close()
                proc.stdin.close()
                stats['temp_items'] = len(list(work.iterdir()))
                if hasattr(upstream, 'close'):
                    upstream.close()
        check(stats['temp_items'] == 0 and not work.exists())
        stats.update(cleaned=True)
        return stats
    except BaseException as error:
        # Preserve app exceptions (including cancellation) and publish only metadata.
        if 'work' in locals():
            stats.update(cleaned=not work.exists())
        error.dsh = stats
        raise

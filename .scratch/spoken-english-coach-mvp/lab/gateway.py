"""Closed corpus only. Loopback HTTP and official HTTPS use the same SSE reader."""
import hashlib
import http.client
import json
import os
import re
import stat
import socket
import threading
import time
from contextlib import contextmanager
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

MODEL = 'deepseek-flash'
VERSION = 'DeepSeek-V4.1-Flash-1214'
HOST = 'api.deepseek.com'
PATH = '/chat/completions'
KEYFILE = Path.home() / '.config/spoken-english-coach/deepseek.key'
ROLES = ('followup', 'repeat', 'rephrase', 'answer', 'pause', 'silence')
HERE = Path(__file__).resolve().parent


class Blocked(Exception):
    """Never add provider bodies, credentials or prompts to exception text."""


def encode(obj):
    return json.dumps(obj, sort_keys=True, separators=(',', ':'), ensure_ascii=False,
                      allow_nan=False).encode()


def digest(obj):
    return hashlib.sha256(encode(obj)).hexdigest()


def request(messages, role=False):
    if not messages or messages[-1]['role'] != 'user' or any(
        set(m) != {'role', 'content'} or m['role'] not in ('system', 'assistant', 'user')
        or not isinstance(m['content'], str) or not m['content'].strip() for m in messages
    ):
        raise Blocked('invalid_messages')
    return dict(model=MODEL, messages=messages, stream=True, stream_options={'include_usage': True},
                thinking={'type': 'disabled'}, max_tokens=128 if role else 2048, temperature=0.2)


def mapping(html):
    rows = [' '.join(re.sub('<[^>]*>', ' ', r).split())
            for r in re.findall(r'<tr\b.*?</tr>', html, re.S)]
    if not (any(r.startswith('模型 ' + MODEL + ' ') for r in rows)
            and any(r.startswith('模型版本 ' + VERSION + ' ') for r in rows)):
        raise Blocked('version_unconfirmed')
    return VERSION


def verify_public():
    c = http.client.HTTPSConnection('api-docs.deepseek.com', timeout=10)
    try:
        c.request('GET', '/zh-cn/quick_start/pricing/')
        r = c.getresponse()
        if r.status != 200:
            raise Blocked('pricing_unavailable')
        return mapping(r.read().decode())
    finally:
        c.close()


def credential():
    key = os.environ.get('DEEPSEEK_API_KEY')
    if not key:
        if not KEYFILE.exists():
            raise Blocked('missing_key')
        info = KEYFILE.lstat()
        if not stat.S_ISREG(info.st_mode) or info.st_uid != os.getuid() or info.st_mode & 0o077:
            raise Blocked('private_key_file_required')
        key = KEYFILE.read_text().strip()
    if not re.fullmatch(r'sk-[a-zA-Z0-9_-]+', key):
        raise Blocked('invalid_key_format')
    return key


def estimate(usage):
    # CNY, not a bill. Do not infer zero cost for interrupted streams.
    if not usage:
        return None
    hit, miss, out = (usage.get(k) for k in ('prompt_cache_hit_tokens',
                                            'prompt_cache_miss_tokens', 'completion_tokens'))
    if any(type(n) is not int or n < 0 for n in (hit, miss, out)):
        return None
    if hit + miss != usage.get('prompt_tokens'):
        return None
    return [round((hit * .02 + miss + out * 4) * factor / 1_000_000, 8) for factor in (1, 2)]


def stream(response, stats, deadline):
    if response.status != 200:
        raise Blocked('rate_limited' if response.status == 429 else 'http_%d' % response.status)
    if response.getheader('Content-Type', '').split(';')[0] != 'text/event-stream':
        raise Blocked('unexpected_response')
    ended = False
    for raw in response:
        if time.monotonic() > deadline:
            raise TimeoutError
        raw = raw.strip()
        if not raw or raw.startswith(b':'):
            continue
        if not raw.startswith(b'data:'):
            raise Blocked('bad_sse')
        data = raw[5:].strip()
        if data == b'[DONE]':
            if not ended:
                raise Blocked('missing_stop')
            return
        obj = json.loads(data)
        if ended or obj.get('model') not in (MODEL, VERSION, VERSION.lower()):
            raise Blocked('unexpected_model_or_event')
        if len(obj.get('choices', [])) != 1:
            raise Blocked('choice_count')
        choice = obj['choices'][0]
        delta = choice['delta']
        if delta.get('tool_calls') or delta.get('reasoning_content') or delta.get('function_call'):
            raise Blocked('unexpected_capability')
        stamp = (obj['model'], obj.get('system_fingerprint'))
        if 'returned' in stats and stamp != stats['returned']:
            raise Blocked('backend_changed')
        stats['returned'] = stamp
        if obj.get('usage'):
            stats['usage'] = {k: v for k, v in obj['usage'].items() if type(v) is int}
        if choice.get('finish_reason') is not None:
            if choice['finish_reason'] != 'stop':
                raise Blocked('unfinished')
            ended = True
        yield obj
    raise Blocked('missing_done')


class Permit:
    """One attempt. Bind route, origin and the complete final API payload."""
    def __init__(self, expected, *, origin='fiction', target=HOST, stage='app'):
        self.body = encode(expected)
        self.origin, self.target, self.stage = origin, target, stage
        self.lock = threading.Lock()
        self.used = False

    def take(self, final):
        with self.lock:
            if self.used:
                raise Blocked('repeat')
            self.used = True
            if self.origin != 'fiction' or self.target != HOST or self.stage not in ('app','worker','retry'):
                raise Blocked('policy')
            if encode(final) != self.body:
                raise Blocked('request_changed')
            return self.body


class Official:
    """Created only in live mode. No configurable hosts, redirects, retries or proxies."""
    def __init__(self):
        self.version = verify_public()
        self.allowed = json.loads((HERE / 'approved.json').read_text())
        self._key = credential()

    def open(self, case, body, timeout):
        if self.allowed.get(case) != hashlib.sha256(body).hexdigest():
            raise Blocked('not_approved')
        return http.client.HTTPSConnection(HOST, timeout=timeout), {'Authorization': 'Bearer ' + self._key}


def exchange(permit, outlet, case, final, stats, elapsed, timeout=30, stop=None):
    body = permit.take(final)
    conn, headers = outlet.open(case, body, timeout)
    deadline = time.monotonic() + timeout
    stats.update(request_sha256=hashlib.sha256(body).hexdigest(), sends=1, dispatch_ms=elapsed())
    try:
        conn.request('POST', PATH, body, {**headers, 'Content-Type':'application/json',
                                          'Accept':'text/event-stream'})
        if stop is not None:
            stop.socket = conn.sock
        with conn.getresponse() as response:
            for obj in stream(response, stats, deadline):
                if stop is not None and stop.cancelled:
                    raise Blocked('cancelled')
                stats.setdefault('upstream_first_ms', elapsed())
                yield obj
            stats['done_ms'] = elapsed()
    except (OSError, Blocked, http.client.HTTPException):
        if stop is not None and stop.cancelled:
            raise Blocked('cancelled') from None
        raise
    finally:
        conn.close()
        stats['close_ms'] = elapsed()


class Stop:
    # External signal while readline() waits for the next token, per stream.
    socket = None
    cancelled = False

    def cancel(self):
        self.cancelled = True
        if self.socket is not None:
            try:
                self.socket.shutdown(socket.SHUT_RDWR)
            except OSError:
                pass


class Replay:
    """Ephemeral loopback endpoint. Exact expected bytes only. No saved request bodies."""
    def __init__(self, body, chunks, fault=None, gap=0):
        self.body = encode(body)
        self.chunks = chunks
        self.fault, self.gap = fault, gap
        self.received = 0
        self.disconnected = threading.Event()

    def open(self, case, body, timeout):
        return http.client.HTTPConnection(*self.address, timeout=timeout), {}

    @contextmanager
    def listen(self):
        rig = self

        class Handler(BaseHTTPRequestHandler):
            def log_message(self, *args):
                pass

            def do_POST(self):
                n = int(self.headers.get('Content-Length', 0))
                if (self.path != PATH or self.headers.get('Authorization') or
                        n != len(rig.body) or self.rfile.read(n) != rig.body):
                    self.send_error(400)
                    return
                rig.received += 1
                if rig.fault == 'rate':
                    self.send_error(429)
                    return
                self.send_response(200)
                self.send_header('Content-Type', 'text/event-stream')
                self.end_headers()
                try:
                    self.wfile.write(b': keep-alive\n\n')
                    for index, delta in enumerate([*rig.chunks, None]):
                        if index and rig.fault == 'cut':
                            return
                        if index == 1 and rig.fault in ('slow', 'stall'):
                            time.sleep(.18)
                        if rig.gap:
                            time.sleep(rig.gap)
                        event = dict(id='local', created=1, model=MODEL, object='chat.completion.chunk',
                                     system_fingerprint='loopback', usage=None, choices=[dict(
                                         index=0, delta={} if delta is None else dict(content=delta),
                                         finish_reason='stop' if delta is None else None)])
                        self.wfile.write(b'data: ' + encode(event) + b'\n\n')
                    self.wfile.write(b'data: [DONE]\n\n')
                except (BrokenPipeError, ConnectionResetError):
                    rig.disconnected.set()

        with ThreadingHTTPServer(('127.0.0.1', 0), Handler) as server:
            self.address = server.server_address
            thread = threading.Thread(target=server.serve_forever, args=(.005,), daemon=True)
            thread.start()
            try:
                yield self
            finally:
                server.shutdown()
                thread.join()

"""Independent OPEN-049 design exercise; serial snapshots, not a DB or provider test."""
from dataclasses import dataclass
from itertools import permutations

TTL = 30
GRACE = 10


@dataclass
class Lease:
    key: str
    owner: str
    kind: str
    call: str
    guard: str
    expiry: int
    stop: int
    reuse: int


class Pool:
    def __init__(self, capacity, reserved):
        self.now = 0
        self.reserved = reserved
        self.slots = [None] * capacity
        self.guard = None
        self.config = (capacity, reserved)

    def advance(self, time):
        assert time >= self.now
        self.now = time
        if self.guard and self.guard[2] <= time:
            self.guard = None
        for index, lease in enumerate(self.slots):
            if lease and lease.reuse <= time:
                self.slots[index] = None

    def open_guard(self, owner, key):
        if self.guard and self.guard[:2] != (owner, key):
            return False
        self.guard = (owner, key, self.now + TTL)
        return True

    def end_guard(self, owner, key):
        if self.guard and self.guard[:2] == (owner, key):
            self.guard = None
            return True
        return False

    def lookup(self, key):
        return next(((index, lease) for index, lease in enumerate(self.slots)
                     if lease and lease.key == key), (None, None))

    def acquire(self, key, owner, kind, call, duration=90, guard='', configuration=None):
        if configuration is not None and configuration != self.config:
            return 'config_mismatch'
        index, old = self.lookup(key)
        if old:
            if (old.owner, old.kind, old.call, old.guard) != (owner, kind, call, guard):
                return 'conflict'
            return index if old.expiry > self.now else 'lost'
        if any(lease and lease.call == call for lease in self.slots):
            return 'conflict'
        if duration <= 0:
            return 'lost'
        if kind == 'live':
            if not self.guard or self.guard[:2] != (owner, guard):
                return 'lost'
            candidates = list(range(self.reserved))
        else:
            candidates = list(range(self.reserved, len(self.slots)))
            if self.guard is None and not any(lease and lease.kind == 'live' for lease in self.slots):
                candidates += list(range(self.reserved))
        for slot in candidates:
            if self.slots[slot] is None:
                self.slots[slot] = Lease(key, owner, kind, call, guard,
                                         self.now + min(TTL, duration),
                                         self.now + duration, self.now + duration + GRACE)
                return slot
        return 'busy'

    def renew(self, key, owner):
        _, lease = self.lookup(key)
        if not lease or lease.owner != owner or lease.expiry <= self.now:
            return False
        if lease.kind == 'live' and (not self.guard or self.guard[:2] != (owner, lease.guard)):
            return False
        lease.expiry = min(self.now + TTL, lease.stop)
        return True

    def finish(self, key, owner, outcome):
        index, lease = self.lookup(key)
        if not lease or lease.owner != owner:
            return False
        if outcome == 'uncertain':
            lease.expiry = min(self.now, lease.expiry)
        else:
            assert outcome in ('not_started', 'terminal')
            self.slots[index] = None
        return True

    def ready(self, owner, key, known_live, demand):
        if not self.guard or self.guard[:2] != (owner, key):
            return False
        available = sum(lease is None or
                        (lease.kind == 'live' and lease.owner == owner and lease.guard == key
                         and lease.key in known_live and lease.expiry > self.now)
                        for lease in self.slots[:self.reserved])
        return available >= demand


# CAP01: all ordinary serial arrival orders, represented by a transaction order.
for order in permutations(range(4)):
    pool = Pool(3, 2)
    results = [pool.acquire(str(i), ('app', 'worker')[i % 2], 'normal', f'call-{i}')
               for i in order]
    assert results.count('busy') == 1
    assert len({lease.key for lease in pool.slots}) == 3
    index, first = next((i, v) for i, v in enumerate(pool.slots))
    assert pool.acquire(first.key, first.owner, first.kind, first.call) == index
    assert pool.acquire('new', first.owner, first.kind, first.call) == 'conflict'
    assert pool.acquire('new', 'worker', 'normal', 'newcall', configuration=(4, 2)) == 'config_mismatch'
print('CAP01: 24 ordered acquisitions; at most 3 slots, duplicate and mismatch correctly rejected.')

# CAP02: idle borrowing, two live admissions, and borrowing after final departure.
p = Pool(3, 2)
assert p.acquire('w1', 'worker', 'normal', 'c1') == 2
assert p.acquire('w2', 'worker', 'normal', 'c2') == 0
assert p.acquire('f1', 'app', 'normal', 'c3') == 1
assert p.open_guard('app', 'g1')
assert not p.ready('app', 'g1', set(), 1)
assert p.acquire('w3', 'worker', 'normal', 'c4') == 'busy'
assert p.finish('w2', 'worker', 'terminal')
assert p.acquire('w3', 'worker', 'normal', 'c4') == 'busy'
assert p.ready('app', 'g1', set(), 1)
assert p.acquire('live1', 'app', 'live', 'c5', guard='g1') == 0
assert not p.ready('app', 'g1', {'live1'}, 2)
assert p.finish('f1', 'app', 'terminal') and p.ready('app', 'g1', {'live1'}, 2)
assert p.acquire('live2', 'app', 'live', 'c6', guard='g1') == 1
assert p.finish('live1', 'app', 'terminal') and p.finish('live2', 'app', 'terminal')
assert p.end_guard('app', 'g1') and p.acquire('w3', 'worker', 'normal', 'c4') == 0
print('CAP02: 2 live sessions admitted after borrowed permits end; no new reserve borrowing during guard.')

# CAP03: crash, cooling, old identity, verified completion and unstarted release.
p = Pool(1, 1)
assert p.acquire('old', 'old-worker', 'normal', 'old-call') == 0
p.open_guard('app', 'start')
p.advance(30)  # both guard and permit expired; slot is not reusable
assert not p.renew('old', 'old-worker')
assert p.open_guard('app', 'g2') and not p.ready('app', 'g2', set(), 1)
p.advance(99)
assert p.open_guard('app', 'g3') and p.acquire('new', 'app', 'live', 'new-call', guard='g3') == 'busy'
p.advance(100)
assert p.acquire('new', 'app', 'live', 'new-call', guard='g3') == 0
assert not p.finish('old', 'old-worker', 'terminal') and not p.renew('old', 'old-worker')
assert p.slots[0].key == 'new'
assert p.finish('new', 'app', 'not_started')
assert p.end_guard('app', 'g3')
assert p.acquire('a', 'worker', 'normal', 'ac') == 0
assert p.finish('a', 'worker', 'uncertain') and p.acquire('b', 'worker', 'normal', 'bc') == 'busy'
assert p.finish('a', 'worker', 'terminal') and p.acquire('b', 'worker', 'normal', 'bc') == 0
print('CAP03: expiry at 30s; slot held through 99s; reuse at 100s; stale identity cannot clear new lease.')

# CAP04: renew every 10s and clamp to the original 90s deadline; old app guard cannot clear new.
p = Pool(1, 1)
assert p.open_guard('app1', 'g1') and p.acquire('stream', 'app1', 'live', 'stream-call', guard='g1') == 0
for t in range(10, 90, 10):
    p.advance(t)
    assert p.open_guard('app1', 'g1') and p.renew('stream', 'app1')
    assert p.slots[0].stop == 90 and p.slots[0].reuse == 100
assert p.slots[0].expiry == 90
p.advance(90)
assert not p.renew('stream', 'app1')
assert not p.open_guard('app2', 'g2')
p.advance(110)
assert p.open_guard('app2', 'g2')
assert not p.end_guard('app1', 'g1')
assert p.acquire('stream2', 'app2', 'live', 'new-stream-call', guard='g2') == 0
print('CAP04: heartbeat cannot extend hard stop; old guard and permit cannot affect restart.')

# CAP05: only actual external invocation increments usage; waiting observes original planning/job.
p = Pool(1, 0)
assert p.acquire('task1', 'worker', 'normal', 'call1') == 0
sample = {'daily_plan': None, 'original_record': 'R1', 'job': 'queued', 'actual_calls': 0}
original = dict(sample)

def try_relevance_until(pool, state, deadline):
    for second in range(1, deadline + 1):
        pool.advance(second)
        remaining = deadline - second
        if remaining <= 0:
            return []
        grant = pool.acquire('relevance', 'app', 'normal', 'rel', duration=remaining)
        if isinstance(grant, int):
            state['actual_calls'] += 1
            pool.finish('relevance', 'app', 'terminal')
            return ['eligible-chunk']
        assert grant == 'busy'
    return []

assert try_relevance_until(p, sample, 5) == []
assert sample == original and sample['job'] == 'queued'
print('CAP05: busy through 5s relevance deadline, empty observations, no new external call or business fact.')

# CAP06 configuration mismatch already asserted above; recovery must retain uncertain occupancy.
p = Pool(1, 0)
assert p.acquire('before', 'worker', 'normal', 'before-call') == 0
p.advance(35)
assert p.acquire('after', 'new-worker', 'normal', 'after-call') == 'busy'
p.advance(100)
assert p.acquire('after', 'new-worker', 'normal', 'after-call') == 0
print('CAP06: restart retained original occupancy until its recovery time; no unconditional reset.')

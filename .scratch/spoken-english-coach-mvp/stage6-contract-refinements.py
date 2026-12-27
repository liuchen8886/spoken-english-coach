"""Independent condition checks for the authorized stage-6 contract clarifications."""
from dataclasses import dataclass, replace
from datetime import datetime, timedelta, timezone
from typing import Optional
from zoneinfo import ZoneInfo

TZ = ZoneInfo("Asia/Shanghai")


@dataclass(frozen=True)
class Alignment:
    first_ms: int
    uncertainty_ms: Optional[int]

    def position(self, sample, rate=16_000):
        return self.first_ms + sample * 1000 // rate


def register_alignment(existing, first_ms, uncertainty):
    new = Alignment(first_ms, uncertainty)
    if not 0 <= first_ms <= 480_000 or (uncertainty is not None and uncertainty < 0):
        raise ValueError("invalid message")
    if existing is not None and new != existing:
        raise ValueError("changed input start")
    return new


def prompt_order(prompt_range, prompt_uncertainty, use_range, use_uncertainty):
    if prompt_uncertainty is None or use_uncertainty is None:
        return "unverified"
    if prompt_range[1] + prompt_uncertainty < use_range[0] - use_uncertainty:
        return "prompted"
    if use_range[1] + use_uncertainty < prompt_range[0] - prompt_uncertainty:
        return "before_prompt"
    return "unverified"


def media_end(alignment, start_sample, sample_count):
    if alignment.uncertainty_ms is None:
        return None
    estimate = alignment.position(start_sample + sample_count)
    return min(480_000, max(0, estimate - alignment.uncertainty_ms))


def time_axis():
    # connected elapsed 100 ms, local first capture 150 ms later
    initial = register_alignment(None, 100 + 150, 15)
    assert initial.position(0) == 250
    assert initial.position(640) == 290
    assert register_alignment(initial, 250, 15) == initial
    try:
        register_alignment(initial, 260, 15)
    except ValueError:
        pass
    else:
        raise AssertionError("different input_start accepted")
    assert prompt_order((100, 200), 10, (250, 340), 15) == "prompted"
    assert prompt_order((100, 240), 15, (250, 340), 20) == "unverified"
    assert prompt_order((100, 200), 10, (250, 340), None) == "unverified"
    assert prompt_order((400, 480), 10, (250, 340), 15) == "before_prompt"
    assert media_end(initial, 0, 640) == 275
    assert media_end(Alignment(250, None), 0, 640) is None
    print("OPEN-051 / TR43 PASS: 250ms first sample, 290ms next frame; uncertain order and conservative recovery")


@dataclass(frozen=True)
class Oral:
    key: str
    submitted_at: datetime
    training_date: object
    reference_opened_at: datetime
    units: int = 1


def accept_oral(existing, key, sampled_at, plan_date, fail=False):
    if existing is not None and existing.key == key:
        return existing
    date = sampled_at.astimezone(TZ).date()
    if date != plan_date or fail:
        return existing
    return Oral(key, sampled_at, date, sampled_at)


def oral_time():
    sample = datetime(2026, 12, 23, 15, 59, 59, 900000, tzinfo=timezone.utc)
    after = sample + timedelta(milliseconds=200)
    day = sample.astimezone(TZ).date()
    assert after.astimezone(TZ).date() != day
    assert accept_oral(None, "K", sample, day, fail=True) is None
    saved = accept_oral(None, "K", sample, day)
    assert saved.submitted_at == saved.reference_opened_at == sample
    assert saved.training_date == day
    assert accept_oral(saved, "K", after, day) == saved
    assert accept_oral(None, "other", after, day) is None
    assert saved.units == 1
    print("OPEN-052 / TR44 / PL45 PASS: midnight sample, original date/reference, rollback and replay")


@dataclass(frozen=True)
class Transfer:
    record_id: int
    topic: int
    goal: int
    day: int
    state: str
    duration_ms: Optional[int]
    comparison: Optional[str]
    connected_at: Optional[datetime]
    owner: int = 11


def goal_result(attempts, topic, goal, owner=11):
    latest = max(
        (a for a in attempts if a.owner == owner and a.topic == topic and a.goal == goal
         and a.state in {"saved", "adopted", "empty"}),
        default=None,
        key=lambda a: (a.connected_at, a.record_id),
    )
    if latest is None:
        return None, "not_assessed"
    if latest.state != "adopted" or latest.comparison is None:
        return latest.record_id, "insufficient"
    return latest.record_id, latest.comparison


def end_report():
    start = datetime(2026, 12, 7, 3, tzinfo=timezone.utc)
    old = Transfer(10, 1, 5, 7, "adopted", 300_000, "improved", start)
    empty = Transfer(11, 1, 5, 8, "empty", None, None, start + timedelta(days=1))
    other = Transfer(12, 2, 5, 9, "adopted", 200_000, "not_improved", start + timedelta(days=2))
    attempts = [old, empty, other]
    basis = (goal_result(attempts, 1, 5), goal_result(attempts, 1, 6))
    assert basis == ((11, "insufficient"), (None, "not_assessed"))
    saved = [a for a in attempts if a.topic == 1 and a.state in {"saved", "adopted"}]
    assert len(saved) == 1 and sum(a.duration_ms for a in saved) == 300_000
    attempts.append(Transfer(13, 1, 5, 9, "adopted", 300_000, "improved", other.connected_at))
    assert basis[0] == (11, "insufficient")
    # A saved attempt may have a provisional comparison, but no adopted evidence.
    saved = Transfer(14, 1, 5, 9, "saved", 300_000, "improved", other.connected_at)
    assert goal_result([*attempts, saved], 1, 5) == (14, "insufficient")
    assert goal_result([*attempts, replace(saved, owner=22)], 1, 5) == (13, "improved")
    earlier = replace(old, record_id=73)
    later = replace(empty, record_id=71, day=7, connected_at=start + timedelta(minutes=10))
    assert goal_result([earlier, later], 1, 5) == (71, "insufficient")
    assert goal_result([earlier, replace(later, connected_at=start)], 1, 5) == (73, "improved")
    print("OPEN-053 / PL46 PASS: latest empty is insufficient, saved-only statistics, immutable basis")


@dataclass(frozen=True)
class Job:
    state: str = "running"
    lease: Optional[str] = "L1"
    expires: Optional[int] = 120
    attempts: int = 1
    recovery_count: int = 0
    actual_calls: int = 0

    def owns(self, lease, now):
        return self.state == "running" and self.lease == lease and now < self.expires

    def renew(self, lease, now):
        return replace(self, expires=now + 120) if self.owns(lease, now) else self

    def defer(self, lease, now, in_flight=False):
        if not self.owns(lease, now) or in_flight:
            return self
        return replace(self, state="queued", lease=None, expires=None)

    def claim(self, lease, now):
        if self.state != "queued":
            return self
        return replace(self, state="running", lease=lease, expires=now + 120,
                       attempts=self.attempts + 1)


def work():
    first = Job()
    renewed = first.renew("L1", 30)
    assert renewed.expires == 150 and renewed.lease == "L1"
    assert renewed.renew("L1", 150) == renewed
    assert renewed.defer("L1", 40, in_flight=True) == renewed
    queued = renewed.defer("L1", 40)
    assert queued.state == "queued" and queued.lease is None
    assert queued.recovery_count == queued.actual_calls == 0
    claimed = queued.claim("L2", 50)
    assert claimed.attempts == 2 and claimed.owns("L2", 51)
    assert not claimed.owns("L1", 51)
    assert claimed.renew("L1", 51) == claimed
    assert claimed.defer("L1", 51) == claimed
    print("OPEN-054 / TR45 PASS: conditional renew/defer, stale identity rejected, no external usage")


if __name__ == "__main__":
    time_axis()
    oral_time()
    end_report()
    work()

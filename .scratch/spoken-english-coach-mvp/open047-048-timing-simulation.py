"""Independent calculations for TR38–42. This is a design model, not app code."""
from dataclasses import dataclass, replace
from datetime import datetime, timedelta, timezone
from zoneinfo import ZoneInfo

LIMIT_MS = 480_000
BUSINESS_TZ = ZoneInfo("Asia/Shanghai")


@dataclass(frozen=True)
class Connected:
    record_id: int
    topic_id: int
    at: datetime

    @property
    def training_date(self):
        return self.at.astimezone(BUSINESS_TZ).date()


@dataclass(frozen=True)
class End:
    at: datetime
    duration_ms: int
    reason: str
    source: str


def live_end(connected, elapsed_ms, reason):
    duration = min(LIMIT_MS, max(0, elapsed_ms))
    return End(
        connected.at + timedelta(milliseconds=duration),
        duration,
        "time_limit" if elapsed_ms >= LIMIT_MS else reason,
        "live_clock",
    )


def recovered_end(connected, registered_end_ms):
    duration = min(LIMIT_MS, max(0, registered_end_ms))
    return End(
        connected.at + timedelta(milliseconds=duration),
        duration,
        "interrupted",
        "recovered_media",
    )


@dataclass(frozen=True)
class Facts:
    state: str = "prepared"
    connected: Connected = None
    planning_connection: Connected = None
    end: End = None
    units: int = 0
    jobs: int = 0
    submissions: int = 0
    actual_ms: int = 0
    planning_state: str = "prepared"

    def connect(self, fact, plan_date, fail=False):
        if self.state != "prepared" or fact.training_date != plan_date:
            return self
        # Model both modules' staged writes before the shared commit.
        training_written = replace(self, connected=fact, state="active")
        if fail:
            return self
        return replace(
            training_written, planning_connection=fact,
            units=1, planning_state="connected",
        )

    def freeze(self, end, fail=False):
        if self.state != "active" or self.end is not None or fail:
            return self
        return replace(self, end=end)

    def seal(self, end, has_valid_media, fail=False):
        if self.state != "active":
            return self
        if self.end is not None and self.end != end:
            return self
        frozen = self.freeze(end)
        valid = has_valid_media and end.duration_ms > 0
        state = "saved" if valid else "empty"
        training_written = replace(
            frozen, state=state, jobs=int(valid),
            submissions=int(valid), actual_ms=end.duration_ms if valid else 0,
        )
        if fail:
            return self
        return replace(training_written, planning_state=state)

    @property
    def blocks_close(self):
        return self.state == "active"


def clip(start_ms, stop_ms, end):
    start = max(0, start_ms)
    stop = min(end.duration_ms, stop_ms)
    return (start, stop) if stop > start else None


def run():
    t0 = datetime(2026, 12, 23, 15, 59, 59, 900000, tzinfo=timezone.utc)
    conn = Connected(1, 17, t0)
    plan_date = conn.training_date
    prepared = Facts()
    active = prepared.connect(conn, plan_date)

    # TR38: real end, tail gap, delayed persistence, same submission.
    normal = live_end(conn, 300_000, "natural")
    checkpoint = active.freeze(normal)
    assert checkpoint.blocks_close and checkpoint.jobs == 0
    assert checkpoint.actual_ms == 0
    assert checkpoint.seal(normal, True, fail=True) == checkpoint
    delayed_save_at = t0 + timedelta(seconds=310)
    saved = checkpoint.seal(normal, True)
    assert saved.end.at == t0 + timedelta(seconds=300)
    assert delayed_save_at - saved.end.at == timedelta(seconds=10)
    assert saved.actual_ms == 300_000 and saved.end.duration_ms - 298_000 == 2_000
    assert saved.units == saved.jobs == saved.submissions == 1
    assert saved.seal(normal, True) == saved and not saved.blocks_close
    print("TR38 PASS: 300s elapsed, 2s media gap, later save unchanged; one submission")

    # TR39: first value durable, loss of process, and absence of valid media.
    alternative = recovered_end(conn, 298_000)
    assert checkpoint.freeze(alternative) == checkpoint
    assert checkpoint.seal(alternative, True) == checkpoint
    assert checkpoint.seal(checkpoint.end, True).end == normal
    recovered = active.freeze(alternative).seal(alternative, True)
    assert recovered.actual_ms == 298_000 and recovered.end.source == "recovered_media"
    empty_end = recovered_end(conn, 0)
    empty = active.seal(empty_end, False)
    assert empty.state == "empty" and empty.units == 1 and not empty.blocks_close
    assert empty.actual_ms == empty.jobs == empty.submissions == 0
    assert active.freeze(normal, fail=True).seal(normal, True).end == normal
    print("TR39 PASS: durable first value, conservative 298s recovery, empty, freeze retry")

    # TR40: eight-minute hard limit, earlier stop, clipping.
    limit = live_end(conn, 481_000, "natural")
    assert limit.reason == "time_limit" and limit.duration_ms == 480_000
    assert clip(479_900, 481_000, limit) == (479_900, 480_000)
    assert clip(480_001, 481_000, limit) is None
    assert active.freeze(live_end(conn, 479_000, "user_end")).freeze(limit).end.duration_ms == 479_000
    print("TR40 PASS: 480s deadline, first earlier event retained, evidence clipped")

    # TR41: the UTC sample and business date are shared despite transaction delay.
    later = replace(conn, at=t0 + timedelta(milliseconds=200))
    assert later.training_date != plan_date
    assert active.connected == active.planning_connection == conn
    assert active.connected.training_date == plan_date
    assert prepared.connect(later, plan_date) == prepared
    assert prepared.connect(conn, plan_date, fail=True) == prepared
    assert active.connect(later, later.training_date) == active
    print("TR41 PASS: common time/date across midnight, rollback, no repeat connection")

    # TR42: failed common commit never publishes one module ahead of the other.
    # Capacity denial is before connect; ordinary freeze creates no business result.
    denied_capacity = prepared
    assert denied_capacity.units == 0 and not denied_capacity.blocks_close
    before = active.freeze(live_end(conn, 45_000, "interrupted"))
    assert before.blocks_close and before.planning_state == "connected"
    assert before.seal(before.end, True, fail=True) == before
    after = before.seal(before.end, True)
    assert after.state == after.planning_state == "saved"
    assert after.units == after.submissions == after.jobs == 1
    assert after.actual_ms == 45_000
    # New short oral answer: commit both submission and consumption or neither.
    def accept_answer(failure):
        staged = replace(prepared, submissions=1, jobs=1, state="saved")
        return prepared if failure else replace(staged, units=1, planning_state="saved")

    assert accept_answer(True) == prepared
    oral = accept_answer(False)
    assert oral.units == oral.submissions == oral.jobs == 1
    assert oral.state == oral.planning_state == "saved"
    print("TR42 PASS: all-or-nothing state, unit, submissions; preconnect capacity denial")


if __name__ == "__main__":
    run()

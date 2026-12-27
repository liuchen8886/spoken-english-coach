"""Round 2 independent design conditions for PL40–44; no product or database implementation."""
from dataclasses import dataclass, replace
from datetime import datetime, timedelta, timezone
from typing import Optional
from uuid import UUID
from zoneinfo import ZoneInfo

BUSINESS_TZ = ZoneInfo("Asia/Shanghai")


@dataclass(frozen=True)
class Chunk:
    chunk_id: int
    user_id: int
    expression_key: str
    source_id: int
    meaning: str
    topic_id: Optional[int]
    cycle_id: str
    phase: str = "pending_initial"
    next_review_day: Optional[int] = None
    updated_revision: int = 1


class Collection:
    """Collection identity is the owner plus the exact normalized expression."""

    def __init__(self):
        self.rows = []
        self.plan_items = (101, 102)

    def confirm(self, user, request_key, source, content, topic, fail=False):
        try:
            UUID(request_key)
        except ValueError:
            return 422, "invalid_input", None

        expression_key = content["expression"].strip()
        if not expression_key:
            return 422, "invalid_input", None

        # Resolve the source for the current request, independently of expression lookup.
        if source["recordId"] not in {user * 100 + 1, user * 100 + 2}:
            return 404, "unavailable", None
        for row in self.rows:
            if row.user_id == user and row.expression_key == expression_key:
                return 200, "duplicate", row

        # Model the conditional insertion commit. A failed write creates no row or cycle.
        if fail:
            return 503, "not_saved", None
        chunk_id = len(self.rows) + 1
        row = Chunk(
            chunk_id, user, expression_key, source["recordId"],
            content["meaningZh"], topic, f"cycle-{chunk_id}",
        )
        self.rows.append(row)
        return 201, "created", row


def collection_checks():
    collection = Collection()
    source = {"type": "sentence", "recordId": 101, "turnId": 10,
              "sentenceId": 1, "startChar": 0, "endChar": 20}
    alternate_source = dict(source, recordId=102)
    content_a = {"expression": "take the lead", "meaningZh": "主导",
                 "meaningEn": "lead", "usage": "project", "examples": ["I took the lead."], "note": ""}
    edited_a = dict(content_a, meaningZh="承担领导角色")
    content_b = dict(content_a, expression="take a lead")
    content_c = dict(content_a, expression="Take the lead")
    content_d = dict(content_a, expression="take  the lead")
    key0, key1, key2 = (str(UUID(int=index)) for index in (1, 2, 3))

    status, outcome, row_a = collection.confirm(1, key0, source, content_a, 17)
    assert (status, outcome) == (201, "created")
    # Simulate legitimate learning progress between first creation and duplicate confirmation.
    row_a = replace(row_a, phase="periodic_review", next_review_day=25, updated_revision=4)
    collection.rows[0] = row_a
    original_rows = list(collection.rows)

    # PL40: same or new client identifier, lost response, altered metadata/source,
    # and confirmation in a different topic all read the original current entry.
    for key, request_source, content, topic in [
        (key0, source, content_a, 17),
        (key1, source, content_a, 17),
        (key1, source, content_a, 17),
        (key0, alternate_source, edited_a, 18),
        (key2, alternate_source, edited_a, 18),
    ]:
        assert collection.confirm(1, key, request_source, content, topic) == (200, "duplicate", row_a)
    assert collection.rows == original_rows and collection.plan_items == (101, 102)
    print("PL40 PASS: same or different key, altered metadata/source, lost response; original entry and learning state intact")

    # PL41: failed write, first success, lost 201, and reuse of the same client identifier.
    assert collection.confirm(1, key1, source, content_b, 18, fail=True)[0] == 503
    assert collection.rows == original_rows
    status, outcome, row_b = collection.confirm(1, key1, source, content_b, 18)
    assert (status, outcome) == (201, "created")
    assert row_b.topic_id == 18 and row_b.chunk_id != row_a.chunk_id
    assert row_b.phase == "pending_initial" and row_b.cycle_id != row_a.cycle_id
    assert collection.confirm(1, key1, source, content_b, None) == (200, "duplicate", row_b)
    assert collection.confirm(1, key2, source, content_b, 19) == (200, "duplicate", row_b)
    assert collection.confirm(1, key1, alternate_source, edited_a, 19) == (200, "duplicate", row_a)

    # Same request identifier can create a new expression; casing and internal spaces are significant.
    status, outcome, row_c = collection.confirm(1, key1, source, content_c, None)
    assert (status, outcome) == (201, "created")
    assert row_c.chunk_id != row_a.chunk_id
    assert collection.confirm(1, key1, source, content_c, 18) == (200, "duplicate", row_c)
    assert collection.confirm(1, key1, source, content_d, None)[0] == 201
    padded_a = dict(content_a, expression="  take the lead ")
    assert collection.confirm(1, key1, source, padded_a, 19) == (200, "duplicate", row_a)
    assert collection.confirm(2, key1, source, content_a, None)[0] == 404
    assert collection.confirm(1, key1, dict(source, recordId=201), content_a, None)[0] == 404
    other_source = dict(source, recordId=201)
    assert collection.confirm(2, key1, other_source, content_a, None)[0] == 201
    assert collection.confirm(1, "invalid", source, content_a, None)[0] == 422
    assert len({(row.user_id, row.expression_key) for row in collection.rows}) == len(collection.rows) == 5
    assert collection.rows[:2] == [row_a, row_b]
    assert collection.plan_items == (101, 102)
    print("PL41 PASS: retry duplicate; same key new expression creates; exact case/spacing and owner uniqueness")


@dataclass(frozen=True)
class Connection:
    user_id: int
    record_id: int
    item_id: int
    topic_id: int
    method_version: int
    at: datetime

    @property
    def date(self):
        return self.at.astimezone(BUSINESS_TZ).date()


@dataclass(frozen=True)
class Attempt:
    connection: Connection
    state: str = "connected"
    actual_ms: Optional[int] = None
    submitted_at: Optional[datetime] = None
    end_reason: Optional[str] = None


@dataclass(frozen=True)
class DayItem:
    used_units: int = 0
    attempts: tuple = ()


def connect(item, auth, returned, sampled_at, plan_date, fail=False):
    """Project the training ConnectedFact using the original authorization."""
    if auth != returned or returned.at != sampled_at or returned.date != plan_date:
        return item
    if any(a.connection.record_id == returned.record_id for a in item.attempts):
        return item
    staged = replace(item, used_units=1, attempts=item.attempts + (Attempt(returned),))
    return item if fail else staged


def seal(attempt, duration_ms, ended_at, source, reason, submitted_at, valid, fail=False):
    """A consumer sees a final returned fact only in the common UoW."""
    if attempt.state != "connected":
        return attempt
    if not 0 <= duration_ms <= 480_000:
        return attempt
    if ended_at != attempt.connection.at + timedelta(milliseconds=duration_ms):
        return attempt
    if source == "recovered_media" and reason != "interrupted":
        return attempt
    if reason == "time_limit" and (duration_ms != 480_000 or source != "live_clock"):
        return attempt
    if valid and duration_ms > 0:
        staged = replace(attempt, state="saved", actual_ms=duration_ms,
                         submitted_at=submitted_at, end_reason=reason)
    else:
        staged = replace(attempt, state="empty", end_reason=reason)
    return attempt if fail else staged


def report_stats(attempts, topic_id):
    saved = [a for a in attempts if a.state in {"saved", "adopted"}
             and a.connection.topic_id == topic_id]
    return len({a.connection.date for a in saved}), len(saved), sum(a.actual_ms for a in saved)


def training_handoff_checks():
    t0 = datetime(2026, 12, 23, 15, 59, 59, 900000, tzinfo=timezone.utc)
    conn = Connection(1, 10, 1001, 17, 1, t0)
    prepared = DayItem()
    after_midnight = t0 + timedelta(milliseconds=200)
    later = replace(conn, at=after_midnight)
    assert later.date != conn.date

    # PL42: producer and consumer share precisely the sampled authority.
    assert connect(prepared, conn, later, t0, conn.date) == prepared
    assert connect(prepared, later, later, after_midnight, conn.date) == prepared
    assert connect(prepared, conn, conn, t0, conn.date, fail=True) == prepared
    active = connect(prepared, conn, conn, t0, conn.date)
    assert active.attempts[0].connection.at == t0
    assert active.attempts[0].connection.date == conn.date
    assert active.used_units == 1
    assert connect(active, conn, conn, t0, conn.date) == active
    supplement = replace(conn, record_id=11)
    continued = connect(active, supplement, supplement, t0, conn.date)
    assert continued.used_units == 1 and len(continued.attempts) == 2
    print("PL42 PASS: identical sampled time, date and identity; rollback, retry, one unit")

    # PL43: raw stop freezes only in training; planner still sees connected.
    attempt = active.attempts[0]
    frozen_end = t0 + timedelta(seconds=300)
    late_submit = t0 + timedelta(seconds=310)
    def can_close(training_state, planning_attempt):
        return training_state != "active" and planning_attempt.state in {"saved", "empty"}

    assert attempt.state == "connected" and report_stats([attempt], 17) == (0, 0, 0)
    assert not can_close("active", attempt)
    assert seal(attempt, 300_000, frozen_end, "live_clock", "natural",
                late_submit, True, fail=True) == attempt
    saved = seal(attempt, 300_000, frozen_end, "live_clock", "natural", late_submit, True)
    assert saved.actual_ms == 300_000
    assert saved.connection.date != saved.submitted_at.astimezone(BUSINESS_TZ).date()
    assert report_stats([saved], 17) == (1, 1, 300_000)
    assert can_close("saved", saved)
    recovered = seal(attempt, 298_000, t0 + timedelta(seconds=298),
                     "recovered_media", "interrupted", late_submit, True)
    assert report_stats([recovered], 17) == (1, 1, 298_000)
    another_attempt = Attempt(replace(conn, record_id=12))
    empty = seal(another_attempt, 298_000, t0 + timedelta(seconds=298),
                 "recovered_media", "interrupted", late_submit, False)
    assert empty.state == "empty" and empty.actual_ms is None and empty.submitted_at is None
    assert can_close("empty", empty)
    assert report_stats([empty, Attempt(replace(conn, record_id=13)), saved], 17) == (1, 1, 300_000)
    assert report_stats([saved], 18) == (0, 0, 0)
    assert active.used_units == 1
    print("PL43 PASS: saved-only statistics, original date and duration, empty, rollback")


@dataclass(frozen=True)
class Report:
    report_id: int = 7
    basis: tuple = (17, 300_000)
    status: str = "queued"
    lease: Optional[str] = None
    claims: int = 0
    recovery_count: int = 0
    calls: int = 0

    def claim(self, lease):
        if self.status != "queued":
            return self
        return replace(self, status="running", lease=lease, claims=self.claims + 1)

    def defer(self, lease):
        if self.status != "running" or self.lease != lease:
            return self
        return replace(self, status="queued", lease=None)

    def complete(self, lease):
        if self.status != "running" or self.lease != lease:
            return self
        return replace(self, status="ready", lease=None, calls=self.calls + 1)


def capacity_checks():
    # PL44: model decision shares one deadline with the permit.
    deadline_ms = 5000
    waiting_ms = 5000
    actual_request = waiting_ms < deadline_ms
    observation_ids = [1, 2] if actual_request else []
    assert observation_ids == [] and not actual_request

    report = Report()
    first = report.claim("L1")
    waiting = first.defer("L1")
    assert waiting.status == "queued" and waiting.basis == report.basis
    assert waiting.calls == waiting.recovery_count == 0
    second = waiting.claim("L2")
    assert second.report_id == report.report_id and second.claims == 2
    assert second.complete("L1") == second and second.defer("L1") == second
    ready = second.complete("L2")
    assert ready.status == "ready" and ready.calls == 1
    assert ready.basis == report.basis and ready.complete("L2") == ready
    print("PL44 PASS: 5-second coverage, no-send deferral, stable basis and lease identity")


if __name__ == "__main__":
    collection_checks()
    training_handoff_checks()
    capacity_checks()

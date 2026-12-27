"""1.13 设计演算。仅使用受控事实、串行提交顺序和内存时钟。"""
from collections import Counter
from copy import deepcopy
from dataclasses import dataclass, replace
from datetime import datetime, timedelta, timezone
from itertools import permutations, product
from pathlib import Path
from runpy import run_path

HERE = Path(__file__).resolve().parent
timing = run_path(str(HERE / "open047-048-timing-simulation.py"))
capacity = run_path(str(HERE / "open049-capacity-simulation.py"))
contracts = run_path(str(HERE / "stage6-contract-refinements.py"))
pl21 = run_path(str(HERE / "stage6-pl21-simulation.py"))
Facts, Connected = timing["Facts"], timing["Connected"]
live_end, recovered_end = timing["live_end"], timing["recovered_end"]
Pool = capacity["Pool"]


def connected(record_id=72):
    original = Connected(record_id, 12, datetime(2026, 12, 24, 3, tzinfo=timezone.utc))
    return Facts().connect(original, original.training_date)


@dataclass
class OriginalCall:
    facts: object
    handed_off: bool = False
    first_end: object = None
    commits: int = 0
    basis: str = None
    notices: int = 0

    def handoff(self, elapsed, freeze_fails=False):
        # The WSS handler hands over its first fact before it exits.
        if self.handed_off:
            return
        self.first_end = live_end(self.facts.connected, elapsed, "interrupted")
        self.facts = self.facts.freeze(self.first_end, fail=freeze_fails)
        self.handed_off = True

    def recover(self, media_ms, failure=None, *, basis):
        # No session, browser callback, or worker scan is an input to this step.
        if not self.handed_off or self.facts.state != "active":
            return self.facts.state
        if failure in ("database", "volume", "task", "integrity", "index") or basis is None:
            return "sealing"
        original = self.facts.end or self.first_end
        end = original or recovered_end(self.facts.connected, media_ms)
        # The technical boundary and the verified speaker evidence are independent facts.
        assert basis in ("speech", "silent_timeout", "no_speech", "insufficient_speech_evidence")
        if basis == "silent_timeout":
            assert end.reason == "time_limit" and end.duration_ms == 480000
        self.facts = self.facts.seal(end, basis in ("speech", "silent_timeout"), fail=failure == "rollback")
        if self.facts.state == "active":
            return "sealing"
        self.basis = basis
        self.commits += 1
        if failure == "lost_response":
            return "unknown"
        self.notices += self.facts.jobs
        return self.facts.state


@dataclass(frozen=True)
class ConnectRead:
    """One module's committed projection, with the original identity even before connect."""
    identity: tuple
    state: str
    connection: object
    end: object = None


def projections(identity, facts):
    training = ConnectRead(identity, facts.state, facts.connected, facts.end)
    planning = ConnectRead(identity, facts.planning_state, facts.planning_connection, facts.end)
    return training, planning


def reconcile(identity, original, previous_units, training, planning, units):
    # Called only after the owner lock and the two fresh reads in the same work unit.
    if training is None or planning is None:
        return "retry"
    if training.identity != identity or planning.identity != identity:
        return "retry"
    states = (training.state, planning.state)
    if states == ("prepared", "prepared"):
        if (training.connection is None and planning.connection is None
                and training.end is None and planning.end is None and units == previous_units):
            return "release"
        return "retry"
    if training.connection != original or planning.connection != original or units != 1:
        return "retry"
    if states == ("active", "connected"):
        return "takeover"
    if states in (("saved", "saved"), ("saved", "adopted"), ("empty", "empty")):
        if training.end is not None and training.end == planning.end:
            return "read"
    return "retry"


class PendingConnect:
    """Controlled commit visibility, not a database or a live WebSocket."""

    def __init__(self, previous_units=0, session_valid=True):
        self.original = connected().connected
        self.identity = (11, self.original.record_id, 7, self.original.training_date,
                         self.original.topic_id, "transfer", 1)
        self.previous_units = previous_units
        self.visible = Facts(units=previous_units)
        self.pending = None
        self.registered = False
        self.begin(session_valid)
        self.connected_messages = 0
        self.media_open = False
        self.first_end = None

    def begin(self, session_valid=True):
        if self.registered or not session_valid or self.visible.state != "prepared":
            return False
        self.registered = True
        self.pending = self.visible.connect(self.original, self.original.training_date)
        return True

    def finish_transaction(self, commit):
        assert self.pending is not None
        if commit:
            self.visible = self.pending
        self.pending = None

    def check(self, lock=True, shared=True, fault=None):
        assert self.registered
        if not lock or self.pending is not None or not shared:
            return "retry"
        training, planning = projections(self.identity, self.visible)
        if fault == "training":
            training = None
        if fault == "planning":
            planning = None
        result = reconcile(self.identity, self.original, self.previous_units,
                           training, planning, self.visible.units)
        if result in ("release", "read"):
            self.registered = False
        return result

    def continue_or_seal(self, elapsed_ms, session=True, permit=True, original_connection=True):
        assert self.check() == "takeover"
        if (original_connection and session and permit and self.first_end is None
                and elapsed_ms < timing["LIMIT_MS"]):
            self.connected_messages += 1
            self.media_open = True
            return "in_call"
        # An earlier exit wins even if the check itself finishes after the deadline.
        end = self.first_end or live_end(self.original, elapsed_ms, "interrupted")
        self.visible = self.visible.seal(end, has_valid_media=False)
        assert self.check() == "read"
        return self.visible.state


def connect_recheck():
    for previous_units in (0, 1):
        denied = PendingConnect(previous_units, session_valid=False)
        assert denied.pending is None and not denied.registered
        assert denied.visible.state == "prepared" and denied.visible.units == previous_units

    for previous_units, commit in product((0, 1), (False, True)):
        call = PendingConnect(previous_units)
        before = call.visible
        staged = call.pending
        assert not call.begin() and call.pending is staged
        call.first_end = live_end(call.original, 12000, "interrupted")
        # Ordinary reads straddle no commit. The owner lock is still held by the writer.
        for _ in range(2):
            training, planning = projections(call.identity, call.visible)
            assert training.state == planning.state == "prepared"
            assert call.registered and call.check() == "retry"
        assert call.connected_messages == 0 and not call.media_open
        call.finish_transaction(commit)
        assert call.check() == ("takeover" if commit else "release")
        if commit:
            assert not call.begin()
            assert call.visible.connected == call.original
            assert call.continue_or_seal(481000, original_connection=False) == "empty"
            assert call.visible.end == call.first_end
            assert call.visible.units == 1
        else:
            assert call.visible == before and call.visible.units == previous_units
        assert not call.registered and not call.media_open and call.connected_messages == 0
        assert call.visible.actual_ms == call.visible.jobs == call.visible.submissions == 0
    print("VT-012 / U18 TR57 PL51: 2 prior denials, 4 late outcomes, repeated ready blocked")

    for commit in (False, True):
        call = PendingConnect()
        call.first_end = live_end(call.original, 12000, "interrupted")
        call.finish_transaction(commit)
        snapshot = call.visible
        for failure in ({"lock": False}, {"shared": False}, {"fault": "training"}, {"fault": "planning"}):
            assert call.check(**failure) == "retry" and call.registered
            assert call.visible == snapshot and call.first_end.duration_ms == 12000
        training, planning = projections(call.identity, snapshot)
        for i in range(len(call.identity)):
            different = call.identity[:i] + (None,) + call.identity[i+1:]
            assert reconcile(call.identity, call.original, 0, training,
                             replace(planning, identity=different), snapshot.units) == "retry"
        wrong_time = replace(call.original, at=call.original.at + timedelta(seconds=1))
        invalid_reads = (replace(planning, state="empty"),
                         replace(planning, connection=wrong_time),
                         replace(planning, connection=replace(call.original, topic_id=13)))
        for invalid in invalid_reads:
            assert reconcile(call.identity, call.original, 0, training, invalid, snapshot.units) == "retry"
        assert reconcile(call.identity, call.original, 0, training, planning, 1 - snapshot.units) == "retry"
        assert call.check() == ("takeover" if commit else "release")
    print("VT-012 / PL51: 8 failed reads or locks, 22 inconsistent projections, retry original")

    for session, permit, elapsed, state, reason in (
        (True, True, 12000, "in_call", None),
        (False, True, 12000, "empty", "interrupted"),
        (True, False, 12000, "empty", "interrupted"),
        (True, True, 480000, "empty", "time_limit"),
    ):
        call = PendingConnect()
        call.finish_transaction(True)
        assert call.continue_or_seal(elapsed, session, permit) == state
        assert call.connected_messages == int(state == "in_call")
        assert call.media_open == (state == "in_call")
        assert call.visible.connected == call.original and call.visible.units == 1
        if reason:
            assert call.visible.end.reason == reason and call.visible.end.duration_ms == elapsed
    print("VT-012 / U20 TR59: original session, permit and original deadline, 4 cases")


def record_query(session, snapshot, pending, reread=None, phase=None):
    """Simplified public projection for the original record or its request key."""
    if session == "expired":
        return 401, None
    if session == "other":
        return 404, None
    if session == "unavailable":
        return 503, None
    if pending and snapshot.state in ("prepared", "active"):
        return 503, None
    if snapshot.state == "prepared":
        # Recheck after observing the absence of a registration.
        if reread is None:
            return 503, None
        snapshot, pending = reread
        if pending:
            return 503, None
    if snapshot.state == "active":
        return (200, phase) if phase in ("in_call", "sealing") else (503, None)
    return 200, snapshot.state


def recovery_entry():
    call = PendingConnect()
    prepared = call.visible
    for session, status in (("owner", 503), ("expired", 401), ("other", 404), ("unavailable", 503)):
        assert record_query(session, prepared, call.registered) == (status, None)
    call.finish_transaction(True)
    assert record_query("owner", prepared, False, (call.visible, True)) == (503, None)
    for phase in ("in_call", "sealing"):
        assert record_query("owner", call.visible, False, phase=phase) == (200, phase)
    assert record_query("owner", call.visible, False) == (503, None)
    assert call.continue_or_seal(12000, original_connection=False) == "empty"
    assert record_query("owner", prepared, False, (call.visible, False)) == (200, "empty")
    assert record_query("owner", prepared, False, (prepared, False)) == (200, "prepared")
    for terminal in ("saved", "adopted", "empty"):
        saved = terminal != "empty"
        facts = connected().seal(live_end(call.original, 300000, "interrupted"), saved)
        training, planning = projections(call.identity, facts)
        planning = replace(planning, state=terminal)
        assert reconcile(call.identity, call.original, 0, training, planning, 1) == "read"
        assert record_query("owner", prepared, False, (facts, False)) == (200, facts.state)
        assert facts.jobs == facts.submissions == int(saved)
    print("VT-012 / U19 TR58: owner, expired, other and unavailable; stale reads and 3 terminal pairs")


def startup(when, commit, failure=None):
    """The old writer may commit before enumeration, after it, or while the new app waits."""
    original = PendingConnect()
    registered = set()
    if when == "before_enumeration":
        original.finish_transaction(commit)
    if failure == "enumeration":
        return False, registered
    # Two prepared cards for the same owner still require just one lock.
    prepared_owners = [original.identity[0], original.identity[0]] if original.visible.state == "prepared" else []
    owners = set(prepared_owners)
    if when == "after_enumeration":
        original.finish_transaction(commit)
    for owner in sorted(owners):
        if failure == "lock":
            return False, registered
        if when == "during_wait":
            original.finish_transaction(commit)
        assert owner == original.identity[0] and original.pending is None
    assert original.pending is None
    if failure == "scan":
        return False, registered
    # Scan all active records, including one belonging to an owner without a prepared card.
    for facts in (original.visible, connected(73)):
        if facts.state == "active":
            registered.add(facts.connected.record_id)
            if failure == "registration":
                return False, registered
    return True, registered


def startup_recheck():
    for when, commit in product(("before_enumeration", "after_enumeration", "during_wait"), (False, True)):
        opened, records = startup(when, commit)
        assert opened and records == ({72, 73} if commit else {73})
    for failure in ("enumeration", "lock", "scan", "registration"):
        opened, partial = startup("during_wait", True, failure)
        assert not opened
        opened, complete = startup("during_wait", True)
        assert opened and complete | partial == complete == {72, 73}
    print("VT-012 / TR59 PL51: 6 startup orders and 4 failed gates, registration before opening")


def unsealed_gate(facts, *, summary, same_day=True, training_ids=None, readable=True):
    """Eligibility after acquiring the owner's lock, before any fresh write."""
    planning_ids = {facts.planning_connection.record_id} if facts.planning_state == "connected" else set()
    if training_ids is None:
        training_ids = {facts.connected.record_id} if facts.state == "active" else set()
    if not readable or planning_ids != training_ids:
        return "DATA_UNAVAILABLE"
    if planning_ids:
        return "TASK_UNAVAILABLE" if summary else "TRAINING_MUST_END"
    if summary and not same_day:
        return "TASK_UNAVAILABLE"
    return "allowed"


def connect_and_close():
    for commit, summary in product((False, True), repeat=2):
        call = PendingConnect()
        call.first_end = live_end(call.original, 12000, "interrupted")
        # The closing or summary transaction has to wait for the original writer.
        assert call.pending is not None and call.check() == "retry"
        call.finish_transaction(commit)
        result = unsealed_gate(call.visible, summary=summary)
        if commit:
            assert result == ("TASK_UNAVAILABLE" if summary else "TRAINING_MUST_END")
            assert call.continue_or_seal(12000, original_connection=False) == "empty"
        else:
            assert result == "allowed" and call.check() == "release"
        assert unsealed_gate(call.visible, summary=summary) == "allowed"
        assert call.visible.actual_ms == call.visible.jobs == call.visible.submissions == 0
    print("VT-011 / PL51 PL61: 4 commit/rollback x close/summary orders, active blocks until sealed")


def recovery():
    other = OriginalCall(connected(73))
    for freeze_fails, basis, response_lost in product(
            (False, True), ("speech", "no_speech", "insufficient_speech_evidence"), (False, True)):
        # Identical technical facts, including a nonzero media range, allow all three outcomes.
        media_ms = 298000
        valid = basis == "speech"
        call = OriginalCall(connected())
        call.handoff(300000, freeze_fails)
        call.handoff(310000)
        original = call.facts
        assert call.recover(media_ms, basis=None) == "sealing"
        for fault in ("rollback", "database", "task", "volume", "integrity", "index"):
            assert call.recover(media_ms, fault, basis=basis) == "sealing"
            assert call.facts == original and call.facts.blocks_close
            assert call.facts.planning_state == "connected" and call.basis is None
            assert call.facts.jobs == call.facts.submissions == call.commits == 0
            assert other.recover(298000, basis="speech") == "active"
        outcome = "saved" if valid else "empty"
        assert call.recover(media_ms, "lost_response" if response_lost else None, basis=basis) == (
            "unknown" if response_lost else outcome
        )
        assert call.recover(media_ms, basis=basis) == call.recover(media_ms, basis=basis) == outcome
        saved = call.facts
        assert saved.state == saved.planning_state == outcome and not saved.blocks_close
        assert saved.connected == original.connected == saved.planning_connection
        assert saved.units == call.commits == 1 and saved.end.duration_ms == 300000
        assert saved.end.reason == "interrupted" and call.basis == basis
        assert saved.actual_ms == (300000 if valid else 0)
        assert saved.jobs == saved.submissions == int(valid)
        assert call.notices == (0 if response_lost else saved.jobs)
    assert other.facts.state == "active" and not other.handed_off
    print("VT-012 / TR46-47, TR67: 12 handoffs, six faults, missing verification and replay")

    restored = []
    for frozen, media_ms, basis in ((True, 298000, "speech"), (False, 298000, "speech"),
                                    (False, 298000, "insufficient_speech_evidence"), (False, 0, "no_speech")):
        original = OriginalCall(connected())
        original.handoff(300000, freeze_fails=not frozen)
        # A new app only sees durable facts, with the original task's first_end lost.
        restarted = OriginalCall(original.facts, handed_off=True)
        assert restarted.recover(media_ms, "volume", basis=basis) == "sealing"
        assert restarted.recover(media_ms, basis=basis) in ("saved", "empty")
        restored.append(restarted.facts.actual_ms)
        replay = OriginalCall(restarted.facts, handed_off=True)
        assert replay.recover(media_ms, basis=basis) == restarted.facts.state and replay.commits == 0
    assert restored == [300000, 298000, 0, 0]
    delays = [min(2**i, 30) for i in range(10)]
    assert delays == [1, 2, 4, 8, 16] + [30] * 5 and sum(delays) == 181
    print("VT-012 / TR48: restart 300000/298000/0/0 ms, no duplicate commit; 10 waits = 181 s")


@dataclass(frozen=True)
class ReportSnapshot:
    """Immutable projection of the actual records and adoption state at closure."""
    records: tuple
    by_day: tuple
    reviews: tuple
    chunks: tuple
    latest: tuple
    activities: tuple

    def totals(self):
        # A formal credit never adds another record or any time.
        counts = Counter(r.kind for r, _ in self.records)
        dialogue = sum(counts[kind] for kind in pl21["DIALOGUES"])
        # Count credited chunks, including any in the final transfer, not calls.
        transfer_ids = {r.record_id for r, _ in self.records if r.kind in ("migration", "summary")}
        credits = sum(key in transfer_ids for key, _ in self.reviews)
        actual_ms = sum(day[2] for day in self.by_day)
        return (len(self.by_day), dialogue, actual_ms // 1000, len(self.records),
                counts["initial_drill"], counts["recall"], credits, len(self.reviews))


def report_snapshot(records, chunks, adopted, latest, activities=()):
    """The caller supplies saved records for this owner and actual topic only."""
    record_ids = {record.record_id for record in records}
    assert len(record_ids) == len(records) and adopted <= record_ids
    # Fixture records use string identifiers. Keep numeric IDs in numeric order within a day.
    ordered = sorted(records, key=lambda r: (r.day, not r.record_id.isdigit(),
                                              int(r.record_id) if r.record_id.isdigit() else r.record_id))
    # A stable fixture ID represents an adopted evaluation. A saved-only row has no evaluation.
    evaluations = tuple((r, "assessment-" + r.record_id if r.record_id in adopted else None)
                        for r in ordered)
    reviews = [(r.record_id, r.target) for r in ordered
               if r.kind == "recall" and r.record_id in adopted]
    reviews.extend((key, chunk) for key, chunk, _, formal in activities if formal)
    assert len(reviews) == len(set(reviews))
    assert all(key in adopted for key, _ in reviews)
    assert len(reviews) == sum(len(c.formal) for c in chunks.values())
    days = []
    for day in sorted({r.day for r in ordered}):
        daily = [r for r in ordered if r.day == day]
        ids = tuple(r.record_id for r in daily)
        days.append((day, ids, sum(r.duration_ms for r in daily),
                     sum(r.kind in pl21["DIALOGUES"] for r in daily),
                     sum(r.kind == "initial_drill" for r in daily),
                     sum(r.kind == "recall" for r in daily),
                     sum(key in ids for key, _ in reviews)))
    assert sum(day[2] for day in days) == sum(r.duration_ms for r in ordered)
    assert sum(day[6] for day in days) == len(reviews)
    assert {key for day in days for key in day[1]} == record_ids
    levels = tuple((key, c.level, c.interval, c.due) for key, c in sorted(chunks.items()))
    record_id, conclusion = latest
    if record_id is not None:
        record_id = str(record_id)
        if conclusion in ("improved", "not_improved"):
            assert record_id in adopted
        if record_id not in record_ids:
            assert conclusion == "insufficient"  # A confirmed empty call has no effective record.
    return ReportSnapshot(evaluations, tuple(days), tuple(reviews), levels,
                          (record_id, conclusion), tuple(activities))


def pl48_prefix(strategy):
    # Generate the prior facts with the same allocator as VT-003/004. Never
    # execute PL21 day 7: that fixture has an alternative for C, not missing evidence.
    sample = pl21["Sample"](strategy)
    for day in range(1, 7):
        plan = sample.today(day)
        if day == 6:
            assert set(sample.pending) == {"P"}
            sample.recover_p()
            assert sample.today(day) is plan
        sample.execute(day)
    assert not sample.pending and sample.goals["P"].baseline == 1 and sample.goals["P"].daily == 1
    assert sum(p.reserved for p in sample.plans.values()) == 94
    assert sum(sample.budget(day)[1] for day in sample.plans) == 86
    assert not any(r.target == "D" and r.day in (4, 5) for r in sample.records)
    plan = sample.today(7)
    item, = plan.items
    assert (item.kind, item.target, item.units) == ("migration", "P", 1)
    assert plan.observations == ("C", "D", "B")
    assert set(item.needs[1:]) == {("review", "C", 7), ("review", "D", 7)}
    assert [sample.chunks[k].due for k in "BCD"] == [13, 7, 7]
    return sample, item


def adopt_migration(sample, record_id):
    chunks = sample.chunks
    activities = []
    if "B" in chunks:
        assert not chunks["B"].transfer(7, "fluent", correct=1, independent=True,
                                        natural_use=True, scenario_id=7, scene="import")
        activities.append((record_id, "B", "fluent", False))
    assert not chunks["C"].transfer(7, "unverified", due=True)
    assert chunks["D"].transfer(7, "fluent", due=True, correct=1, independent=True,
                                 natural_use=True, scenario_id=7, scene="import")
    activities.extend(((record_id, "C", "unverified", False), (record_id, "D", "fluent", True)))
    return tuple(activities)


def pl48_run(sample, task, order, empty=False, cross_day=False):
    # This is an independent execution of a single original attempt. Its
    # stored duration and day come from the original connection, not the retry.
    record_id = "71"
    sampled = datetime(2026, 12, 7, 3, tzinfo=timezone.utc)
    if cross_day:
        sampled = datetime(2026, 12, 7, 15, 59, 59, tzinfo=timezone.utc)
    first = Connected(record_id, 12, sampled)
    call = OriginalCall(Facts().connect(first, first.training_date))
    call.handoff(300000)
    assert call.recover(298000, "rollback", basis="speech") == "sealing"
    assert unsealed_gate(call.facts, summary=False) == "TRAINING_MUST_END"
    assert call.facts.jobs == call.facts.submissions == 0
    assert first.training_date.day == 7
    assert call.facts.end.at.astimezone(timing["BUSINESS_TZ"]).day == (8 if cross_day else 7)
    records = list(sample.records)
    adopted = {r.record_id for r in records}
    prior = report_snapshot(records, sample.chunks, adopted, (None, "not_assessed"))
    basis = None
    activities = ()
    successful_events = []
    for event in (*order, "seal", "close", "adopt", "seal", "adopt", "close"):
        if event == "seal":
            result = call.recover(298000, basis="insufficient_speech_evidence" if empty else "speech")
            if call.commits and "seal" not in successful_events:
                successful_events.append("seal")
            if result == "saved" and not any(r.record_id == record_id for r in records):
                records.append(pl21["Record"](record_id, first.training_date.day, task.task_id,
                                               task.kind, task.target, call.facts.actual_ms))
        elif event == "adopt" and call.facts.jobs and record_id not in adopted:
            activities = adopt_migration(sample, record_id)
            adopted.add(record_id)
            successful_events.append("adopt")
        elif event == "close" and not call.facts.blocks_close and basis is None:
            successful_events.append("close")
            state = "adopted" if record_id in adopted else call.facts.state
            comparison = "improved" if state == "adopted" else None
            latest = contracts["goal_result"](
                [contracts["Transfer"](record_id, 12, 1, 7, state, call.facts.actual_ms if state != "empty" else None,
                                        comparison, first.at)],
                12, 1)
            basis = report_snapshot(records, sample.chunks, adopted, latest, activities)
    assert call.commits == call.facts.units == 1
    assert call.facts.jobs == call.facts.submissions == int(not empty)
    assert call.facts.end.duration_ms == 300000
    assert basis.latest[0] == record_id
    assert successful_events[0] == "seal" and successful_events.count("close") == 1
    if empty:
        assert successful_events == ["seal", "close"]
        assert basis.records == prior.records and basis.by_day == prior.by_day
        assert basis.reviews == prior.reviews and basis.chunks == prior.chunks
        assert basis.latest[1] == "insufficient" and not basis.activities
        assert record_id not in adopted and not activities
        return prior, basis
    assert basis.records[:-1] == prior.records and basis.by_day[:-1] == prior.by_day
    assert basis.reviews[:len(prior.reviews)] == prior.reviews
    assert basis.by_day[-1][:6] == (7, (record_id,), 300000, 1, 0, 0)
    adopted_at_close = bool(basis.activities)
    assert basis.by_day[-1][6] == int(adopted_at_close)
    assert successful_events.count("adopt") == 1
    assert adopted_at_close == (successful_events.index("adopt") < successful_events.index("close"))
    assert basis.records[-1][1] == ("assessment-" + record_id if adopted_at_close else None)
    assert basis.latest[1] == ("improved" if adopted_at_close else "insufficient")
    expected = (2, 3, 10) if adopted_at_close else (1, 1, 7)
    assert {k: (level, interval, due) for k, level, interval, due in basis.chunks}["D"] == expected
    assert sample.chunks["D"].formal == [(7, "fluent")] and sample.chunks["D"].due == 10
    assert sample.chunks["C"].due == 7 and record_id in adopted
    if "B" in sample.chunks:
        assert sample.chunks["B"].due == 13 and sample.chunks["B"].correct == 1
        assert sample.chunks["C"].formal == [(4, "fluent")]
    assert all(key == record_id for key, _, _, _ in basis.activities)
    assert len(basis.reviews) == len(prior.reviews) + int(adopted_at_close)
    assert call.facts.actual_ms - 298000 == 2000
    return prior, basis


def report_rows(text, start, stop):
    rows = pl21["table"](text, start, stop)
    return [tuple(int(n.replace(",", "")) for n in row[1:]) for row in rows[2:]]


def reopen_report_totals():
    """Read PL48's current controls and the corresponding VT-011 totals."""
    planning = (HERE / "contexts/planning.md").read_text(encoding="utf-8")
    design = (HERE / "design.md").read_text(encoding="utf-8")
    vt = design.split('<a id="vt-011-pl48-two-scenes">', 1)[1].split("**独立对照。**", 1)[0]
    rows = pl21["table"](vt, "**空场重开统计。**", "**最近实际迁移与首次满足。**")[2:]
    checks = pl21["table"](planning, "#### PL48 · 空场重开与报告截止", "**原场增量核对。**")[2:]
    assert len(rows) == 6 and len(checks) == 5
    assert "409 TRAINING_MUST_END" in checks[1][1] and "73" in checks[1][1]
    assert "2,420 秒" in planning.split("**原场增量核对。**", 1)[1].split("**1.11 历史", 1)[0]
    values = [tuple(int(x.replace(",", "")) for x in row[1:]) for row in rows]
    for row, entry in zip((checks[0], *checks[2:]), values[:4]):
        latest, days, calls, records, delta, seconds, credits, reviews = entry
        assert f"取 {latest}" in row[1] and f"{days} 日、{calls} 场、{records} 份" in row[1]
        assert f"{seconds:,} 秒" in row[1] and f"{reviews} 次" in row[2]
    results = {}
    for latest, days, calls, records, delta, seconds, credits, reviews in values:
        assert seconds == 2060 + delta and reviews == 5 + credits
        assert (days, calls, records) == ((7, 7, 20) if delta else (6, 6, 19))
        assert latest == 73 or (latest == 71 and not delta)
        results[latest, delta, credits] = (days, calls, seconds, records, 8, 5, credits, reviews)
    assert set(results) == {(71, 0, 0), (73, 0, 0), (73, 300, 0), (73, 300, 1),
                            (73, 360, 0), (73, 360, 1)}
    return results


def verify_pl48():
    planning = (HERE / "contexts/planning.md").read_text(encoding="utf-8")
    design = (HERE / "design.md").read_text(encoding="utf-8")
    vt = design.split('<a id="vt-011-pl48">', 1)[1].split("**跨日正常结题。**", 1)[0]
    expected = report_rows(vt, "**截止与总量。**", "**原场增量。**")
    rows = pl21["table"](planning, "**收束与截止。**", "**原场增量。**")[2:]
    planning_totals = [tuple(int(n.replace(",", "").replace(" 秒", ""))
                             for value in row[1:] for n in value.split(" / ")) for row in rows]
    assert expected == planning_totals == [
        (6, 6, 2060, 19, 8, 5, 0, 5),
        (7, 7, 2360, 20, 8, 5, 0, 5),
        (7, 7, 2360, 20, 8, 5, 1, 6),
        (6, 6, 2060, 19, 8, 5, 0, 5),
    ]
    reopened = reopen_report_totals()
    assert reopened[71, 0, 0] == reopened[73, 0, 0] == expected[0]
    assert reopened[73, 300, 0] == expected[1] and reopened[73, 300, 1] == expected[2]
    assert reopened[73, 360, 0][2] == reopened[73, 360, 1][2] == 2420
    inputs = pl21["table"](vt, "**PL48 · 前置记录", "**第 7 天原场。**")[2:-1]
    strategy = pl21["DEFAULT"]
    sample, task = pl48_prefix(strategy)
    assert len(sample.records) == 19 and sum(len(sample.plans[d].items) for d in range(1, 7)) == 17
    results = []
    for order in permutations(("seal", "close", "adopt")):
        prior, basis = pl48_run(*pl48_prefix(strategy), order)
        assert prior.totals() == expected[0]
        assert basis.totals() == expected[1 + int(bool(basis.activities))]
        assert tuple(b - a for a, b in zip(prior.totals(), basis.totals())) == (
            1, 1, 300, 1, 0, 0, int(bool(basis.activities)), int(bool(basis.activities)))
        assert Counter(c[1] for c in basis.chunks) == (
            {3: 2, 2: 2} if basis.activities else {3: 2, 2: 1, 1: 1})
        results.append(basis.totals()[-1])
    assert sorted(results) == [5, 5, 5, 5, 6, 6]
    prior, empty = pl48_run(sample, task, ("seal", "close", "adopt"), empty=True)
    assert empty.totals() == expected[3]
    for order in (("seal", "close", "adopt"), ("seal", "adopt", "close")):
        _, later = pl48_run(*pl48_prefix(strategy), order, cross_day=True)
        _, on_time = pl48_run(*pl48_prefix(strategy), order)
        assert later == on_time
    for row, day in zip(inputs, prior.by_day):
        assert int(row[0]) == day[0]
        assert tuple(map(int, row[4:])) == (len(day[1]), day[2] // 1000, day[6])
    assert len(inputs) == len(prior.by_day) == 6
    print("VT-011 / PL48", strategy, "prefix 2060 s; saved 2360 s, reviews", results,
          "empty 2060 s, 5 reviews; day-8 recovery unchanged")


def independent_reports():
    # One goal with a first baseline, a later daily dialogue and two newly drilled chunks.
    single = pl21["Sample"](pl21["DEFAULT"])
    record = pl21["Record"]
    single.records = [record("base", 1, "t1", "baseline", "P", 300000),
                      record("daily", 6, "t6", "daily", "P", 300000)]
    for key in "CD":
        single.chunks[key] = pl21["Chunk"]()
        for number in (1, 2):
            single.records.append(record(key + str(number), 6, key, "initial_drill", key, 20000))
        single.chunks[key].drill(6)
    task = pl21["Item"]("t7", "migration", "P", 10, 1, (("review", "C", 7), ("review", "D", 7)))
    for order, empty, expected in (
        (("seal", "close", "adopt"), False, (3, 3, 980, 7, 4, 0, 0, 0)),
        (("seal", "adopt", "close"), False, (3, 3, 980, 7, 4, 0, 1, 1)),
        (("seal", "close", "adopt"), True, (2, 2, 680, 6, 4, 0, 0, 0)),
    ):
        prior, basis = pl48_run(deepcopy(single), task, order, empty=empty)
        assert prior.totals() == (2, 2, 680, 6, 4, 0, 0, 0)
        assert basis.totals() == expected

    # A distinct owner on day one. A prepared summary has no actual migration;
    # the same card after confirmed empty capture is a real, inconclusive attempt.
    first = Connected(101, 99, datetime(2026, 12, 1, 3, tzinfo=timezone.utc))
    before = report_snapshot([], {}, set(), contracts["goal_result"]([], 99, 1))
    assert before.latest == (None, "not_assessed")
    call = OriginalCall(Facts().connect(first, first.training_date))
    call.handoff(12000)
    assert unsealed_gate(call.facts, summary=False) == "TRAINING_MUST_END"
    assert call.recover(0, basis="no_speech") == call.recover(0, basis="no_speech") == "empty"
    assert call.facts.units == call.commits == 1
    assert call.facts.jobs == call.facts.submissions == call.facts.actual_ms == 0
    assert unsealed_gate(call.facts, summary=False) == "allowed"
    attempt = contracts["Transfer"](101, 99, 1, 1, "empty", None, None, first.at)
    zero = report_snapshot([], {}, set(), contracts["goal_result"]([attempt], 99, 1))
    assert before.totals() == zero.totals() == (0,) * 8
    assert zero.latest == ("101", "insufficient") and not zero.records and not zero.by_day and not zero.reviews

    # Sum milliseconds first. This checks the display rule independently of the sample durations.
    same_day = [record("one", 1, "t1", "baseline", "P", 300750),
                record("two", 1, "t2", "initial_drill", "C", 20750)]
    summed = report_snapshot(same_day, {}, set(), (None, "not_assessed"))
    assert summed.by_day[0][2] == 321500 and summed.totals()[:3] == (1, 1, 321)
    print("VT-011 controls: single goal 680/980 s, empty summary zero, prepared not assessed, 321500 ms")


def close_and_adopt():
    verify_pl48()
    independent_reports()

    def authorize_summary(earlier, date_matches=True, **fault):
        result = unsealed_gate(earlier.facts, summary=True, same_day=date_matches, **fault)
        if result != "allowed":
            return result, Facts()
        original = Connected(74, 12, earlier.facts.connected.at + timedelta(days=1))
        return result, Facts().connect(original, original.training_date)

    for basis, seal_first in product(("no_speech", "insufficient_speech_evidence", "speech", "silent_timeout"),
                                     (False, True)):
        valid = basis in ("speech", "silent_timeout")
        elapsed = 480000 if basis == "silent_timeout" else 300000
        # PL61: preparation only on day 1. S and P have no baselines on days 13 and 14.
        first = Connected(72, 12, datetime(2026, 12, 13, 3, tzinfo=timezone.utc))
        earlier = OriginalCall(Facts().connect(first, first.training_date))
        earlier.handoff(elapsed)
        assert earlier.recover(298000, "rollback", basis=basis) == "sealing"
        if not seal_first:
            error, blocked = authorize_summary(earlier)
            assert error == "TASK_UNAVAILABLE" and blocked.state == "prepared" and blocked.units == 0
        earlier.recover(298000, basis=basis)
        for fault in ({"readable": False}, {"training_ids": {72}}):
            error, blocked = authorize_summary(earlier, **fault)
            assert error == "DATA_UNAVAILABLE" and blocked.state == "prepared" and blocked.units == 0
        error, expired = authorize_summary(earlier, date_matches=False)
        assert error == "TASK_UNAVAILABLE" and expired.units == 0
        result, summary = authorize_summary(earlier)
        assert result == "allowed" and summary.state == "active" and summary.connected.record_id == 74
        assert summary.connected.training_date.day == 14 and earlier.facts.connected.training_date.day == 13
        summary = summary.seal(live_end(summary.connected, 300000, "natural"), True)
        assert summary.units == 1
        included = [record for record in (earlier.facts, summary) if record.state == "saved"]
        dates = {record.connected.training_date for record in included}
        stats = (len(dates), len(included), sum(record.actual_ms for record in included))
        assert stats == ((2, 2, elapsed + 300000) if valid else (1, 1, 300000))
        assert earlier.facts.planning_state == ("saved" if valid else "empty")
        # The latest P summary is valid here, with insufficient comparison evidence.
        p = contracts["Transfer"](74, 12, 2, 14, "adopted", summary.actual_ms, None, summary.connected.at)
        assert contracts["goal_result"]([p], 12, 2) == (74, "insufficient")
    print("VT-011 / PL61: 8 orders, 16 failed checks and 8 expired cards; actual dates 13/14")


class SessionSlots:
    """Apply the app's session reservation to the historical Pool's lease clock."""

    def __init__(self, reserved, per_session, limit, shared=0):
        self.pool = Pool(reserved + shared, reserved)
        self.per_session = per_session
        self.limit = limit
        self.sessions = {}
        self.pool.open_guard("app", "guard")

    def reserve(self, session):
        if self.limit * self.per_session > self.pool.reserved:
            return "disabled"
        if session in self.sessions:
            return self.sessions[session]
        if len(self.sessions) >= self.limit:
            return "busy"
        taken = {index for slots in self.sessions.values() for index in slots}
        free = [i for i in range(self.pool.reserved) if i not in taken and self.pool.slots[i] is None]
        if len(free) < self.per_session:
            return "busy"
        self.sessions[session] = tuple(free[:self.per_session])
        return self.sessions[session]

    def acquire(self, session, key, deadline):
        if self.pool.now >= deadline:
            return "expired"
        slots = self.sessions[session]
        index, existing = self.pool.lookup(key)
        if existing and index not in slots:
            return "conflict"
        # Run the original lease rules on this session's assigned indices only.
        local = Pool(len(slots), len(slots))
        local.guard, local.now = self.pool.guard, self.pool.now
        local.slots = [self.pool.slots[i] for i in slots]
        selected = local.acquire(key, "app", "live", "call-" + key,
                                 duration=deadline - local.now, guard="guard")
        if not isinstance(selected, int):
            return selected
        index = slots[selected]
        self.pool.slots[index] = local.slots[selected]
        return index


def settings():
    # Read the five group examples independently of their printed q and R.
    groups = [(1, 0), (1, 1), (2, 2), (2, 1), (3, 2)]
    assert [p + h for p, h in groups] == [1, 2, 4, 3, 5]
    for (p, h), limit in product(groups, (1, 2)):
        needed = limit * (p + h)
        short = SessionSlots(needed - 1, p + h, limit, shared=2)
        assert short.reserve("A") == "disabled" and not short.sessions
        available = SessionSlots(needed, p + h, limit)
        for session in "AB"[:limit]:
            reserved = available.reserve(session)
            assert len(reserved) == p + h and available.reserve(session) == reserved
            for i in range(p + h):
                assert available.acquire(session, session + str(i), 10) in reserved
            assert available.acquire(session, session + "extra", 10) == "busy"
        assert available.reserve("C") == "busy"
    borrowed = SessionSlots(4, 2, 2)
    assert borrowed.pool.end_guard("app", "guard")
    assert borrowed.pool.acquire("loan", "worker", "normal", "other") == 0
    assert borrowed.pool.open_guard("app", "guard")
    assert borrowed.reserve("A") == (1, 2)
    assert borrowed.reserve("B") == "busy"
    assert borrowed.pool.finish("loan", "worker", "terminal")
    assert borrowed.reserve("B") == (0, 3)
    print("VT-013 / CAP07: 10 configurations and 10 shortfalls, borrowed slot blocks second session")


def cancellation():
    # This old configuration is a counterexample, and is now rejected before admission.
    old = Pool(1, 1)
    assert old.open_guard("app", "guard")
    assert old.acquire("old", "app", "live", "old-call", 10, "guard") == 0
    old.advance(2)
    assert old.finish("old", "app", "uncertain")
    old.advance(3)
    assert old.acquire("new", "app", "live", "new-call", 10, "guard") == "busy"
    assert old.slots[0].reuse - old.now == 17
    assert SessionSlots(1, 2, 1).reserve("A") == "disabled"
    for signal in ("task-finished", "task-failed", "sentence-end", "cancel", "lost", "late"):
        app = SessionSlots(2, 2, 1)
        app.reserve("A")
        assert app.acquire("A", "first", 10) == 0
        app.pool.advance(2)
        verified = signal in ("task-finished", "task-failed")
        assert app.pool.finish("first", "app", "terminal" if verified else "uncertain")
        app.pool.advance(3)
        new_slot = app.acquire("A", "second", 25)
        assert new_slot == (0 if verified else 1)
        second = app.pool.slots[new_slot]
        if signal == "late":
            app.pool.advance(4)
            assert app.pool.finish("first", "app", "terminal")
        elif not verified:
            app.pool.advance(19)
            assert app.acquire("A", "reuse", 25) == "busy"
            app.pool.advance(20)
            assert app.acquire("A", "reuse", 25) == 0
        assert not app.pool.finish("first", "app", "terminal")
        assert app.pool.slots[new_slot] == second
    app = SessionSlots(2, 2, 1)
    app.reserve("A")
    assert app.acquire("A", "stale", 10) == 0
    assert app.pool.finish("stale", "app", "not_started")
    assert app.acquire("A", "current", 10) == 0
    print("VT-005/013 / CAP08: legacy wait 17 s; six signals, stale keys and unsent cancellation")


def dual():
    # Keep one active ASR per session in the shared case. Both old output calls remain occupied.
    for include_asr in (False, True):
        width = 5 if include_asr else 4
        orders = [p for p in permutations(("At", "As", "Bt", "Bs"))
                  if p.index("At") < p.index("As") and p.index("Bt") < p.index("Bs")]
        assert len(orders) == 6
        for order in orders:
            app = SessionSlots(width * 2, width, 2)
            for session in "AB":
                app.reserve(session)
                if include_asr:
                    app.acquire(session, session + "asr", 90)
                for kind in ("text", "speech"):
                    key = session + kind
                    assert app.acquire(session, key, 10) in app.sessions[session]
                    assert app.pool.finish(key, "app", "uncertain")
            app.pool.advance(3)
            for key in order:
                assert app.acquire(key[0], key, 25) in app.sessions[key[0]]
            assert all(app.pool.slots)
            assert app.acquire("A", "extra", 25) == "busy"
    for order in permutations(("A", "B")):
        app = SessionSlots(4, 2, 2)
        for session in order:
            app.reserve(session)
            assert app.acquire(session, session + "old", 10) in app.sessions[session]
        assert app.acquire("A", "new", 25) in app.sessions["A"]
        assert app.acquire("A", "third", 25) == "busy"
        assert app.acquire("B", "new-B", 25) in app.sessions["B"]
        assert all(app.pool.slots)
    for kind in ("text", "speech"):
        app = SessionSlots(4, 2, 2)
        for session in "AB":
            app.reserve(session)
            old = session + kind
            assert app.acquire(session, old, 10) in app.sessions[session]
            assert app.pool.finish(old, "app", "uncertain")
        app.pool.advance(3)
        for session in "AB":
            assert app.acquire(session, session + "new", 25) in app.sessions[session]
        assert all(app.pool.slots)
    print("VT-013 / CAP09: 6 valid interleavings each for shared output and all-in-one, separate groups peak 4")

def exhausted_pool():
    app = SessionSlots(2, 2, 1)
    app.reserve("A")
    for key in ("old", "new"):
        assert app.acquire("A", key, 10) in app.sessions["A"]
        assert app.pool.finish(key, "app", "uncertain")
    app.pool.advance(3)
    assert app.acquire("A", "third", 25) == "busy"
    return app


def deadline_and_recovery():
    for release, deadline, expected in ((4, 6, 0), (20, 25, 0), (20, 6, "expired"),
                                        (20, 20, "expired")):
        app = exhausted_pool()
        app.pool.advance(min(deadline, release))
        if release == 4:
            assert app.pool.finish("old", "app", "terminal")
        assert app.acquire("A", "third", deadline) == expected

    for request_stop, expected in ((479000, "interrupted"), (480000, "time_limit"),
                                   (481000, "time_limit")):
        app = exhausted_pool()
        assert app.acquire("A", "third", 6) == "busy"
        call = OriginalCall(connected())
        call.handoff(min(request_stop, 480000))
        assert call.first_end.reason == expected
        assert call.recover(298000, "rollback", basis="speech") == "sealing"
        assert call.recover(298000, basis="speech") == call.recover(298000, basis="speech") == "saved"
        assert call.facts.units == call.facts.jobs == call.commits == 1
        assert call.facts.actual_ms == min(request_stop, 480000)
        # A saved call ends the item's admission even when C still lacks evidence.
        assert call.facts.state == "saved" and not call.facts.blocks_close
        assert call.facts.jobs == 1 and call.facts.units == 1
    print("VT-005/012/013 / CAP10: four deadline cases, three joined rollback and recovery cases")


def prompt_evidence():
    order = contracts["prompt_order"]
    # The later audio fragment is dropped if it belongs to an invalidated output.
    prompt = (100, 200)
    utterance = (250, 340)
    observed = []
    for last_played in (220, 80, 150):
        if last_played >= prompt[1]:
            result = order(prompt, 10, utterance, 15)
        elif last_played < prompt[0]:
            result = "independent"
        else:
            result = "unverified"
        observed.append(result)
    assert observed == ["prompted", "independent", "unverified"]
    assert [int(result == "independent") for result in observed] == [0, 1, 0]
    print("VT-005 / TR12: played / unplayed / partial prompt -> 0 / 1 / 0 credits")


if __name__ == "__main__":
    connect_recheck()
    recovery_entry()
    startup_recheck()
    connect_and_close()
    recovery()
    close_and_adopt()
    settings()
    cancellation()
    dual()
    deadline_and_recovery()
    prompt_evidence()

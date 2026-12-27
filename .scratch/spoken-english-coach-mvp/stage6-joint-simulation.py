"""Joint 1.13 acceptance simulations using default_rules and controlled facts, not live services."""
from collections import Counter
from contextlib import closing, redirect_stdout
from copy import deepcopy
from dataclasses import replace
from datetime import timedelta
from io import StringIO
from itertools import permutations, product
import json
import sqlite3
from pathlib import Path
from runpy import run_path

HERE = Path(__file__).resolve().parent


def read_fixture(name):
    with redirect_stdout(StringIO()):
        return run_path(str(HERE / ("stage6-" + name + "-simulation.py")))


transfer = read_fixture("transfer-supplement")
answer = read_fixture("answer-recovery")
dialogue = transfer["dialogue"]
pl21 = dialogue["pl21"]
report_snapshot = dialogue["report_snapshot"]
goal_result = dialogue["contracts"]["goal_result"]
Transfer = dialogue["contracts"]["Transfer"]
DEFAULT = pl21["DEFAULT"]


def prefix_with_failed_a(strategy):
    # Reuse the same generated plan and saved day-6 input. Only A's adoption is deferred.
    sample = pl21["Sample"](strategy)
    for day in range(1, 6):
        sample.today(day)
        sample.execute(day)
    day6 = sample.today(6)
    sample.recover_p()
    assert sample.today(6) is day6
    a_before = deepcopy(sample.chunks["A"])
    sample.execute(6)
    a, = (r for r in sample.records if r.day == 6 and r.target == "A")
    assert a.kind == "recall" and a.duration_ms == 20000 and a_before.due == 6
    # The joint fixture uses 18 for the original answer in both history and reports.
    index = sample.records.index(a)
    a = replace(a, record_id="18")
    sample.records[index] = a
    # Exclude the protected chunk from day-7 candidates, but retain its real history.
    sample.chunks.pop("A")
    day7 = sample.today(7)
    sample.chunks["A"] = a_before
    item, = day7.items
    assert item.kind == "migration" and item.target == "P"
    assert set(day7.observations) == {"B", "C", "D"} and all(n[1] != "A" for n in item.needs)
    assert sample.today(7) is day7 and len(sample.records) == 19
    return sample, item, a


def open_answer(plan, a, topic):
    """Bind the same saved record to P07, P09 and the frozen report."""
    assert a.day == plan.day == 6 and a.kind == "recall"
    item, = (i for i in plan.items if i.task_id == a.task_id)
    assert item.kind == a.kind and item.target == a.target
    number = int(a.record_id)
    db, base = answer["make_case"](topic=topic)
    submitted = answer["drill"]["timestamp"](6).isoformat()
    with db:
        db.execute("DELETE FROM activity")
        db.execute("DELETE FROM assessment")
        db.execute("DELETE FROM attempt WHERE record_id IN (75,76)")
        db.execute("DELETE FROM job WHERE record_id IN (75,76)")
        db.execute("DELETE FROM item WHERE id=69")
        db.execute("DELETE FROM plan WHERE id=6")
        db.execute("UPDATE plan SET id=?,day=? WHERE id=7", (plan.plan_id, plan.day))
        db.execute("UPDATE item SET id=?,plan_id=? WHERE id=70", (item.task_id, plan.plan_id))
        db.execute("UPDATE attempt SET record_id=?,day=?,submitted=?,item_id=? WHERE record_id=77",
                   (number, a.day, submitted, item.task_id))
        db.execute("UPDATE job SET record_id=? WHERE record_id=77", (number,))
        db.execute("UPDATE media SET record_id=? WHERE record_id=77", (number,))
        db.execute("UPDATE question SET opened=?", (submitted,))
        db.execute("UPDATE chunk SET due=6,interval_days=3,level=2 WHERE id=23")
    return db, replace(base, record=number, task=item.task_id, plan_day=plan.day,
                       training_day=a.day, submitted=submitted)


def check_recovery(db, original):
    access = answer["access"]
    number = original.record
    assert access(db, original, "chunk") == (200, {"recordId": str(number), "jobState": "failed"})
    assert answer["history"](db, 11, original.topic) == [number]
    assert answer["history"](db, 11, None) == [] and answer["history"](db, 22) == []
    assert access(db, original, "record", record=number, session="revoked") == (401, None)
    assert access(db, original, "audio", record=number, session="other") == (404, None)
    assert access(db, original, "retry", record=number, session="other") == (404, None)
    assert access(db, original, "audio", record=number) == (200, answer["AUDIO"])
    assert access(db, original, "question", record=number)[1]["submittedRecordIds"] == [str(number)]
    assert access(db, original, "retry", record=number) == (202, "queued", 1)
    assert access(db, original, "retry", record=number) == (202, "queued", 0)
    assert answer["claim"](db, "current") == 1


def adopt_a(db, original, sample, a, adopted):
    # Model a single conditional adoption in the controlled fixture.
    if a.record_id in adopted:
        return
    number = original.record
    assert (str(number), original.task, original.training_day) == (a.record_id, a.task_id, a.day)
    aid = "assessment-" + a.record_id
    with db:
        assert db.execute("UPDATE job SET state='succeeded',lease=NULL WHERE record_id=? "
                          "AND state='running' AND lease='current'", (number,)).rowcount == 1
        db.execute("INSERT INTO assessment VALUES (?,?,'fluent')", (aid, number))
        db.execute("INSERT INTO activity VALUES (?,23,6,1,6)", (number,))
        assert db.execute("UPDATE attempt SET state='adopted',assessment_id=? "
                          "WHERE record_id=? AND state='saved'", (aid, number)).rowcount == 1
        assert sample.chunks["A"].review(original.training_day, "fluent")
        db.execute("UPDATE chunk SET due=?,interval_days=?,level=? WHERE id=23",
                   (sample.chunks["A"].due, sample.chunks["A"].interval, sample.chunks["A"].level))
    adopted.add(a.record_id)
    assert answer["access"](db, original, "chunk") == (200, None)
    assert answer["access"](db, original, "retry", record=number)[0] == 200
    assert sample.chunks["A"].due == 13


def first_transfer(sample, item, commit):
    # When the first contact is unconfirmed, keep it registered until the transaction ends.
    case = transfer["Transfer112"].from_sample(sample)
    assert case.task == item
    card = case.new_card(71)
    assert case.prepare(card) == "prepared"
    pending = dialogue["PendingConnect"](session_valid=False)
    pending.original = dialogue["Connected"](71, card.topic, transfer["START"])
    pending.identity = (11, card.record, card.task, pending.original.training_date,
                        card.topic, "transfer", card.version)
    assert pending.begin()
    pending.first_end = dialogue["live_end"](pending.original, 12000, "interrupted")
    assert pending.check() == "retry" and pending.registered
    assert pending.visible.state == pending.visible.planning_state == "prepared"
    pending.finish_transaction(commit)
    if commit:
        assert pending.check() == "takeover" and pending.registered
        assert dialogue["unsealed_gate"](pending.visible, summary=False) == "TRAINING_MUST_END"
        assert case.connect(card, 0) and case.latest().connection.at == pending.original.at
        assert pending.continue_or_seal(12000, original_connection=False) == "empty"
        assert case.finish(transfer["Capture"]("interrupted", 12)) == "empty"
        assert case.status() == ("reopen", case.roster)
        card = case.new_card()
        assert case.prepare(card) == "prepared" and case.connect(card, 30)
    else:
        assert pending.check() == "release" and not pending.registered
        assert pending.visible.state == "prepared" and not pending.visible.units
        assert case.connect(card, 0)
    assert pending.visible.actual_ms == pending.visible.jobs == 0
    assert dialogue["unsealed_gate"](pending.visible, summary=False) == "allowed"
    original = dialogue["Connected"](card.record, 12, case.latest().connection.at)
    call = dialogue["OriginalCall"](dialogue["Facts"]().connect(original, original.training_date))
    call.handoff(300000)
    assert call.recover(298000, "rollback", basis="speech") == "sealing"
    assert dialogue["unsealed_gate"](call.facts, summary=False) == "TRAINING_MUST_END"
    assert call.recover(298000, "lost_response", basis="speech") == "unknown"
    assert call.recover(298000, basis="speech") == "saved" and call.commits == call.facts.jobs == 1
    assert case.finish(transfer["Capture"](call.facts.end.reason, 300, speech=True)) == "saved"
    assert not case.authorize(case.new_card(75))
    record = case.save_original(sample)
    assert record.record_id == str(original.record_id)
    adopt_for_report(sample, case, "achieved", "improved")
    assert case.totals() == (1, 1, 1, 300) and case.settled == {transfer["DUE_D"]}
    return case, record


def joint_closure():
    strategy = DEFAULT
    for commit, adopt_first in product((False, True), repeat=2):
        sample, item, a = prefix_with_failed_a(strategy)
        adopted = {r.record_id for r in sample.records} - {a.record_id}
        case, record = first_transfer(sample, item, commit)
        adopted.add(record.record_id)
        assert sample.completed_transfers == {item.needs[0]: (record.record_id, 7)}
        latest = case.comparison()
        assert latest == (73 if commit else 71, "improved")
        activities = tuple((record.record_id, chunk, value, chunk == "D")
                           for (_, chunk), value in case.activities.items())
        db, original = open_answer(sample.plans[6], a, 12)
        with closing(db):
            check_recovery(db, original)
            if adopt_first:
                adopt_a(db, original, sample, a, adopted)
            basis = report_snapshot(sample.records, sample.chunks, adopted, latest, activities)
            snapshot = deepcopy(basis)
            assert basis.totals() == (7, 7, 2360, 20, 8, 5, 1, 6 if adopt_first else 5)
            assert basis.by_day[-1][6] == 1 and basis.by_day[-2][6] == (2 if adopt_first else 1)
            original_row, = ((r, aid) for r, aid in basis.records if r.day == 6 and r.target == "A")
            number, task_id, day, duration, aid = db.execute("""
                SELECT a.record_id,a.item_id,a.day,m.duration,a.assessment_id
                FROM attempt a JOIN media m ON m.record_id=a.record_id
                WHERE a.owner=? AND a.topic=? AND a.record_id=?
            """, (original.owner, original.topic, original.record)).fetchone()
            assert original_row == (a, aid)
            assert (str(number), task_id, day, duration) == (a.record_id, a.task_id, a.day, a.duration_ms)
            assert (aid is not None) == adopt_first
            page, = answer["page"](db, original.owner, original.topic)[1]
            assert (str(page["record_id"]), page["item_id"], page["day"]) == (a.record_id, a.task_id, a.day)
            assert ((a.record_id, "A") in basis.reviews) == adopt_first
            assert (record.record_id, "D") in basis.reviews and (record.record_id, "C") not in basis.reviews
            adopt_a(db, original, sample, a, adopted)
            adopt_a(db, original, sample, a, adopted)
            assert basis == snapshot and sum(len(c.formal) for c in sample.chunks.values()) == 6
            assert case.chunks["C"].due == 7 and case.chunks["D"].due == 10
            assert answer["activities"](db) == [original.record]
            assert db.execute("SELECT assessment_id FROM attempt").fetchone()[0] == "assessment-" + a.record_id
            assert not replace(case, active=False).authorize(case.new_card(75))


def two_credits():
    # A separate fixture with both eligible chunks verified, never substituted for T04 or J04.
    strategy = DEFAULT
    sample, item = dialogue["pl48_prefix"](strategy)
    case = transfer["Transfer112"].from_sample(sample)
    transfer["connect_initial"](case)
    case.finish(transfer["Capture"]("natural", 300, speech=True))
    transfer["evaluate"](case, "achieved", {"C": "fluent", "D": "fluent", "B": "variant"})
    assert case.status() == ("done", None)
    record = case.save_original(sample)
    activities = tuple((record.record_id, chunk, value, chunk in ("C", "D"))
                       for (_, chunk), value in case.activities.items())
    adopted = {r.record_id for r in sample.records}
    basis = report_snapshot(sample.records, case.chunks, adopted, case.comparison(), activities)
    assert basis.totals() == (7, 7, 2360, 20, 8, 5, 2, 7)
    assert basis.by_day[-1][6] == 2 and basis.by_day[-1][3] == 1
    assert {chunk for key, chunk in basis.reviews if key == record.record_id} == {"C", "D"}
    assert case.chunks["C"].due == 14 and case.chunks["D"].due == 10


def progress_from_adoption(sample, case):
    # The ordered attempts of this fixture are adopted in connection order.
    # Only the first technical empty call can be followed by a same-day reopening.
    item = case.task
    assert item in sample.plans[case.plan_day].items
    original_need = item.needs[0]
    assert original_need[0] == "migration" and original_need[2] == "P"
    completed = {}
    for attempt in case.item.attempts:
        number = attempt.connection.record_id
        card = case.cards[number]
        assert attempt.connection.item_id == card.task == item.task_id
        assert card.baseline == case.baseline
        if attempt.state != "adopted":
            continue
        if case.evaluations[number].outcome in ("achieved", "unachieved"):
            completed.setdefault(original_need, (number, card.day))
    if original_need in completed:
        number, day = completed[original_need]
        assert sample.satisfy_migration(item, number, day) == (str(number), day)
        assert sample.goals["P"].transfer == day
    sample.chunks = deepcopy(case.chunks)
    return completed


def plan_transfer(reopen, strategy=DEFAULT, uncertain=False):
    sample, task = dialogue["pl48_prefix"](strategy)
    case = transfer["Transfer112"].from_sample(sample)
    assert task == case.task and case.roster == ("C", "D", "B")
    transfer["connect_initial"](case)
    if reopen:
        assert case.finish(transfer["Capture"]("interrupted", 12, uncertain_speaker=uncertain)) == "empty"
        assert not case.jobs and not case.evaluations and case.totals() == (1, 0, 0, 0)
        assert case.status() == ("reopen", case.roster)
        card = case.new_card()
        assert card.predecessor == 71 and card.task == task.task_id and card.baseline == case.baseline
        assert not case.authorize(replace(card, scope=("C",)))
        assert case.prepare(card) == "prepared" and case.connect(card, 30)
    return sample, case


def pending_plan_transfer(reopen, strategy=DEFAULT, uncertain=False):
    sample, case = plan_transfer(reopen, strategy, uncertain)
    number = 73 if reopen else 71
    duration = 300 if reopen else 360
    assert case.finish(transfer["Capture"]("interrupted", duration, speech=True)) == "saved"
    record = case.save_original(sample)
    assert case.totals() == (1, 1, 1, duration)
    assert record.task_id == case.task.task_id and record.day == 7
    assert sample.used(case.task) == case.item.used_units == 1
    assert sample.budget(7) == (10, 10, 0, 10)
    assert set(case.jobs) == {number} and not case.evaluations
    assert not case.authorize(case.new_card(75))
    case.day = 8
    case.jobs[number] = "failed"
    sample.pending["P"] = (("migration", "P"), 7, record)
    sample.pending_scopes[record.record_id] = case.roster
    for name in case.roster:
        sample.chunks.pop(name)
    return sample, case


def apply_pending_migration(sample, case):
    record = sample.pending["P"][2]
    number = int(record.record_id)
    outcome = case.evaluations[number].outcome
    completed = progress_from_adoption(sample, case)
    if outcome == "unverified":
        # An adopted but unverified record increases coverage without completing the need.
        sample.goals["P"].count += 1
        sample.goals["P"].recent = record.day
        assert not completed
    else:
        assert completed == {case.task.needs[0]: (number, 7)}
    sample.pending.pop("P")
    sample.pending_scopes.pop(record.record_id)


def accept_plan_transfer(sample, case, outcome):
    record = sample.pending["P"][2]
    number = int(record.record_id)
    assert case.retry(number) == 202 and case.retry(number) == 202
    case.jobs[number] = "running"
    evaluation = transfer["evaluate"](case, outcome, {c: transfer["MISSING"][c] for c in case.roster})
    apply_pending_migration(sample, case)
    assert case.adopt(number, evaluation) == "replay" and case.retry(number) == 200
    assert not case.needs_supplement[number] and case.item.used_units == sample.used(case.task) == 1
    assert set(case.activities) == {(number, c) for c in case.roster}
    assert case.settled == {transfer["DUE_D"]}
    assert [sample.chunks[c].due for c in "BCD"] == [13, 7, 10]
    assert sample.chunks["D"].formal == [(7, "fluent")]
    assert sample.goals["P"].count == 3 and sample.goals["P"].recent == 7
    assert sample.budget(7) == (10, 10, 0, 10)


def check_plan_allocation(sample, case, proposal, outcome, adopted_before_read):
    plan = proposal.plan
    pending, progress, due_at_read, _ = proposal.basis
    number = case.latest().connection.record_id
    p_transfer = next(day for goal, day, _ in progress if goal == "P")
    expected = [("migration", "S")]
    if not adopted_before_read:
        assert pending == (("P", str(number), case.roster),)
        assert not set(case.roster) & dict(due_at_read).keys()
        assert p_transfer is None
    else:
        assert not pending and dict(due_at_read) == {"A": 13, "B": 13, "C": 7, "D": 10}
        if outcome == "unverified":
            assert p_transfer is None
            expected = [("migration", "P")]
        else:
            assert p_transfer == 7
            expected.append(("recall", "C"))
    assert [(item.kind, item.target) for item in plan.items] == expected
    assert plan.reserved == (12 if len(expected) == 2 else 10)
    assert plan.items[0].task_id != case.task.task_id
    if expected[0][1] == "P":
        assert plan.items[0].needs == (case.task.needs[0], transfer["DUE_C"])
    else:
        assert plan.items[0].needs == (sample.dialogue_need("migration", "S", 8),)
    if len(expected) == 2:
        assert plan.items[1].needs == (transfer["DUE_C"],)
    assert all(transfer["DUE_D"] not in item.needs for item in plan.items)


def publication_order(reopen, outcome, timing):
    sample, case = pending_plan_transfer(reopen)
    service = pl21["day_service"](sample, 8)
    session = pl21["Session"](11, "pc", "current")
    begin = (session, "https://coach.test", session.csrf, {})

    def adopt_now():
        accept_plan_transfer(sample, case, outcome)

    if timing == "before_get":
        adopt_now()
    query = service.get(session)
    assert pl21["auto_post"](query, session, session)
    assert not service.drafts and not service.relevance_calls and not service.writes
    if timing == "after_get":
        adopt_now()
    assert service.begin_post(*begin) is None
    if timing == "after_post":
        adopt_now()
    before = not sample.pending
    proposal = service.read_input()
    assert 8 not in sample.plans and service.drafts == 1
    check_plan_allocation(sample, case, proposal, outcome, before)
    if timing == "before_publish":
        adopt_now()
    status, view = service.publish(proposal, session=session)
    assert status == 200 and view.state == "published"
    if timing == "after_publish":
        adopt_now()
    assert sample.plans[8] is proposal.plan and service.bases[8] == proposal.basis
    assert view.pending == int(timing == "after_publish")
    assert service.get(session) == service.post(*begin) == (200, replace(view, pending=0))
    assert service.writes == service.drafts == 1 and not sample.can_start(8, case.task)
    assert view.task_ids == tuple(i.task_id for i in proposal.plan.items)
    assert view.budget[0] == proposal.plan.reserved
    if len(proposal.plan.items) == 2:
        recall = proposal.plan.items[1]
        assert sample.can_start(8, recall)
        sample.complete_recall(8, recall, "day8-c")
        assert sample.chunks["C"].due == 15 and not sample.can_start(8, recall)
    else:
        assert sample.chunks["C"].due == 7
    return tuple(i.target for i in proposal.plan.items)


def competition(reopen, outcome, old_wins):
    sample, case = pending_plan_transfer(reopen)
    service = pl21["day_service"](sample, 8)
    phone = pl21["Session"](11, "phone", "phone-token")
    pc = pl21["Session"](11, "pc", "pc-token")
    for session in (phone, pc):
        assert pl21["auto_post"](service.get(session), session, session)
        assert service.begin_post(session, "https://coach.test", session.csrf, {}) is None
    old = service.read_input()
    accept_plan_transfer(sample, case, outcome)
    new = service.read_input()
    check_plan_allocation(sample, case, old, outcome, False)
    check_plan_allocation(sample, case, new, outcome, True)
    winner, loser = (old, new) if old_wins else (new, old)
    first, second = (phone, pc) if old_wins else (pc, phone)
    result = service.publish(winner, session=first)
    assert result[0] == 200 and service.publish(loser, session=second) == result
    assert service.get(phone) == service.get(pc) == result
    assert service.writes == 1 and service.drafts == 2
    assert sample.plans[8] is winner.plan and service.bases[8] == winner.basis
    assert sample.chunks["C"].due == 7
    return winner.plan.reserved


def identity_checks():
    sample, task = dialogue["pl48_prefix"](pl21["DEFAULT"])
    case = transfer["Transfer112"].from_sample(sample)
    other_task = sample.plans[2].items[0].task_id
    other_baseline = next(r.record_id for r in sample.records if r.kind == "baseline" and r.target == "S")
    assert case.task == task and task.needs[0][-1] == case.baseline
    for record in (71, 73):
        card = case.new_card(record)
        assert case.authorize(card)
        before = deepcopy(case)
        for fields in (dict(task=other_task), dict(baseline=other_baseline),
                       dict(task="other-owner-task"), dict(baseline="other-owner-baseline")):
            wrong = replace(card, **fields)
            assert not case.authorize(wrong) and not case.connect(wrong, 0 if record == 71 else 30)
            assert case == before
        assert case.prepare(card) == "prepared" and case.connect(card, 0 if record == 71 else 30)
        case.finish(transfer["Capture"]("interrupted", 12 if record == 71 else 300, speech=record == 73))
    assert case.totals() == (1, 1, 1, 300) and set(case.jobs) == {73}


def empty_plan(strategy=pl21["DEFAULT"]):
    for reopen in (False, True):
        sample, case = plan_transfer(reopen, strategy)
        assert case.finish(transfer["Capture"]("interrupted", 12)) == "empty"
        assert case.totals() == (1, 0, 0, 0)
        assert not case.jobs and not case.evaluations and not case.settled
        assert case.comparison() == (73 if reopen else 71, "insufficient")
        sample.empty_dialogues.add(case.task.task_id)
        assert sample.budget(7) == (10, 10, 0, 10) and sample.home(7)[-1] == 0
        assert len(sample.records) == 19 and sample.goals["P"].count == 2
        case.day = 8
        service = pl21["day_service"](sample, 8)
        session = pl21["Session"](11, "pc", "current")
        old = service.read_plan(session, pl21["fixture_date"](7))[1]
        assert old.budget == (10, 10, 0, 10) and old.tasks[0].display_state == "exhausted"
        assert service.task_status(session, case.task.task_id, start=True) == 409
        assert pl21["open_home"](service, session)[0] == 200
        plan = sample.plans[8]
        item, = plan.items
        assert (item.kind, item.target) == ("migration", "P") and item.task_id != case.task.task_id
        assert item.needs == case.task.needs and plan.observations == case.roster and plan.reserved == 10


def vt003():
    outcomes = transfer["OUTCOMES"]
    times = ("before_get", "after_get", "after_post", "before_publish", "after_publish")
    results = [publication_order(reopen, outcome, timing)
               for reopen, outcome, timing in product((False, True), outcomes, times)]
    assert len(results) == 30 and results.count(("S", "C")) == 12
    assert results.count(("P",)) == 6 and results.count(("S",)) == 12
    races = [competition(reopen, outcome, old_wins)
             for reopen, outcome, old_wins in product((False, True), outcomes, (True, False))]
    assert len(races) == 12 and races.count(12) == 4 and races.count(10) == 8
    identity_checks()
    empty_plan()
    print("VT-003 / PL66 default: 30 adoption orders, 12 two-device races, 8 task/baseline mismatches")
    print("Day 8: S only 12, S and C 12, P continuation 6; two additional empty-call checks")


def verify_next_plan(sample, case, outcome, c):
    original = case.task
    original_need = original.needs[0]
    number = case.latest().connection.record_id
    assert len(sample.records) == 20 and sample.used(original) == case.item.used_units == 1
    assert sample.budget(7) == (10, 10, 0, 10)
    assert case.totals()[0:3] == (1, 1, 1) and case.comparison()[0] == number
    assert set(case.jobs) == set(case.evaluations) == {number}
    assert not case.needs_supplement[number] and not case.authorize(case.new_card(75))
    assert sample.goals["P"].count == 3 and sample.goals["P"].recent == 7
    expected = None if outcome == "unverified" else (str(number), 7)
    assert sample.completed_transfers.get(original_need) == expected
    assert len(sample.completed_transfers) == int(expected is not None)
    assert sample.unmet_migrations(8) == (set() if expected else {original_need})
    assert sample.chunks["D"].formal == [(7, "fluent")] and sample.chunks["D"].due == 10
    assert sample.chunks["B"].due == 13 and sample.chunks["C"].due == (14 if c == "fluent" else 7)
    assert case.settled == ({transfer["DUE_D"], transfer["DUE_C"]} if c == "fluent" else {transfer["DUE_D"]})
    original_plan = sample.plans[7]
    case.day = 8
    assert case.retry(number) == 200 and not case.authorize(case.new_card(75))
    service = pl21["day_service"](sample, 8)
    session = pl21["Session"](11, "pc", "current")
    assert service.task_status(session, original.task_id, start=True) == 409
    assert service.get(session)[1].state == "unpublished" and 8 not in sample.plans
    status, view = pl21["open_home"](service, session)
    assert status == 200 and view.state == "published"
    plan = sample.plans[8]
    assert sample.plans[7] == original_plan and not sample.can_start(8, original)
    assert all(transfer["DUE_D"] not in item.needs for item in plan.items)
    assert service.get(session) == (status, view) and service.writes == service.drafts == 1
    if expected:
        assert (plan.items[0].kind, plan.items[0].target) == ("migration", "S")
        if c == "fluent":
            assert len(plan.items) == 1 and plan.reserved == 10
        else:
            assert len(plan.items) == 2 and plan.reserved == 12
            recall = plan.items[1]
            assert recall.kind == "recall" and recall.needs == (transfer["DUE_C"],)
            assert recall.task_id != original.task_id and sample.can_start(8, recall)
            answer = sample.complete_recall(8, recall, "day8-c")
            assert sample.complete_recall(8, recall, "day8-c") == answer
            assert sample.chunks["C"].due == 15 and not sample.can_start(8, recall)
            assert sample.chunks["C"].formal == [(4, "fluent"), (8, "fluent")]
    else:
        continued, = plan.items
        assert (continued.kind, continued.target) == ("migration", "P")
        assert continued.task_id != original.task_id and plan.reserved == 10
        assert continued.needs == ((original_need,) if c == "fluent" else (original_need, transfer["DUE_C"]))
    return tuple(i.target for i in plan.items)


def single_adoption(strategy, reopen, reason, outcome, c):
    sample, case = plan_transfer(reopen, strategy)
    number = 73 if reopen else 71
    seconds = 480 if reason == "time_limit" else 360
    assert case.finish(transfer["Capture"](reason, seconds, speech=True)) == "saved"
    original = case.save_original(sample)
    assert original.record_id == str(number) and original.day == 7
    assert sample.goals["P"].count == 2 and not sample.completed_transfers
    transfer["verify_saved"](case, number, seconds)
    evaluation = transfer["evaluate"](case, outcome, {"C": c, "D": "fluent", "B": "variant"})
    transfer["verify_adopted"](case, number, outcome)
    completed = progress_from_adoption(sample, case)
    if outcome == "unverified":
        assert not completed
        sample.goals["P"].count += 1
        sample.goals["P"].recent = original.day
    else:
        assert completed == {case.task.needs[0]: (number, 7)}
    snapshot = deepcopy((case, sample))
    assert case.adopt(number, evaluation) == "replay"
    assert progress_from_adoption(sample, case) == completed and (case, sample) == snapshot
    return verify_next_plan(sample, case, outcome, c)


def cross_day_first_satisfaction(strategy, reopen, result):
    # The same original need can be satisfied by a different item on the following day.
    sample, case = pending_plan_transfer(reopen, strategy)
    accept_plan_transfer(sample, case, "unverified")
    need = case.task.needs[0]
    assert not sample.completed_transfers and sample.unmet_migrations(8) == {need}
    service = pl21["day_service"](sample, 8)
    assert pl21["open_home"](service, pl21["Session"](11, "pc", "current"))[0] == 200
    next_case = transfer["Transfer112"].from_sample(sample, day=8)
    assert next_case.task.task_id != case.task.task_id and next_case.task.needs == (need, transfer["DUE_C"])
    assert next_case.baseline == case.baseline and next_case.roster == ("C", "B", "D")
    card = next_case.new_card(81)
    assert next_case.prepare(card) == "prepared" and next_case.connect(card, 0)
    assert next_case.finish(transfer["Capture"]("natural", 300, speech=True)) == "saved"
    next_case.save_original(sample)
    evaluation = transfer["evaluate"](next_case, result, {"C": "fluent", "B": "variant", "D": "fluent"})
    assert progress_from_adoption(sample, next_case) == {need: (81, 8)}
    assert sample.completed_transfers == {need: ("81", 8)} and not sample.unmet_migrations(9)
    assert next_case.settled == {transfer["DUE_C"]}
    assert sample.chunks["D"].due == 10 and sample.chunks["D"].formal == [(7, "fluent")]
    assert sample.chunks["C"].due == 15 and sample.chunks["C"].formal == [(4, "fluent"), (8, "fluent")]
    assert not sample.can_start(8, case.task)
    assert next_case.adopt(81, evaluation) == "replay"
    assert progress_from_adoption(sample, next_case) == {need: (81, 8)}
    assert sample.goals["P"].count == 4


def repeat_eligibility(strategy, reopen, outcome):
    sample, case = pending_plan_transfer(reopen, strategy)
    accept_plan_transfer(sample, case, outcome)
    expected = 73 if reopen else 71
    assert sample.completed_transfers == {case.task.needs[0]: (str(expected), 7)}
    assert sample.migration_need("P", 9) is None  # No new qualifying daily dialogue.
    # A separate eligibility check, independent of the fixed day-8 PL21 assignment.
    pl21["adopt"](sample.goals, ("daily", "P"), 8)
    assert sample.migration_need("P", 8) is None
    next_key = sample.migration_need("P", 9)
    assert next_key == ("migration", f"{strategy}-topic", "P", str(expected))
    assert next_key[-1] != case.baseline and case.cards[expected].baseline == case.baseline


def protected_input(strategy, reopen):
    sample, case = plan_transfer(reopen, strategy)
    # An unsealed attempt blocks its goal and entire roster before there is a submission.
    assert case.status() == ("active", None) and not case.jobs
    sample.empty_dialogues.add(case.task.task_id)
    sample.pending["P"] = (("migration", "P"), 7, None)
    for name in case.roster:
        sample.chunks.pop(name)
    plan = sample.draft(8)
    assert [(i.kind, i.target) for i in plan.items] == [("migration", "S")]
    assert plan.reserved == 10 and sample.goals["P"].count == 2
    assert not sample.completed_transfers and not case.settled
    assert case.item.used_units == 1 and not sample.can_start(8, case.task)


def vt009():
    outcomes = transfer["OUTCOMES"]
    reasons = (*transfer["NORMAL"], "interrupted")
    results = Counter(single_adoption(DEFAULT, *args) for args in product(
        (False, True), reasons, outcomes,
        ("fluent", "unverified", "no_opportunity", "alternative", "prompted")))
    assert results == {("S", "C"): 64, ("S",): 16, ("P",): 40}
    for args in product((False, True), outcomes[:2]):
        cross_day_first_satisfaction(DEFAULT, *args)
        repeat_eligibility(DEFAULT, *args)
    for reopen in (False, True):
        protected_input(DEFAULT, reopen)
    print("VT-005/009: 120 single-record paths, S+C 64, S 16, P 40; 2 unsealed and 2 empty paths")
    print("4 first satisfactions on day 8, 4 repeat-eligibility checks through day 9")


def verify_sources(sample, case):
    """Join saved training facts and original attempts at the closure boundary."""
    assert case.task == sample.plans[7].items[0] and not any(a.state == "connected" for a in case.item.attempts)
    records = {r.record_id: r for r in sample.records}
    assert len(records) == len(sample.records)
    prefix = [r for r in sample.records if r.day < 7]
    assert len(prefix) == 19
    assert sum(r.duration_ms for r in prefix) == 2060000
    assert all(r.task_id in {i.task_id for i in sample.plans[r.day].items} for r in prefix)
    assert case.roster == ("C", "D", "B") and len(case.jobs) <= 1
    assert len(case.item.attempts) in (1, 2) and case.item.used_units == 1
    if len(case.item.attempts) == 2:
        first = case.item.attempts[0]
        assert first.state == "empty" and first.end_reason == "interrupted"
        assert case.cards[73].predecessor == 71 and case.cards[73].scope == case.roster
    saved = set()
    adopted = {r.record_id for r in sample.records if r.day < 7}
    for attempt in case.item.attempts:
        number = attempt.connection.record_id
        card = case.cards[number]
        record_id = str(number)
        assert attempt.connection.item_id == card.task == case.task.task_id
        assert card.baseline == case.baseline and card.goal == 1 and card.topic == 12
        assert card.day == 7 and attempt.connection.user_id == 11
        assert card.roster == card.scope == case.roster and card.version == 1
        if attempt.state == "empty":
            assert record_id not in records and number not in case.jobs and number not in case.evaluations
            continue
        record = records[record_id]
        assert record.task_id == card.task and record.day == card.day
        assert record.duration_ms == attempt.actual_ms and record.target == "P" and record.kind == "migration"
        saved.add(record_id)
        if attempt.state == "adopted":
            assert case.jobs[number] == "succeeded" and number in case.evaluations
            evaluation = case.evaluations[number]
            assert evaluation.reason == attempt.end_reason and set(evaluation.observations) == set(card.scope)
            assert tuple(evaluation.observations) == case.roster
            assert not case.needs_supplement[number]
            assert {c for r, c in case.activities if r == number} == set(card.scope)
            assert all(case.activities[number, c] == result for c, result in evaluation.observations.items())
            adopted.add(record_id)
        else:
            assert attempt.state == "saved" and case.jobs[number] in ("failed", "queued", "running")
            assert number not in case.evaluations and not any(r == number for r, c in case.activities)
    assert saved == {r.record_id for r in sample.records if r.day == 7}
    assert set(case.evaluations) == {int(r) for r in adopted & saved}
    assert set(case.activities) == {(r, c) for r, e in case.evaluations.items() for c in e.observations}
    return adopted


def report_evidence(case, snapshot, transcripts):
    """Only this fixture's verified references, never a live progress object."""
    latest, conclusion = snapshot.latest
    assessment = {row.record_id: aid for row, aid in snapshot.records}
    baselines = {r.target: r.record_id for r, _ in snapshot.records if r.kind == "baseline"}
    assert set(baselines) == set("PSTF") and baselines["P"] == case.baseline
    evidence = {}
    goals = []
    for goal in "PSTF":
        base = baselines[goal]
        goals.append(dict(goalId=goal, baselineRecordId=base, baselineAssessmentId=assessment[base],
                          latestTransferRecordId=None, latestTransferAssessmentId=None,
                          latestTransferOutcome=None, conclusion="not_assessed",
                          comparisonReason="no migration", dimensions=[], evidenceKeys=[]))
    row = goals[0]
    row.update(latestTransferRecordId=latest, latestTransferAssessmentId=assessment.get(latest),
               conclusion=conclusion, comparisonReason="no adopted comparison at cutoff")
    if int(latest) in case.evaluations:
        evaluation = case.evaluations[int(latest)]
        row["latestTransferOutcome"] = evaluation.outcome
        row["comparisonReason"] = ("insufficient comparison evidence" if conclusion == "insufficient"
                                   else "verified baseline and current evidence")
        row["dimensions"] = [dict(dimension=i, conclusion="insufficient", evidenceKeys=[])
                             for i in range(1, 7)]
        if conclusion in ("improved", "not_improved"):
            assert evaluation.comparison == conclusion and row["latestTransferAssessmentId"]
            evidence["before"] = dict(recordId=row["baselineRecordId"], purpose="goal", quote="I helped with the import.")
            evidence["after"] = dict(recordId=latest, purpose="goal", quote=transcripts[latest])
            row["evidenceKeys"] = ["before", "after"]
            row["dimensions"][0].update(conclusion=conclusion, evidenceKeys=row["evidenceKeys"])
    else:
        assert not assessment.get(latest) and conclusion == "insufficient"
        if latest not in assessment:
            row["comparisonReason"] = "confirmed empty call"
    uses = []
    # Use the current call's own utterances. A missing observation has no occurrence.
    quotes = {71: {"B": "We ran into some difficulties.", "D": "I took the lead.",
                   "C": "I traced the failed requests."},
              73: {"B": "We ran into an issue.", "D": "I took the lead on recovery.",
                   "C": "I traced the rejected rows."}}
    for record, chunk, result, formal in snapshot.activities:
        key = "use-" + record + "-" + chunk
        occurrences = []
        if result != "unverified":
            evidence[key] = dict(recordId=record, purpose="chunk", chunkId=chunk,
                                 quote=quotes[int(record)][chunk])
            occurrences.append(dict(evidenceKey=key, correct=True, independence="independent", natural=True))
        uses.append(dict(recordId=record, assessmentId=assessment[record], chunkId=chunk, result=result,
                         actualUseCount=len(occurrences), independentUse=True if occurrences else None,
                         formalReview=formal, occurrences=occurrences))
    return goals, uses, evidence


def freeze_report(sample, case, transcripts):
    adopted = verify_sources(sample, case)
    activities = tuple((str(record), chunk, result, ("review", chunk, 7) in case.settled and result == "fluent")
                       for (record, chunk), result in case.activities.items())
    snapshot = report_snapshot(sample.records, case.chunks, adopted, case.comparison(), activities)
    goals, uses, evidence = report_evidence(case, snapshot, transcripts)
    rows = []
    for record, aid in snapshot.records:
        outcome = None
        if record.day == 7 and aid:
            outcome = case.evaluations[int(record.record_id)].outcome
        elif record.kind in ("baseline", "daily"):
            outcome = "achieved"
        rows.append(dict(recordId=record.record_id, taskId=record.task_id, trainingDate=record.day,
                         purpose=record.kind, goalId=record.target if record.kind in pl21["DIALOGUES"] else None,
                         actualDurationMs=record.duration_ms, assessmentId=aid, outcome=outcome))
    levels = {key: (level, interval, due) for key, level, interval, due in snapshot.chunks}
    return dict(schemaVersion=2, userId=11, topicId=12, endReason="closed",
                summaryRecordId=None, summaryAssessmentId=None, stats=snapshot.totals(), records=rows,
                byDay=snapshot.by_day, reviewActivities=snapshot.reviews, goals=goals, chunks=levels,
                masteryDistribution=dict(Counter(row[0] for row in levels.values())),
                migrationUses=uses, evidence=evidence)


def report_store():
    db = sqlite3.connect(":memory:")
    db.executescript("""
        CREATE TABLE topic(id INTEGER PRIMARY KEY, owner INTEGER, status TEXT);
        CREATE TABLE transcript(record_id TEXT PRIMARY KEY, quote TEXT);
        INSERT INTO transcript VALUES ('71','I checked the import.'),('73','I checked the failed rows.');
        CREATE TABLE report(id INTEGER PRIMARY KEY, topic INTEGER UNIQUE, owner INTEGER, version INTEGER,
                            basis TEXT, status TEXT, lease TEXT, narrative TEXT);
        INSERT INTO topic VALUES (12,11,'active');
    """)
    return db


def close_report(db, sample, case, fault=None):
    state, = db.execute("SELECT status FROM topic WHERE owner=11 AND id=12").fetchone()
    if state == "closed":
        return 200, db.execute("SELECT id FROM report WHERE topic=12 AND owner=11").fetchone()[0]
    unsealed = tuple(a.connection.record_id for a in case.item.attempts if a.state == "connected")
    if unsealed:
        return 409, unsealed
    try:
        transcripts = dict(db.execute("SELECT record_id,quote FROM transcript"))
        basis = json.dumps(freeze_report(sample, case, transcripts), sort_keys=True, ensure_ascii=False)
        with db:
            assert db.execute("UPDATE topic SET status='closed' WHERE id=12 AND owner=11 AND status='active'").rowcount == 1
            if fault == "after_close":
                raise ValueError
            db.execute("INSERT INTO report(topic,owner,version,basis,status) VALUES(12,11,2,?,'queued')", (basis,))
            if fault == "after_job":
                raise ValueError
    except (AssertionError, KeyError, ValueError):
        return 503, None
    case.active = False
    if fault == "lost_response":
        return "unknown", None
    return 200, db.execute("SELECT id FROM report WHERE owner=11 AND topic=12").fetchone()[0]


def read_fixed(db, owner, report_id):
    data = db.execute("SELECT basis,status,narrative FROM report WHERE owner=? AND id=?",
                      (owner, report_id)).fetchone()
    if data is None:
        return 404, None
    basis, status, narrative = data
    view = json.loads(basis)
    view["status"] = status
    if status == "ready":
        view["narrative"] = json.loads(narrative)
    return 200, view


def check_fixed(db, report_id, original):
    assert db.execute("SELECT count(*),basis,version FROM report").fetchone() == (1, original, 2)
    assert db.execute("SELECT status FROM topic WHERE id=12").fetchone() == ("closed",)
    assert read_fixed(db, 22, report_id) == (404, None)
    assert read_fixed(db, 11, report_id + 1) == (404, None)
    code, view = read_fixed(db, 11, report_id)
    assert code == 200
    status = view.pop("status")
    narrative = view.pop("narrative", None)
    assert (narrative is not None) == (status == "ready")
    assert view == json.loads(original)
    # The detail pages use the same saved basis and stable offsets even when live history changes.
    for name in ("byDay", "records", "reviewActivities", "chunks"):
        items = view[name]
        if name == "chunks":
            items = sorted(items.items())
        pages = []
        for offset in range(0, len(items), 2):
            saved = read_fixed(db, 11, report_id)[1][name]
            if name == "chunks":
                saved = sorted(saved.items())
            pages.extend(saved[offset:offset + 2])
        assert pages == items
    return status


def claim_report(db, lease):
    with db:
        changed = db.execute("UPDATE report SET status='running',lease=? WHERE status='queued' AND topic=12",
                             (lease,)).rowcount
    if changed:
        return db.execute("SELECT basis FROM report WHERE topic=12 AND lease=?", (lease,)).fetchone()[0]
    return None


def finish_report(db, lease, success):
    basis, = db.execute("SELECT basis FROM report WHERE topic=12").fetchone()
    goal = json.loads(basis)["goals"][0]
    narrative = json.dumps(dict(conclusion=goal["conclusion"], evidenceKeys=goal["evidenceKeys"])) if success else None
    with db:
        return db.execute("UPDATE report SET status=?,lease=NULL,narrative=? "
                          "WHERE topic=12 AND status='running' AND lease=?",
                          ("ready" if success else "failed", narrative, lease)).rowcount


def retry_report(db):
    with db:
        db.execute("UPDATE report SET status='queued' WHERE topic=12 AND status='failed'")
    return 200 if db.execute("SELECT status FROM report").fetchone()[0] == "ready" else 202


def report_fixture(strategy, reopen, seconds=300, state="saved", silent=False):
    """PL48 uses just one effective call. An empty first connection keeps its technical history."""
    sample, case = plan_transfer(False, strategy)
    capture = transfer["Capture"]
    if reopen:
        assert case.finish(capture("interrupted", 12)) == "empty"
        assert case.retry(71) == 409 and case.totals() == (1, 0, 0, 0)
        assert case.status() == ("reopen", ("C", "D", "B"))
        sample.empty_dialogues.add(case.task.task_id)
        if state == "first_empty":
            return sample, case
        card = case.new_card()
        assert case.prepare(card) == "prepared"
        assert card.predecessor == 71 and card.scope == case.roster and card.baseline == case.baseline
        if state == "prepared":
            return sample, case
        assert case.connect(card, 30)
        assert case.latest().connection.at == case.item.attempts[0].connection.at + timedelta(seconds=30)
    if state == "connected":
        return sample, case
    if state == "empty":
        assert case.finish(capture("interrupted", 12)) == "empty"
        sample.empty_dialogues.add(case.task.task_id)
        assert case.totals() == (1, 0, 0, 0)
        return sample, case
    fact = (capture("time_limit", 480, question_played=True) if silent
            else capture("interrupted", seconds, speech=True))
    assert case.finish(fact, rollback=True) == "sealing" and not case.jobs
    assert case.finish(fact) == case.finish(fact) == "saved"
    number = 73 if reopen else 71
    transfer["verify_saved"](case, number, seconds)
    # The empty predecessor already consumed the unit. The effective call replaces
    # the empty projection of the item, without deleting the first attempt.
    sample.empty_dialogues.discard(case.task.task_id)
    record = case.save_original(sample)
    assert record.record_id == str(number) and record.duration_ms == seconds * 1000
    assert sample.used(case.task) == 1 and sample.budget(7) == (10, 10, 0, 10)
    assert len(sample.records) == 20 and not sample.completed_transfers
    if state == "failed":
        case.jobs[number] = "failed"
    return sample, case


def adopt_for_report(sample, case, outcome, comparison, both=False):
    number = case.latest().connection.record_id
    if case.jobs[number] == "failed":
        assert case.retry(number) == 202
    assert case.retry(number) == 202
    case.jobs[number] = "running"
    if case.captures[number].basis() == "silent_timeout":
        observations = {name: "unverified" for name in case.roster}
    else:
        observations = {"C": "fluent" if both else "unverified", "D": "fluent", "B": "variant"}
    evaluation = transfer["Evaluation"](case.latest().end_reason, outcome, observations, comparison)
    before = deepcopy((sample, case))
    assert case.adopt(number, evaluation, rollback=True) == "rollback" and (sample, case) == before
    assert case.adopt(number, evaluation) == "adopted"
    completed = progress_from_adoption(sample, case)
    if outcome == "unverified":
        assert not completed
        sample.goals["P"].count += 1
        sample.goals["P"].recent = 7
    else:
        assert completed == {case.task.needs[0]: (number, 7)}
    assert sample.goals["P"].count == 3 and sample.goals["P"].recent == 7
    assert sample.completed_transfers.get(case.task.needs[0]) == (
        None if outcome == "unverified" else (str(number), 7))
    assert len(sample.completed_transfers) == int(outcome != "unverified")
    assert case.comparison() == (number, comparison or "insufficient")
    assert not case.needs_supplement[number]
    after = deepcopy((sample, case))
    assert case.adopt(number, evaluation) == "replay" and case.retry(number) == 200
    assert progress_from_adoption(sample, case) == completed and (sample, case) == after
    assert sample.used(case.task) == 1 and case.item.used_units == 1
    assert not case.authorize(case.new_card(75))


def check_pl48_basis(basis, sample, case, seconds, adopted, outcome=None, comparison=None, both=False):
    goal, *other_goals = basis["goals"]
    assert len(other_goals) == 3 and all(g["conclusion"] == "not_assessed" for g in other_goals)
    assert "latestCompletedTransferRecordId" not in goal and "completedTransferCount" not in goal
    assert goal["baselineRecordId"] == case.baseline and goal["comparisonReason"]
    assert basis["summaryRecordId"] is basis["summaryAssessmentId"] is None and basis["endReason"] == "closed"
    number = case.latest().connection.record_id
    latest = str(number)
    assert goal["latestTransferRecordId"] == latest
    assert goal["latestTransferAssessmentId"] == ("assessment-" + latest if adopted else None)
    assert goal["latestTransferOutcome"] == (outcome if adopted else None)
    assert goal["conclusion"] == (comparison if comparison and adopted else "insufficient")
    assert len(goal["dimensions"]) == (6 if adopted else 0)
    if comparison and adopted:
        assert goal["evidenceKeys"] == ["before", "after"]
        assert basis["evidence"]["before"]["recordId"] == case.baseline
        assert basis["evidence"]["after"]["recordId"] == latest
    else:
        assert not goal["evidenceKeys"]

    credits = (2 if both else 1) if adopted and seconds != 480 else 0
    totals = [7, 7, 2060 + seconds, 20, 8, 5, credits, 5 + credits] if seconds else [
        6, 6, 2060, 19, 8, 5, 0, 5]
    assert basis["stats"] == totals
    if not seconds or number == 73 and seconds in (300, 360) and not both:
        expected = dialogue["reopen_report_totals"]()
        assert tuple(totals) == expected[(number, seconds, credits)]
    records = {r["recordId"]: r for r in basis["records"]}
    assert len(records) == len(basis["records"]) == totals[3]
    assert len(basis["byDay"]) == totals[0]
    assert sum(r["actualDurationMs"] for r in records.values()) == sum(d[2] for d in basis["byDay"])
    assert sum(d[6] for d in basis["byDay"]) == len(basis["reviewActivities"]) == totals[-1]
    assert sum(d[2] for d in basis["byDay"]) == (2060 + seconds) * 1000
    assert {key for day in basis["byDay"] for key in day[1]} == set(records)
    assert {key for key, row in records.items() if row["trainingDate"] == 7} == ({latest} if seconds else set())
    if seconds:
        assert basis["byDay"][-1] == [7, [latest], seconds * 1000, 1, 0, 0, credits]
        assert records[latest]["taskId"] == case.task.task_id and records[latest]["purpose"] == "migration"
        assert records[latest]["goalId"] == "P" and records[latest]["actualDurationMs"] == seconds * 1000
        assert records[latest]["assessmentId"] == goal["latestTransferAssessmentId"]
        assert records[latest]["outcome"] == goal["latestTransferOutcome"]
    else:
        assert basis["byDay"][-1][0] == 6 and goal["comparisonReason"] == "confirmed empty call"
    assert basis["chunks"]["B"] == [3, 7, 13]
    assert basis["chunks"]["C"] == ([3, 7, 14] if credits == 2 else [2, 3, 7])
    assert basis["chunks"]["D"] == ([2, 3, 10] if credits else [1, 1, 7])
    expected_levels = ({"3": 3, "2": 1} if credits == 2 else
                       {"3": 2, "2": 2} if credits == 1 else {"3": 2, "2": 1, "1": 1})
    assert basis["masteryDistribution"] == expected_levels
    uses = basis["migrationUses"]
    assert [u["chunkId"] for u in uses] == (["C", "D", "B"] if adopted else [])
    assert {tuple(r) for r in basis["reviewActivities"] if r[0] in ("71", "73")} == (
        {(latest, c) for c in "CD"} if credits == 2 else {(latest, "D")} if credits else set())
    for use in uses:
        assert use["assessmentId"] == records[latest]["assessmentId"] and use["recordId"] == latest
        assert use["formalReview"] == ((latest, use["chunkId"]) in map(tuple, basis["reviewActivities"]))
        for occurrence in use["occurrences"]:
            entry = basis["evidence"][occurrence["evidenceKey"]]
            assert entry["recordId"] == latest and entry["chunkId"] == use["chunkId"]
    expected_uses = (["C", "D", "B"] if credits == 2 else ["D", "B"] if credits == 1 else [])
    assert [u["chunkId"] for u in uses if u["occurrences"]] == expected_uses
    assert not any(e["recordId"] in ("71", "73") and e["recordId"] != latest
                   for e in basis["evidence"].values())
    if not adopted:
        assert not uses and not basis["evidence"]
    assert sample.used(case.task) == case.item.used_units == 1 and sample.budget(7) == (10, 10, 0, 10)
    assert not case.active and not case.authorize(case.new_card(75))


def cutoff_case(strategy, reopen, seconds, outcome, comparison, order, moment="queued", both=False, silent=False):
    state = "failed" if moment == "failed" else "saved"
    sample, case = report_fixture(strategy, reopen, seconds, state, silent)
    number = case.latest().connection.record_id
    if order == "adopt":
        adopt_for_report(sample, case, outcome, comparison, both)
    with closing(report_store()) as db:
        for failure in ("after_close", "after_job"):
            assert close_report(db, sample, case, failure) == (503, None)
            assert db.execute("SELECT status FROM topic").fetchone() == ("active",)
            assert db.execute("SELECT count(*) FROM report").fetchone() == (0,) and case.active
        assert close_report(db, sample, case, "lost_response") == ("unknown", None)
        code, report_id = close_report(db, sample, case)
        assert code == 200 and close_report(db, sample, case) == (200, report_id)
        original, = db.execute("SELECT basis FROM report WHERE id=?", (report_id,)).fetchone()
        basis = json.loads(original)
        check_pl48_basis(basis, sample, case, seconds, order == "adopt", outcome, comparison, both)
        assert check_fixed(db, report_id, original) == "queued"
        if order == "close":
            assert not sample.completed_transfers and sample.goals["P"].count == 2
            assert not case.evaluations and not case.settled and not case.activities

        def adopt_at(status):
            if order != "close" or moment != status:
                return
            assert check_fixed(db, report_id, original) == status and number not in case.evaluations
            with db:
                db.execute("UPDATE transcript SET quote=? WHERE record_id=?", ("Late transcript", str(number)))
            assert check_fixed(db, report_id, original) == status
            adopt_for_report(sample, case, outcome, comparison, both)
            assert check_fixed(db, report_id, original) == status
            assert close_report(db, sample, case) == (200, report_id)
            assert basis["goals"][0]["latestTransferAssessmentId"] is None
            assert not basis["migrationUses"] and not basis["evidence"]

        adopt_at("queued")
        assert claim_report(db, "first") == original and claim_report(db, "other") is None
        adopt_at("running")
        assert finish_report(db, "first", False) == 1
        adopt_at("failed")
        assert retry_report(db) == retry_report(db) == 202
        assert claim_report(db, "second") == original
        assert finish_report(db, "first", True) == 0 and finish_report(db, "second", True) == 1
        adopt_at("ready")
        assert retry_report(db) == 200 and check_fixed(db, report_id, original) == "ready"
        assert not case.active and case.jobs == {number: "succeeded"} and set(case.evaluations) == {number}
        assert case.chunks["D"].due == (7 if silent else 10)
        assert case.chunks["C"].due == (14 if both else 7) and case.chunks["B"].due == 13
        assert case.totals() == (1, 1, 1, seconds) and sample.goals["P"].count == 3
        assert sample.completed_transfers.get(case.task.needs[0]) == (
            (str(number), 7) if outcome != "unverified" else None)
        assert case.retry(71) == (409 if reopen else 200)
        return basis["stats"][-1], basis["goals"][0]["conclusion"]


def empty_cutoff(strategy, state):
    call_state = "empty" if state == "double_empty" else state
    sample, case = report_fixture(strategy, state != "empty", state=call_state)
    latest = 73 if state == "double_empty" else 71
    assert case.comparison() == (latest, "insufficient")
    assert not case.jobs and not case.evaluations and not case.settled
    assert case.totals() == (1, 0, 0, 0)
    with closing(report_store()) as db:
        assert close_report(db, sample, case) == (200, 1)
        original, = db.execute("SELECT basis FROM report").fetchone()
        basis = json.loads(original)
        check_pl48_basis(basis, sample, case, 0, False)
        assert not basis["migrationUses"] and not basis["evidence"] and not sample.completed_transfers
        assert sample.goals["P"].count == 2 and not case.connect(case.new_card(), 30)
        check_empty_history(db, sample, case, latest)
        assert claim_report(db, "empty") == original and finish_report(db, "empty", True) == 1
        assert check_fixed(db, 1, original) == "ready"


def rejected_closure(strategy, reopen):
    sample, case = report_fixture(strategy, reopen, state="connected")
    number = 73 if reopen else 71
    with closing(report_store()) as db:
        assert close_report(db, sample, case) == (409, (number,))
        assert case.finish(transfer["Capture"]("interrupted", 300, speech=True), rollback=True) == "sealing"
        assert close_report(db, sample, case) == (409, (number,))
        assert not case.jobs and case.active and db.execute("SELECT count(*) FROM report").fetchone()[0] == 0
        assert case.finish(transfer["Capture"]("interrupted", 300, speech=True)) == "saved"
        sample.empty_dialogues.discard(case.task.task_id)
        record = case.save_original(sample)
        sample.records.pop()
        assert close_report(db, sample, case) == (503, None)
        sample.records.append(record)
        adopt_for_report(sample, case, "achieved", "improved")
        activity = case.activities.pop((number, "D"))
        assert close_report(db, sample, case) == (503, None)
        case.activities[number, "D"] = activity
        assert db.execute("SELECT count(*) FROM report").fetchone() == (0,) and case.active
        assert close_report(db, sample, case) == (200, 1)


def normal_report():
    """Use the actual IDs from the single default course for the report and J06 references."""
    sample = pl21["Sample"](pl21["DEFAULT"])
    session = pl21["Session"](11, "desktop", "current")
    for day in range(1, 15):
        service = pl21["day_service"](sample, day)
        assert pl21["open_home"](service, session)[0] == 200
        if day == 6:
            sample.recover_p()
        if day == 14:
            before_summary = deepcopy(sample)
        sample.execute(day)
    summary, = (r for r in sample.records if r.kind == "summary")
    assert summary.target == "P" and summary.day == 14
    ordinary, = (r for r in sample.records if r.kind == "migration" and r.target == "P")
    assert ordinary.day == 7 and sample.credits == [(ordinary.record_id, "D", 7)]
    assert sample.completed_transfers == before_summary.completed_transfers
    assert sample.completed_transfers[before_summary.plans[7].items[0].needs[0]] == (ordinary.record_id, 7)
    assert sample.goals["P"].count == 5 and sample.goals["P"].transfer == 14
    assert (len(sample.plans), sum(len(p.items) for p in sample.plans.values())) == (14, 29)
    assert sum(sample.budget(d)[0] for d in sample.plans) == 182
    assert sum(sample.budget(d)[1] for d in sample.plans) == 174
    with redirect_stdout(StringIO()):
        occurrences = read_fixture("occurrence")["j06"](ordinary.record_id, summary.record_id)
    assert occurrences["use"] == [5, 2, 5, 0]
    assert [row["recordId"] for row in occurrences["migrationUses"]] == [ordinary.record_id, summary.record_id]
    assert [len(row["occurrences"]) for row in occurrences["migrationUses"]] == [1, 4]
    assert all(e["ref"]["recordId"] in (ordinary.record_id, summary.record_id)
               for e in occurrences["evidence"].values())

    def fixed(current, adopted, normal):
        activities = [(ordinary.record_id, "C", "alternative", False),
                      (ordinary.record_id, "D", "fluent", True),
                      (ordinary.record_id, "B", "variant", False)]
        if normal:
            activities.append((summary.record_id, "B", "fluent", False))
        latest = (summary.record_id, "improved" if normal else "insufficient")
        basis = report_snapshot(current.records, current.chunks, adopted, latest, activities)
        assert basis.totals() == (14, 14, 4540, 31, 8, 9, 1, 10)
        assert basis.by_day[-1] == (14, (summary.record_id,), 300000, 1, 0, 0, 0)
        assert basis.by_day[6] == (7, (ordinary.record_id,), 300000, 1, 0, 0, 1)
        assert basis.records[-1][1] == ("assessment-" + summary.record_id if normal else None)
        assert (ordinary.record_id, "D") in basis.reviews
        assert (ordinary.record_id, "C") not in basis.reviews
        assert all(r != summary.record_id for r, _ in basis.reviews)
        uses = [row for row in occurrences["migrationUses"] if row["recordId"] in adopted]
        keys = {entry["evidenceKey"] for row in uses for entry in row["occurrences"]}
        assert len(keys) == (5 if normal else 1)
        assert {occurrences["evidence"][k]["ref"]["recordId"] for k in keys} == (
            {ordinary.record_id, summary.record_id} if normal else {ordinary.record_id})
        return basis, tuple(sorted(keys))

    pending = deepcopy(before_summary)
    assert pending.save(14, pending.plans[14].items[0]) == summary
    adopted = {r.record_id for r in before_summary.records}
    early_close = fixed(pending, adopted, False)
    normal = fixed(sample, adopted | {summary.record_id}, True)
    assert early_close[0].latest == (summary.record_id, "insufficient")
    assert normal[0].latest == (summary.record_id, "improved")
    assert early_close[0].reviews == normal[0].reviews
    assert {c: level for c, level, _, _ in early_close[0].chunks} == dict(A=3, B=3, C=3, D=3)
    assert {c: level for c, level, _, _ in normal[0].chunks} == dict(A=3, B=4, C=3, D=3)
    assert pending.goals["P"].count == 4 and sample.goals["P"].count == 5
    assert pending.completed_transfers == sample.completed_transfers
    assert pending.chunks["B"].due == sample.chunks["B"].due == 27
    # Apply the late result on the original day. It may update history but cannot replace the basis.
    before = deepcopy(early_close)
    pl21["adopt"](pending.goals, ("summary", "P"), summary.day)
    assert not pending.chunks["B"].transfer(summary.day, "fluent", correct=4, independent=True,
                                          natural_use=True, scenario_id=14, scene="recovery")
    assert pending.goals == sample.goals and pending.chunks == sample.chunks
    assert pending.chunks["B"].level == 4 and pending.goals["P"].count == 5
    assert early_close == before and early_close[0].records[-1][1] is None
    assert len(early_close[1]) == 1 and len(normal[1]) == 5
    before = deepcopy(normal)
    sample.goals.clear()  # After normal closure the next plan is personal.
    service = pl21["day_service"](sample, 15)
    assert pl21["open_home"](service, session)[0] == 200
    personal, = sample.plans[15].items
    assert personal.needs == (("review", "C", 15),)
    sample.complete_recall(15, personal, "personal-c")
    assert sample.chunks["C"].due == 29 and normal == before
    assert {c: due for c, _, _, due in normal[0].chunks} == dict(A=27, B=27, C=15, D=17)
    print("VT-010 / J06-07: default PL21, 14 days, 31 records, 4540 s, 10 reviews, 5 B references")


def summary_and_progress():
    # T09: conclusions are selected independently for each fixed goal.
    start = transfer["START"]
    attempts = [Transfer(140, 12, 1, 14, "adopted", 300000, "improved", start + timedelta(days=7)),
                Transfer(120, 12, 4, 12, "adopted", 300000, "not_improved", start + timedelta(days=5)),
                Transfer(100, 12, 3, 10, "adopted", 300000, None, start + timedelta(days=3))]
    assert [goal_result(attempts, 12, g)[1] for g in range(1, 5)] == [
        "improved", "not_assessed", "insufficient", "not_improved"]
    # PL46: a later empty migration changes the selected report record, not the completed key.
    sample, case = report_fixture(pl21["DEFAULT"], False)
    adopt_for_report(sample, case, "achieved", "improved")
    anchor = deepcopy(sample.completed_transfers)
    pl21["adopt"](sample.goals, ("daily", "P"), 8)
    assert sample.migration_need("P", 8) is None
    assert sample.migration_need("P", 9)[-1] == "71"
    later = Transfer(91, 12, 1, 9, "empty", None, None, start + timedelta(days=2))
    first = Transfer(71, 12, 1, 7, "adopted", 300000, "improved", start)
    assert goal_result([first, later], 12, 1) == (91, "insufficient")
    assert sample.completed_transfers == anchor == {case.task.needs[0]: ("71", 7)}
    assert sample.goals["P"].count == 4
    # TR34: only the first successful ending transaction fixes the report.
    for outcome, close_first in product(transfer["OUTCOMES"], (False, True)):
        status, fixed, adopted = "active", None, False
        for action in (("close", "adopt") if close_first else ("adopt", "close")):
            if status != "active":
                continue
            if action == "adopt":
                adopted = True
                if outcome != "unverified":
                    status, fixed = "completed", ("summary", "assessment-140")
                else:
                    assert status == "active" and fixed is None
            elif action == "close":
                status, fixed = "closed", ("stage", "assessment-140" if adopted else None)
        assert status == ("closed" if close_first or outcome == "unverified" else "completed")
        assert fixed[1] == (None if close_first else "assessment-140")
    print("VT-010 / T09, PL46, TR34: four conclusions, later empty, original anchor, summary cutoff")


def selection_scope():
    start = transfer["START"]
    first = Transfer(71, 12, 1, 7, "empty", None, None, start)
    last = Transfer(73, 12, 1, 7, "saved", 300000, None, start + timedelta(seconds=30))
    other = Transfer(91, 12, 1, 8, "adopted", 300000, "improved", start + timedelta(days=1), owner=22)
    attempts = [first, last, other, replace(other, record_id=92, owner=11, topic=19),
                replace(other, record_id=93, owner=11, goal=2),
                replace(other, record_id=94, owner=11, state="prepared", duration_ms=None, comparison=None, connected_at=None)]
    for order in permutations(attempts):
        assert goal_result(order, 12, 1) == (73, "insufficient")
    # PL46: the earlier completed migration has a different key from the later empty one.
    first = replace(first, state="adopted", duration_ms=300000, comparison="improved")
    earlier = replace(first, record_id=73)
    later = replace(last, record_id=71, state="empty", duration_ms=None)
    assert goal_result([earlier, later], 12, 1) == (71, "insufficient")
    assert goal_result([earlier, replace(later, connected_at=start)], 12, 1) == (73, "improved")
    assert goal_result([first, replace(last, record_id=60, day=9, connected_at=start + timedelta(days=2))], 12, 1) == (60, "insufficient")
    assert goal_result([first, replace(last, day=9, connected_at=start + timedelta(days=2), state="adopted", comparison="improved")], 12, 1) == (73, "improved")
    assert goal_result([first, replace(last, comparison="improved")], 12, 1) == (73, "insufficient")
    assert goal_result([first, replace(last, day=9, connected_at=start + timedelta(days=2), state="empty", duration_ms=None)], 12, 1) == (73, "insufficient")
    assert goal_result([first, replace(last, day=9, connected_at=start + timedelta(days=2), state="adopted", comparison="not_improved")], 12, 1) == (
        73, "not_improved")


def vt011():
    results = Counter()
    outcomes = (("achieved", "improved"), ("unachieved", "not_improved"), ("unverified", None))
    strategy = DEFAULT
    for reopen, seconds, (outcome, comparison), order in product(
            (False, True), (300, 360), outcomes, ("close", "adopt")):
        result = cutoff_case(strategy, reopen, seconds, outcome, comparison, order)
        results[result] += 1
    assert results == {(5, "insufficient"): 12, (6, "improved"): 4,
                       (6, "not_improved"): 4, (6, "insufficient"): 4}
    for state in ("empty", "first_empty", "prepared", "double_empty"):
        empty_cutoff(strategy, state)
    for reopen in (False, True):
        rejected_closure(strategy, reopen)
        assert cutoff_case(strategy, reopen, 300, "achieved", None, "adopt") == (6, "insufficient")
        assert cutoff_case(strategy, reopen, 300, "unachieved", "improved", "adopt") == (6, "improved")
        for order in ("close", "adopt"):
            assert cutoff_case(strategy, reopen, 300, "achieved", "improved", order, both=True)[0] == (
                7 if order == "adopt" else 5)
            for outcome in ("unachieved", "unverified"):
                assert cutoff_case(strategy, reopen, 480, outcome, None, order, silent=True) == (5, "insufficient")
    for reopen, seconds, moment in product(
            (False, True), (300, 360), ("queued", "running", "failed", "ready")):
        assert cutoff_case(strategy, reopen, seconds, "achieved", "improved", "close", moment) == (
            5, "insufficient")
    selection_scope()
    print("VT-011 / PL48: 24 cutoffs, 4 empty or prepared, 16 late adoptions across four report states")
    print("VT-011: 4 two-credit and 8 silent-timeout controls, 720 selection permutations, invalid source rollback")


class MigrationRecovery:
    """VT-012: locate the sole saved call through P09, then join its P06 reads."""

    def __init__(self, db, sample, case, failure):
        self.db = db
        self.case = case
        self.today = pl21["day_service"](sample, 8)
        self.other = pl21["day_service"](pl21["Sample"](sample.strategy, goals={}, owner=22), 8, owner=22)
        self.wakes = 0
        self.reads = {"history": 0, "detail": 0}
        self.db.executescript("""
            CREATE TABLE attempt(record_id INTEGER PRIMARY KEY, owner, task, topic, goal, day,
                                 version, reason, duration, state, assessment_id);
            CREATE TABLE job(record_id INTEGER PRIMARY KEY, state, stage, lease);
            CREATE TABLE assessment(record_id INTEGER PRIMARY KEY, id UNIQUE, outcome);
            CREATE TABLE activity(record_id, chunk, result, formal, PRIMARY KEY(record_id,chunk));
            INSERT INTO topic VALUES (24,22,'active');
            INSERT INTO attempt VALUES (90,22,'other',24,2,7,1,'interrupted',10000,'saved',NULL);
            INSERT INTO job VALUES (90,'failed','evaluate',NULL);
        """)
        self.saved = {int(r.record_id): r for r in sample.records if r.day == case.plan_day}
        self.media = {}
        with db:
            for a in case.item.attempts:
                number = a.connection.record_id
                card = case.cards[number]
                assert a.state in ("empty", "saved")
                db.execute("INSERT INTO attempt VALUES (?,?,?,?,?,?,?,?,?,?,?)",
                           (number, a.connection.user_id, a.connection.item_id, card.topic, card.goal,
                            card.day, card.version, a.end_reason, a.actual_ms or None, a.state, None))
                if a.state == "empty":
                    continue
                self.media[number, number + 100] = answer["AUDIO"]
                assert case.jobs[number] == "failed"
                db.execute("INSERT INTO job VALUES (?,'failed',?,NULL)", (number, failure))

    def store_effects(self, case, number, aid):
        evaluation = case.evaluations[number]
        self.db.execute("INSERT INTO assessment VALUES (?,?,?)", (number, aid, evaluation.outcome))
        for chunk, result in evaluation.observations.items():
            formal = ("review", chunk, 7) in case.settled and result == "fluent"
            self.db.execute("INSERT INTO activity VALUES (?,?,?,?)", (number, chunk, result, formal))

    def record(self, number):
        card = self.case.cards[number]
        record = self.saved.get(number)
        job = self.db.execute("SELECT state,stage FROM job WHERE record_id=?", (number,)).fetchone()
        assessment = self.db.execute("SELECT id,outcome FROM assessment WHERE record_id=?", (number,)).fetchone()
        if record is None:
            assert not job and not assessment
            capture = self.case.captures[number]
            return dict(recordId=number, taskId=card.task, trainingDate=card.day, state="empty",
                        planDate=card.day, method="transfer", methodVersion=card.version,
                        dialoguePhase=None, endReason=capture.reason, emptyMessage=capture.empty_message(),
                        actualDurationMs=None, job=None, assessment=None, turns=[])
        if not job or (job[0] == "succeeded") != bool(assessment):
            return None
        result = None
        if assessment:
            result = dict(assessmentId=assessment[0], outcome=assessment[1],
                          observations=self.case.evaluations[number].observations.copy())
        status = dict(state=job[0], stage=job[1], attemptCount=1 + self.wakes)
        if job[0] == "failed":
            status["failureCode"] = "fixture_failure"
        return dict(recordId=int(record.record_id), taskId=record.task_id, trainingDate=record.day,
                    planDate=self.case.plan_day, method="transfer", methodVersion=card.version,
                    state="saved", dialoguePhase=None, endReason="interrupted", emptyMessage=None,
                    actualDurationMs=record.duration_ms, job=status, assessment=result,
                    turns=[dict(turnId=number + 100, audioAvailable=True)])

    def effects(self, number):
        task, state, aid = self.db.execute(
            "SELECT task,state,assessment_id FROM attempt WHERE record_id=?", (number,)).fetchone()
        rows = self.db.execute("SELECT chunk,result,formal FROM activity WHERE record_id=? ORDER BY rowid", (number,))
        return dict(recordId=number, taskId=task, adopted=state == "adopted", assessmentId=aid,
                    needsSupplement=self.case.needs_supplement.get(number, False),
                    chunkEffects=[dict(chunkId=c, result=r, formalReview=bool(f)) for c, r, f in rows])

    def page(self, owner, scope, topic, dates, after, between):
        if scope == "topic" and not self.db.execute(
                "SELECT 1 FROM topic WHERE id=? AND owner=?", (topic, owner)).fetchone():
            return 404, None
        for read in range(2):
            self.reads["history"] += 1
            rows = self.db.execute("""
                SELECT record_id,task,topic,goal,day,version,reason,duration,state,assessment_id
                FROM attempt WHERE owner=? AND state IN ('saved','adopted')
                AND (?='all' OR (?='topic' AND topic=?) OR (?='personal' AND topic IS NULL))
                AND day BETWEEN ? AND ? AND (day,record_id)<(?,?)
                ORDER BY day DESC,record_id DESC LIMIT 2
            """, (owner, scope, scope, topic, scope, *dates, *after)).fetchall()
            if read == 0 and between:
                between()
            if not rows:
                return 200, ([], None)
            number, task, topic_id, goal, day, version, reason, duration, state, aid = rows[0]
            if owner != 11:
                # The foreign account is a control for filtering, with only a history stub.
                return 200, ([dict(recordId=number, topicId=topic_id)], None)
            record = self.record(number)
            if record is None:
                return 503, None
            card = self.case.cards[number]
            if (task, topic_id, goal, day, version, reason, duration) != (
                    record["taskId"], card.topic, card.goal, record["trainingDate"], card.version,
                    record["endReason"], record["actualDurationMs"]):
                return 503, None
            result = record["assessment"] or {}
            if (state == "adopted") != bool(result) or aid != result.get("assessmentId"):
                continue
            row = dict(recordId=number, taskId=task, topicId=topic_id, trainingDate=day, goalId=goal,
                       method="transfer", purpose="migration", actualDurationMs=duration, state=state,
                       job=record["job"], assessmentId=aid, outcome=result.get("outcome"))
            return 200, ([row], (day, number) if len(rows) > 1 else None)
        return 503, None

    def request(self, session, action, number=None, *, turn=None, part=None, scope="all", topic=12,
                dates=(7, 7), after=(9, 0), between=None, origin="https://coach.test", token=None,
                request_key=None, readable=True):
        if not session.readable:
            return 503, None
        if not session.active:
            return 401, None
        if action == "retry" and (origin != "https://coach.test" or token != session.csrf):
            return 403, None
        owner = session.owner
        if action == "today":
            return self.today.get(session) if owner == 11 else (200, ())
        if action == "plan_history":
            service = self.today if owner == 11 else self.other
            code, plan = service.read_plan(session, pl21["fixture_date"](number))
            if code == 200 and owner == self.today.sample.owner and number == self.case.plan_day and self.case.jobs:
                # The shared projection groups pending analysis. Here the job gives its current status.
                number, = self.case.jobs
                state = self.case.jobs[number]
                if state == "failed":
                    display = "analysis_failed"
                elif state == "succeeded" and self.case.evaluations[number].outcome == "unverified":
                    display = "exhausted"
                else:
                    display = plan.tasks[0].display_state
                plan = replace(plan, tasks=(replace(plan.tasks[0], display_state=display),))
            return code, plan
        if action == "history":
            return self.page(owner, scope, topic, dates, after, between)
        if action == "recent":
            # ProgressView.recentRecords uses the same projection for the selected day and scope.
            code, page = self.page(owner, scope, topic, dates, after, None)
            return code, None if page is None else page[0]
        if action == "submission":
            number = next((n for n, c in self.case.cards.items() if c.key == number), None)
        if action == "task":
            if not self.db.execute("SELECT 1 FROM attempt WHERE owner=? AND task=?", (owner, number)).fetchone():
                return 404, None
            task = self.case.task
            records = [r[0] for r in self.db.execute(
                "SELECT record_id FROM attempt WHERE owner=? AND task=? ORDER BY record_id",
                (owner, number))]
            pending = next((n for n, status in self.case.jobs.items() if status != "succeeded"), None)
            return 200, dict(taskId=task.task_id, planDate=self.case.plan_day, recordIds=records,
                             resumeRecordId=pending,
                             allocatedUnits=task.units, usedUnits=self.case.item.used_units,
                             canStart=self.case.status()[0] in ("pending", "reopen"))
        if not self.db.execute("SELECT 1 FROM attempt WHERE owner=? AND record_id=?", (owner, number)).fetchone():
            return 404, None
        if number not in self.case.cards:
            return 404, None
        if action in ("audio", "head"):
            media = self.media.get((number, turn))
            if media is None:
                return 404, None
            if not readable:
                return 503, None
            if action == "head":
                return 200, b""
            return (206, media[part]) if part else (200, media)
        if action == "effects":
            return 200, self.effects(number)
        record = self.record(number)
        if not record:
            return 503, None
        if action in ("record", "submission"):
            return 200, record
        assert action == "retry" and request_key and request_key != self.case.cards[number].key
        status, state, changed = answer["retry"](self.db, number)
        assert self.case.retry(number) == status and self.case.jobs.get(number) == state
        self.wakes += changed
        if status == 202:
            return status, self.record(number)["job"]
        return status, record if status == 200 else None

    def detail(self, session, number, between=None):
        for read in range(2):
            self.reads["detail"] += 1
            code, record = self.request(session, "record", number)
            if code != 200:
                return code, None
            if read == 0 and between:
                between()
            status, effects = self.request(session, "effects", number)
            if status != 200:
                return status, None
            result = record["assessment"] or {}
            if (record["recordId"], record["taskId"], bool(result), result.get("assessmentId")) == (
                    effects["recordId"], effects["taskId"], effects["adopted"], effects["assessmentId"]):
                if not result and effects["chunkEffects"]:
                    break
                return 200, (record, effects)
        return 503, None

    def adopt(self, number, result, lease, rollback=False):
        # The worker uses the durable owner and original task, even after the browser exits.
        db = self.db
        if not db.execute("SELECT 1 FROM job WHERE record_id=? AND state='running' AND lease=?",
                          (number, lease)).fetchone():
            return False
        sample, case = deepcopy((self.today.sample, self.case))
        assert case.adopt(number, result) == "adopted"
        apply_pending_migration(sample, case)
        aid = f"assessment-{number}"
        with db:
            self.store_effects(case, number, aid)
            assert db.execute("""UPDATE attempt SET state='adopted',assessment_id=?
                               WHERE record_id=? AND state='saved' AND assessment_id IS NULL""",
                              (aid, number)).rowcount == 1
            if rollback:
                db.rollback()
                return False
            assert db.execute("""UPDATE job SET state='succeeded',stage='adopt',lease=NULL
                               WHERE record_id=? AND state='running' AND lease=?""",
                              (number, lease)).rowcount == 1
        self.today.sample, self.case = sample, case
        return True


def check_recovery_permissions(recovery, pc, number, turn):
    request = recovery.request
    other = pl21["Session"](22, "other", "other-token")
    phone = pl21["Session"](11, "phone", "old", active=False)
    expired = replace(phone, identity="expired")
    unavailable = replace(pc, readable=False)
    task = recovery.case.task.task_id
    original = recovery.case.cards[number].key
    before = list(recovery.db.iterdump())
    for session, code in [(phone, 401), (expired, 401), (other, 404), (unavailable, 503)]:
        for endpoint, resource in (("task", task), ("record", number), ("effects", number),
                                   ("submission", original), ("audio", number), ("head", number),
                                   ("retry", number)):
            assert request(session, endpoint, resource, turn=turn, token=session.csrf,
                           request_key="retry-denied") == (code, None)
        assert request(session, "audio", number, turn=turn, part=slice(0, 4)) == (code, None)
        assert request(session, "history", scope="topic") == (code, None)
        if number == 73:
            assert request(session, "record", 71) == (code, None)
            assert request(session, "retry", 71, token=session.csrf, request_key="denied") == (code, None)
        if session != other:
            assert request(session, "history") == request(session, "today") == (code, None)
            assert request(session, "plan_history", 7) == (code, None)
    assert request(other, "history") == (200, ([dict(recordId=90, topicId=24)], None))
    assert request(other, "today") == (200, ())
    assert request(other, "plan_history", 7)[1].state == "unpublished"
    assert request(pc, "history", scope="topic", topic=24) == (404, None)
    assert request(pc, "record", 90) == (404, None)
    for options in (dict(token=phone.csrf), dict(token=None), dict(token=pc.csrf, origin="https://other.test")):
        assert request(pc, "retry", number, request_key="forbidden", **options) == (403, None)
    assert before == list(recovery.db.iterdump()) and recovery.wakes == 0
    # Deliver an old page after the account switch. The UI applies only the current session's data.
    current = request(other, "history")
    for requested, response in [(pc, request(pc, "history")), (pc, recovery.detail(pc, number))]:
        if requested == other:
            current = response
    assert current == request(other, "history")


def migration_recovery(strategy, reopen, outcome, stage, published, closed, crossing):
    sample, case = pending_plan_transfer(reopen, strategy)
    number = 73 if reopen else 71
    seconds = 300 if reopen else 360
    assert case.latest().connection.record_id == number and set(case.jobs) == {number}
    pc = pl21["Session"](11, "desktop", "current")
    with closing(report_store()) as db:
        recovery = MigrationRecovery(db, sample, case, stage)
        request = recovery.request
        if published:
            assert pl21["open_home"](recovery.today, pc)[0] == 200
            assert [(i.kind, i.target) for i in sample.plans[8].items] == [("migration", "S")]
        if closed:
            assert close_report(db, sample, case) == (200, 1)
            basis, = db.execute("SELECT basis FROM report").fetchone()
            check_pl48_basis(json.loads(basis), sample, case, seconds, False)
        plan = deepcopy(sample.plans)
        today = request(pc, "today")[1]
        records = deepcopy(sample.records)
        totals = (1, 1, 1, seconds)
        assert case.totals() == totals
        status, old = request(pc, "plan_history", 7)
        assert status == 200 and old.plan_id == plan[7].plan_id and old.budget == (10, 10, 0, 10)
        item, = old.tasks
        assert item.task_id == case.task.task_id and item.display_state == "analysis_failed"
        assert (item.allocated_units, item.used_units, item.reserved_minutes, item.used_minutes) == (1, 1, 10, 10)
        assert not {"can_start", "record_ids", "roster", "question_id"} & vars(item).keys()
        assert request(pc, "plan_history", 8)[1].state == ("published" if published else "unpublished")
        assert recovery.today.writes == int(published)
        assert request(pc, "history", scope="personal") == (200, ([], None))
        assert request(pc, "history", dates=(8, 8)) == (200, ([], None))
        for scope in ("all", "topic"):
            status, (rows, cursor) = request(pc, "history", scope=scope)
            assert status == 200 and len(rows) == 1
            assert request(pc, "recent", scope=scope) == (200, rows)
            row = rows[0]
            assert (row["recordId"], row["taskId"], row["trainingDate"], row["topicId"]) == (
                number, case.task.task_id, 7, 12)
            assert row["state"] == "saved" and row["job"]["stage"] == stage
            assert row["job"]["state"] == "failed" and row["job"]["failureCode"]
            assert row["assessmentId"] is None and row["actualDurationMs"] == case.latest().actual_ms
            assert not {"requestKey", "audioPath", "roster", "questionId"} & row.keys()
            assert cursor is None and row["actualDurationMs"] == seconds * 1000
            assert request(pc, "history", scope=scope, after=(7, number)) == (200, ([], None))

        task = request(pc, "task", item.task_id)[1]
        assert task["recordIds"] == ([71, 73] if reopen else [71]) and not task["canStart"]
        assert task["usedUnits"] == task["allocatedUnits"] == 1 and task["planDate"] == 7
        assert task["resumeRecordId"] == number
        record, effects = recovery.detail(pc, row["recordId"])[1]
        assert record["state"] == "saved" and "questionId" not in record
        assert record["emptyMessage"] is None and record["dialoguePhase"] is None and record["endReason"] == "interrupted"
        assert record["method"] == "transfer" and record["actualDurationMs"] == seconds * 1000
        assert record["assessment"] is None and not effects["adopted"] and not effects["chunkEffects"]
        assert (record["planDate"], record["trainingDate"], record["methodVersion"]) == (7, 7, 1)
        assert record["job"] == row["job"] and record["taskId"] == row["taskId"]
        turn = record["turns"][0]["turnId"]
        assert record["turns"][0]["audioAvailable"]
        assert request(pc, "audio", number, turn=turn, readable=False) == (503, None)
        assert recovery.detail(pc, number) == (200, (record, effects))
        assert request(pc, "audio", number, turn=turn) == (200, answer["AUDIO"])
        assert request(pc, "head", number, turn=turn) == (200, b"")
        assert request(pc, "audio", number, turn=turn, part=slice(0, 4)) == (206, b"RIFF")
        assert request(pc, "audio", number, turn=171 if reopen else 173) == (404, None)
        if reopen:
            first_view = recovery.detail(pc, 71)
            empty, empty_effects = first_view[1]
            assert empty["state"] == "empty" and empty["endReason"] == "interrupted"
            assert empty["actualDurationMs"] is empty["job"] is empty["assessment"] is None
            assert not empty["turns"] and not empty_effects["adopted"] and not empty_effects["chunkEffects"]
            assert request(pc, "retry", 71, token=pc.csrf, request_key="empty") == (409, None)
            assert request(pc, "audio", 71, turn=171) == (404, None)
            assert request(pc, "audio", 71, turn=turn) == (404, None)
        check_recovery_permissions(recovery, pc, number, turn)

        def retry(session, key):
            return request(session, "retry", number, token=session.csrf, request_key=key)

        # Drop the first response. The next action is a read of the original record.
        assert retry(pc, "request-1")[0] == 202
        assert request(pc, "record", number)[1]["job"]["state"] == "queued"
        assert request(pc, "plan_history", 7)[1].tasks[0].display_state == "awaiting_analysis"
        assert retry(pc, "request-1")[1]["state"] == "queued"
        assert retry(pc, "request-2")[1]["state"] == "queued" and recovery.wakes == 1
        with db:
            assert db.execute("""UPDATE job SET state='running',lease='current'
                              WHERE record_id=? AND state='queued'""", (number,)).rowcount == 1
        case.jobs[number] = "running"
        assert retry(pc, "request-3")[1]["state"] == "running" and recovery.wakes == 1
        assert request(pc, "history", scope="topic")[1][0][0]["job"]["state"] == "running"
        observations = {c: transfer["MISSING"][c] for c in case.roster}
        result = transfer["Evaluation"]("interrupted", outcome, observations,
                                        None if outcome == "unverified" else "improved")
        assert not recovery.adopt(number, result, "stale")
        assert not recovery.adopt(number, result, "current", rollback=True)
        assert recovery.detail(pc, number)[1][1] == effects
        assert request(pc, "record", number)[1]["assessment"] is None
        assert db.execute("SELECT count(*) FROM assessment WHERE record_id=?", (number,)).fetchone() == (0,)
        assert db.execute("SELECT count(*) FROM activity WHERE record_id=?", (number,)).fetchone() == (0,)
        pc = replace(pc, active=False)
        assert request(pc, "record", number) == (401, None)
        assert retry(pc, "revoked") == (401, None)

        def commit():
            assert recovery.adopt(number, result, "current")

        if crossing == "offline":
            commit()  # No browser session is present during adoption.
        pc = pl21["Session"](11, "after-restart", "new-token")
        reads = recovery.reads.copy()
        if crossing == "history":
            status, (updated, next_cursor) = request(pc, "history", scope="topic", between=commit)
            assert status == 200 and next_cursor == cursor and updated[0]["state"] == "adopted"
        elif crossing == "detail":
            status, (updated, _) = recovery.detail(pc, number, between=commit)
            assert status == 200 and updated["assessment"]["assessmentId"] == f"assessment-{number}"
        if crossing != "offline":
            assert recovery.reads[crossing] == reads[crossing] + 2
        assert not recovery.adopt(number, result, "current")
        assert db.execute("SELECT count(*) FROM assessment WHERE record_id=?", (number,)).fetchone() == (1,)
        adopted, effects = recovery.detail(pc, number)[1]
        assert adopted["state"] == "saved" and adopted["job"]["state"] == "succeeded"
        assert adopted["assessment"]["assessmentId"] == effects["assessmentId"] == f"assessment-{number}"
        assert adopted["assessment"]["outcome"] == outcome and effects["adopted"]
        assert {v["chunkId"] for v in effects["chunkEffects"]} == set(observations)
        assert retry(pc, "request-4") == (200, adopted) and recovery.wakes == 1
        assert request(pc, "submission", case.cards[number].key) == (200, adopted)
        status, (rows, cursor) = request(pc, "history", scope="topic")
        latest, = rows
        assert status == 200 and cursor is None and latest["recordId"] == number
        assert request(pc, "recent", scope="topic") == (200, rows)
        assert latest["state"] == "adopted" and latest["job"] == adopted["job"]
        assert latest["assessmentId"] == effects["assessmentId"] and latest["outcome"] == outcome
        if reopen:
            assert recovery.detail(pc, 71) == first_view
            assert request(pc, "retry", 71, token=pc.csrf, request_key="still-empty") == (409, None)
            assert recovery.wakes == 1
        case, sample = recovery.case, recovery.today.sample
        assert case.adopt(number, result) == "replay" and case.totals() == totals
        assert sample.records == records and sample.plans == plan and sample.used(case.task) == 1
        assert not case.authorize(case.new_card(75))
        assert request(pc, "task", case.task.task_id) == (200, dict(task, resumeRecordId=None))
        assert set(case.jobs) == set(case.evaluations) == {number} and not effects["needsSupplement"]
        assert tuple(v["chunkId"] for v in effects["chunkEffects"]) == case.roster
        assert [v["chunkId"] for v in effects["chunkEffects"] if v["formalReview"]] == ["D"]
        assert [sample.chunks[key].due for key in "CDB"] == [7, 10, 13]
        assert sample.chunks["D"].formal == [(7, "fluent")]
        assert sample.chunks["C"].formal == [(4, "fluent")]
        assert db.execute("SELECT record_id,chunk FROM activity WHERE formal").fetchall() == [(number, "D")]
        assert db.execute("SELECT count(*) FROM activity").fetchone() == (3,)
        assert sample.goals["P"].count == 3 and sample.goals["P"].recent == 7
        assert not sample.pending and not sample.pending_scopes and case.comparison()[0] == number
        anchor = str(number) if outcome != "unverified" else None
        assert sample.completed_transfers == ({case.task.needs[0]: (anchor, 7)} if anchor else {})
        assert sample.budget(7) == old.budget
        updated = request(pc, "plan_history", 7)[1]
        expected = "done" if anchor else "exhausted"
        assert updated == replace(old, tasks=(replace(item, display_state=expected),))
        now = request(pc, "today")[1]
        assert (now.state, now.plan_id, now.task_ids, now.budget) == (
            today.state, today.plan_id, today.task_ids, today.budget)
        assert now.pending == 0 and (8 in sample.plans) == published
        assert recovery.today.writes == int(published)
        if closed:
            assert check_fixed(db, 1, basis) == "queued" and not case.active
        else:
            assert close_report(db, sample, case) == (200, 1)
            basis, = db.execute("SELECT basis FROM report").fetchone()
            check_pl48_basis(json.loads(basis), sample, case, seconds, True, outcome, result.comparison)
        return number, anchor


def check_empty_history(db, sample, case, latest):
    # A report may cite an empty call even when both P09 record projections are empty.
    pc = pl21["Session"](11, "desktop", "current")
    case.day = 8
    recovery = MigrationRecovery(db, sample, case, "adopt")
    request = recovery.request
    before = list(db.iterdump())
    status, plan = request(pc, "plan_history", 7)
    assert status == 200 and plan.budget == (10, 10, 0, 10)
    item, = plan.tasks
    assert item.task_id == case.task.task_id and item.used_units == 1
    status, task = request(pc, "task", item.task_id)
    assert status == 200 and task["usedUnits"] == task["allocatedUnits"] == 1
    assert not task["canStart"] and task["resumeRecordId"] is None
    assert task["recordIds"] == ([71, 73] if latest == 73 else [71])
    for scope in ("all", "topic"):
        assert request(pc, "history", scope=scope) == (200, ([], None))
        assert request(pc, "recent", scope=scope) == (200, [])
    for number in task["recordIds"]:
        status, record = request(pc, "record", number)
        assert status == 200 and record["state"] == "empty" and record["endReason"] == "interrupted"
        assert record["trainingDate"] == 7 and record["dialoguePhase"] is None and not record["turns"]
        assert record["actualDurationMs"] is record["job"] is record["assessment"] is None
        assert record["emptyMessage"] == case.captures[number].empty_message()
        assert record["emptyMessage"] in transfer["EMPTY_MESSAGES"].values()
        assert not {"captureElapsedMs", "dialogueBasis", "manifest"} & record.keys()
        assert request(pc, "submission", case.cards[number].key) == (200, record)
        assert request(pc, "audio", number, turn=number + 100) == (404, None)
        assert request(pc, "retry", number, token=pc.csrf, request_key="empty") == (409, None)
        for session, denied in ((replace(pc, active=False), 401), (replace(pc, owner=22), 404)):
            assert request(session, "record", number) == (denied, None)
            assert request(session, "task", item.task_id) == (denied, None)
            assert request(session, "retry", number, token=session.csrf, request_key="denied") == (denied, None)
    assert not recovery.wakes and not recovery.today.writes and before == list(db.iterdump())


def recovery_exceptions(strategy):
    sample, case = report_fixture(strategy, True, state="empty")
    case.day = 8
    pc = pl21["Session"](11, "desktop", "current")
    with closing(report_store()) as db:
        recovery = MigrationRecovery(db, sample, case, "adopt")
        request = recovery.request
        assert request(pc, "history") == (200, ([], None))
        assert request(pc, "plan_history", 7)[1].tasks[0].display_state == "exhausted"
        assert request(pc, "task", case.task.task_id)[1]["recordIds"] == [71, 73]
        for number in (71, 73):
            assert request(pc, "record", number)[1]["job"] is None
            assert request(pc, "retry", number, token=pc.csrf, request_key="empty") == (409, None)
        assert recovery.wakes == 0 and not case.authorize(case.new_card(75))
    sample, case = pending_plan_transfer(True, strategy)
    for sql in ("DELETE FROM job WHERE record_id=73", "UPDATE attempt SET task='other' WHERE record_id=73",
                "UPDATE attempt SET assessment_id='assessment-71' WHERE record_id=73"):
        with closing(report_store()) as db:
            recovery = MigrationRecovery(db, sample, case, "evaluate")
            with db:
                db.execute(sql)
            assert recovery.request(pc, "history") == (503, None)
            if "task" not in sql:
                assert recovery.detail(pc, 73) == (503, None)
            if "assessment_id" in sql:
                assert recovery.reads == {"history": 2, "detail": 2}


def check_reopen_commit(strategy, commit):
    """PL51: an unresolved 73 is still the original item's single reopening."""
    sample, case = report_fixture(strategy, True, state="prepared")
    card = case.prepared["key-73"]
    call = dialogue["PendingConnect"](previous_units=1, session_valid=False)
    call.original = dialogue["Connected"](card.record, card.topic, transfer["START"] + timedelta(seconds=30))
    call.identity = (sample.owner, card.record, card.task, call.original.training_date,
                     card.topic, "transfer", card.version)
    guard = pl21["day_service"](sample, 7)
    pc = pl21["Session"](sample.owner, "desktop", "current")
    for session, denied in ((replace(pc, active=False), 401), (replace(pc, owner=22), 404),
                            (replace(pc, readable=False), 503)):
        assert guard.check_session(session) == denied
    assert guard.check_session(pc) == 200 and case.authorize(card)
    assert call.begin()
    case.pending_connect = True
    call.first_end = dialogue["live_end"](call.original, 12000, "interrupted")
    for _ in range(2):
        assert call.visible.state == "prepared" and call.check() == "retry" and call.registered
        assert not case.authorize(card) and not case.authorize(case.new_card(75))
    call.finish_transaction(commit)
    assert call.check() == ("takeover" if commit else "release")
    case.pending_connect = False
    if commit:
        assert case.connect(card, 30)
        assert call.continue_or_seal(12000, original_connection=False) == "empty"
        assert case.finish(transfer["Capture"]("interrupted", 12)) == "empty"
        assert case.status() == ("exhausted", None) and not case.authorize(case.new_card(75))
    else:
        assert call.visible.state == "prepared" and case.status() == ("reopen", case.roster)
        assert case.authorize(card) and case.latest().connection.record_id == 71
    assert not call.registered and not call.media_open and not call.connected_messages
    assert call.visible.units == sample.used(case.task) == 1 and case.totals() == (1, 0, 0, 0)
    assert not case.jobs and not case.activities and not case.evaluations and not case.settled


def vt012():
    cases = Counter()
    strategy = DEFAULT
    recovery_exceptions(strategy)
    for commit in (False, True):
        check_reopen_commit(strategy, commit)
    for reopen, stage, published, closed, crossing in product(
            (False, True), ("transcribe", "evaluate", "adopt"),
            (False, True), (False, True), ("history", "detail")):
        cases[migration_recovery(strategy, reopen, "achieved", stage, published, closed, crossing)] += 1
    for reopen, outcome, closed in product((False, True), ("unachieved", "unverified"), (False, True)):
        cases[migration_recovery(strategy, reopen, outcome, "evaluate", False, closed, "offline")] += 1
    assert cases == {(71, "71"): 26, (73, "73"): 26, (71, None): 2, (73, None): 2}
    print("VT-012 P09/P06: 48 recovery cases and 8 offline controls;", cases)
    print("VT-012 PL51: 2 reopening commit/rollback checks; 1 double-empty history")


def verify_joint_empty_paths():
    """U29 / TR67 / PL48, PL65 and PL66 from the same default PL21 prefix."""
    capture = transfer["Capture"]
    pc = pl21["Session"](11, "desktop", "current")
    revoked = pl21["Session"](11, "phone", "old", active=False)
    # The first connection has the same fixed end in both cases. Only the verified evidence changes.
    for uncertain in (False, True):
        first = capture("interrupted", 300, uncertain_speaker=uncertain)
        for second, close in product((None, False, True), (False, True)):
            sample, case = plan_transfer(False, DEFAULT)
            assert case.finish(replace(first, readable=False)) == "sealing"
            assert case.finish(first, rollback=True) == "sealing"
            with closing(report_store()) as db:
                assert close_report(db, sample, case) == (409, (71,))
                assert case.finish(first) == case.finish(first) == "empty"
                sample.empty_dialogues.add(case.task.task_id)
                if second is not None:
                    card = case.new_card()
                    assert card.predecessor == 71 and card.baseline == case.baseline
                    assert case.prepare(card) == "prepared" and case.connect(card, 330)
                    assert close_report(db, sample, case) == (409, (73,))
                    assert case.finish(capture("interrupted", 12, uncertain_speaker=second)) == "empty"
                    assert not case.authorize(case.new_card(75))
                latest = 71 if second is None else 73
                assert case.totals() == (1, 0, 0, 0) and not case.jobs and not case.settled
                if close:
                    assert close_report(db, sample, case) == (200, 1)
                    basis, = db.execute("SELECT basis FROM report").fetchone()
                    check_pl48_basis(json.loads(basis), sample, case, 0, False)
                check_empty_history(db, sample, case, latest)
                if not close:
                    service = pl21["day_service"](sample, 8)
                    assert pl21["open_home"](service, pc)[0] == 200
                    item, = sample.plans[8].items
                    assert item.task_id != case.task.task_id and item.needs == case.task.needs
                    assert item.target == "P" and sample.plans[8].observations == case.roster

        for timing in ("before_read", "before_publish", "after_publish", "close_first", "adopt_first"):
            sample, case = pending_plan_transfer(True, DEFAULT, uncertain)
            with closing(report_store()) as db:
                recovery = MigrationRecovery(db, sample, case, "evaluate")
                request = recovery.request
                assert request(revoked, "task", case.task.task_id) == (401, None)
                assert request(pc, "task", case.task.task_id)[1]["recordIds"] == [71, 73]
                assert request(pc, "record", 71)[1]["emptyMessage"] == first.empty_message()
                assert [row["recordId"] for row in request(pc, "history")[1][0]] == [73]
                assert request(pc, "record", 73)[1]["emptyMessage"] is None
                assert request(pc, "retry", 71, token=pc.csrf, request_key="empty") == (409, None)
                for key in ("first-try", "replayed"):
                    assert request(pc, "retry", 73, token=pc.csrf, request_key=key)[0] == 202
                assert recovery.wakes == 1
                with db:
                    db.execute("UPDATE job SET state='running',lease='current' WHERE record_id=73")
                case.jobs[73] = "running"
                result = transfer["Evaluation"]("interrupted", "achieved",
                                                {c: transfer["MISSING"][c] for c in case.roster}, "improved")
                assert not recovery.adopt(73, result, "current", rollback=True)
                assert not request(pc, "record", 73)[1]["assessment"]

                def adopt():
                    assert recovery.adopt(73, result, "current")
                    assert not recovery.adopt(73, result, "current")

                if timing in ("close_first", "adopt_first"):
                    if timing == "adopt_first":
                        adopt()
                    assert close_report(db, recovery.today.sample, recovery.case) == (200, 1)
                    frozen, = db.execute("SELECT basis FROM report").fetchone()
                    if timing == "close_first":
                        adopt()
                    assert db.execute("SELECT basis FROM report").fetchone() == (frozen,)
                    basis = json.loads(frozen)
                    assert basis["stats"][:4] == [7, 7, 2360, 20]
                    assert basis["stats"][-1] == (5 if timing == "close_first" else 6)
                    assert basis["goals"][0]["latestTransferRecordId"] == "73"
                else:
                    service = recovery.today
                    assert service.get(pc)[1].state == "unpublished"
                    assert service.begin_post(pc, "https://coach.test", pc.csrf, {}) is None
                    if timing == "before_read":
                        adopt()
                    proposal = service.read_input(pc)
                    if timing == "before_publish":
                        adopt()
                    assert service.publish(proposal, session=pc)[0] == 200
                    if timing == "after_publish":
                        adopt()
                    assert service.writes == 1 and service.sample.plans[8] == proposal.plan
                    assert service.bases[8] == proposal.basis
                    assert [item.target for item in proposal.plan.items] == (
                        ["S", "C"] if timing == "before_read" else ["S"])
                final = recovery.today.sample
                assert final.completed_transfers == {case.task.needs[0]: ("73", 7)}
                assert final.budget(7) == (10, 10, 0, 10)
                assert [final.chunks[c].due for c in "CDB"] == [7, 10, 13]
                assert db.execute("SELECT record_id,chunk FROM activity WHERE formal").fetchall() == [(73, "D")]
                assert request(pc, "retry", 73, token=pc.csrf, request_key="again")[0] == 200
                assert recovery.wakes == 1
    print("OPEN-070/071: 12 empty histories and 10 same-prefix recovery, publication and closure runs")


if __name__ == "__main__":
    vt003()
    vt009()
    two_credits()
    print("Same-call C+D control: 2 transfer credits, 7 formal reviews, one additional call and 300 s")
    normal_report()
    summary_and_progress()
    vt011()
    joint_closure()
    print("PL21/PL48 + PL62 + PL07/PL51: default plan x 2 connection outcomes x 2 adoption orders = 4 cases")
    print("7 days, 7 calls, 2360 s, 20 records; one transfer credit, 5 or 6 formal reviews at closure")
    verify_joint_empty_paths()
    vt012()

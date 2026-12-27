"""VT-005/009: 1.13 original calls, reopening and adoption on controlled facts.

The remaining 1.11 report and recovery fixtures import HistoricalCase and start.
No media, database or provider is accessed by the capture checks.
"""
from contextlib import redirect_stdout
from copy import deepcopy
from collections import Counter
from dataclasses import dataclass, field, replace
from datetime import datetime, timedelta, timezone
from io import StringIO
from itertools import product
from pathlib import Path
from runpy import run_path

HERE = Path(__file__).resolve().parent
with redirect_stdout(StringIO()):
    dialogue = run_path(str(HERE / "stage6-dialogue-simulation.py"))
    planning = run_path(str(HERE / "open050-planning-simulation.py"))
pl21 = dialogue["pl21"]
contracts = dialogue["contracts"]
FIRST, SECOND = 71, 73
NORMAL = ("natural", "user_end", "time_limit")
OUTCOMES = ("achieved", "unachieved", "unverified")
START = datetime(2026, 12, 21, 2, tzinfo=timezone.utc)
TOPIC, GOAL = 12, 1
MISSING = {"B": "variant", "C": "unverified", "D": "fluent"}
DUE_C, DUE_D = ("review", "C", 7), ("review", "D", 7)
# Obtain the in-scope dates, prior activity, frozen allocation and issued need keys
# from the same six actual training days used in the PL48 regression.
prefix, original_item = dialogue["pl48_prefix"](pl21["DEFAULT"])
ORIGINAL = prefix.plans[7].observations
assert ORIGINAL == ("C", "D", "B")
assert set(original_item.needs[1:]) == {DUE_C, DUE_D}


@dataclass(frozen=True)
class Card:
    record: int
    scope: tuple
    task: str
    baseline: str
    topic: int = TOPIC
    goal: int = GOAL
    version: int = 1
    day: int = 7
    roster: tuple = ORIGINAL
    key: str = "key-71"
    scene: str = "import"
    predecessor: int = None


@dataclass(frozen=True)
class Evaluation:
    reason: str
    outcome: str
    observations: dict
    comparison: str = None
    no_opportunity: tuple = ()
    use_counts: dict = field(default_factory=dict)


@dataclass
class HistoricalCase:
    """Compatibility model for 1.11 report and recovery fixtures only."""
    task: pl21["Item"] = original_item
    roster: tuple = ORIGINAL
    baseline: str = original_item.needs[0][-1]
    plan_day: int = 7
    day: int = 7
    active: bool = True
    eligible: bool = True
    item: object = field(default_factory=planning["DayItem"])
    chunks: dict = field(default_factory=lambda: deepcopy(prefix.chunks))
    cards: dict = field(default_factory=dict)
    jobs: dict = field(default_factory=dict)
    evaluations: dict = field(default_factory=dict)
    activities: dict = field(default_factory=dict)
    settled: set = field(default_factory=set)
    needs_supplement: dict = field(default_factory=dict)

    @classmethod
    def from_sample(cls, sample, day=7):
        plan = sample.plans[day]
        task, = (i for i in plan.items if i.kind == "migration" and i.target == "P")
        baseline, = (r for r in sample.records if r.kind == "baseline" and r.target == "P")
        assert plan.strategy == sample.strategy and (task.kind, task.target) == ("migration", "P")
        assert task.needs[0] == sample.migration_need("P", day)
        assert task.task_id != baseline.task_id and baseline.task_id == sample.plans[1].items[0].task_id
        if day == 7:
            assert task.needs[0][-1] == baseline.record_id
            assert set(task.needs[1:]) == {DUE_C, DUE_D}
        return cls(task=task, roster=plan.observations, baseline=baseline.record_id,
                   plan_day=day, day=day, chunks=deepcopy(sample.chunks))

    def card(self, record, scope, key="key-71", scene="import"):
        # A prepared card is tied to the latest actual connection at preparation.
        last = self.latest()
        previous = last.connection.record_id if last else None
        return Card(record, scope, self.task.task_id, self.baseline, day=self.plan_day,
                    roster=self.roster, key=key, scene=scene, predecessor=previous)

    def supplement(self, scope=("C",)):
        return self.card(SECOND, scope, key="key-73", scene="new-scene")

    def latest(self):
        # Only actual connections, never a prepared but unconnected card.
        return max(self.item.attempts, default=None,
                   key=lambda a: (a.connection.at, a.connection.record_id))

    def missing(self):
        known = {chunk for (_, chunk), result in self.activities.items() if result != "unverified"}
        known.update(need[1] for need in self.settled)
        pending = tuple(c for c in self.roster if c not in known)
        goal_pending = not any(e.outcome != "unverified" for e in self.evaluations.values())
        return goal_pending, pending

    def status(self):
        if self.day != self.plan_day or not self.active or not self.eligible:
            return "ineligible", None
        last = self.latest()
        if last is None:
            return "pending", self.roster
        if last.state == "connected":
            return "active", None
        if last.state == "saved":
            state = self.jobs[last.connection.record_id]
            return ("analysis_failed" if state == "failed" else "awaiting_analysis"), None
        goal_pending, pending = self.missing()
        if last.end_reason in NORMAL:
            return ("exhausted" if goal_pending else "done"), None
        assert last.end_reason == "interrupted"
        if goal_pending or pending:
            return "supplement", pending
        return "done", None

    def authorize(self, card):
        state, scope = self.status()
        if state not in ("pending", "supplement", "reopen") or card.scope != scope:
            return False
        expected = self.card(card.record, scope, key=card.key, scene=card.scene)
        if card != expected or card.record in self.cards:
            return False
        return all(card.key != c.key and card.scene != c.scene for c in self.cards.values())

    def connect(self, card, second, capacity=True, rollback=False):
        if not capacity or not self.authorize(card):
            return False
        start = START + timedelta(days=self.plan_day - 7)
        at = start + timedelta(seconds=second)
        fact = planning["Connection"](11, card.record, card.task, card.topic, card.version, at)
        item = planning["connect"](self.item, fact, fact, at, start.date(), fail=rollback)
        if rollback:
            assert item == self.item
            return False
        assert len(item.attempts) == len(self.item.attempts) + 1 and item.used_units == 1
        self.item = item
        self.cards[card.record] = card
        return True

    def seal(self, reason, seconds, valid=True, rollback=False, source="live_clock"):
        attempt = self.latest()
        when = attempt.connection.at + timedelta(seconds=seconds)
        sealed = planning["seal"](attempt, seconds * 1000, when, source, reason,
                                  when, valid, fail=rollback)
        if rollback:
            assert sealed == attempt and self.status() == ("active", None)
            return
        assert sealed.state == ("saved" if valid else "empty")
        self.item = replace(self.item, attempts=(*self.item.attempts[:-1], sealed))
        if valid:
            self.jobs[attempt.connection.record_id] = "queued"

    def retry(self, record):
        state = self.jobs.get(record)
        if state is None:
            return 409
        if state == "succeeded":
            return 200
        if state == "failed":
            self.jobs[record] = "queued"
        return 202

    def adopt(self, record, evaluation, rollback=False):
        if record in self.evaluations:
            return "replay" if self.evaluations[record] == evaluation else "rejected"
        attempt = self.latest()
        if attempt.connection.record_id != record or self.jobs.get(record) not in ("queued", "running"):
            return "rejected"
        card = self.cards[record]
        if (attempt.end_reason != evaluation.reason or evaluation.outcome not in OUTCOMES
                or set(evaluation.observations) != set(card.scope)):
            return "rejected"
        # Stage observations and original-need credits together. A rollback exposes no partial effect.
        staged = deepcopy(self)
        for chunk, result in evaluation.observations.items():
            staged.activities[record, chunk] = result
            state = staged.chunks[chunk]
            need = ("review", chunk, state.due)
            due = (need in self.task.needs and need not in staged.settled
                   and state.due is not None and state.due <= card.day)
            independent = result in ("variant", "fluent")
            actual = "fluent" if result == "variant" else result
            count = evaluation.use_counts.get(chunk, int(independent))
            if state.transfer(card.day, actual, due=due, correct=count, independent=independent,
                              natural_use=independent, scenario_id=record, scene=card.scene):
                staged.settled.add(need)
        if rollback:
            return "rollback"
        staged.jobs[record] = "succeeded"
        staged.evaluations[record] = evaluation
        staged.needs_supplement[record] = staged.supplement_flag(evaluation)
        staged.item = replace(staged.item, attempts=(*staged.item.attempts[:-1],
                                                      replace(attempt, state="adopted")))
        self.item, self.jobs, self.evaluations = staged.item, staged.jobs, staged.evaluations
        self.activities, self.chunks, self.settled = staged.activities, staged.chunks, staged.settled
        self.needs_supplement = staged.needs_supplement
        return "adopted"

    def supplement_flag(self, evaluation):
        goal_pending, missing = self.missing()
        return evaluation.reason == "interrupted" and bool(goal_pending or missing)

    def save_original(self, sample):
        attempt, = (a for a in self.item.attempts if a.state in ("saved", "adopted"))
        card = self.cards[attempt.connection.record_id]
        assert attempt.connection.item_id == card.task == self.task.task_id
        assert card.baseline == self.baseline and attempt.state in ("saved", "adopted")
        original = sample.save(card.day, self.task)
        record = replace(original, record_id=str(card.record), duration_ms=attempt.actual_ms)
        sample.records[-1] = record
        return record

    def totals(self):
        days, count, duration = planning["report_stats"](self.item.attempts, TOPIC)
        return self.item.used_units, days, count, duration // 1000

    def comparison(self):
        rows = []
        for a in self.item.attempts:
            record = a.connection.record_id
            evaluation = self.evaluations.get(record)
            rows.append(contracts["Transfer"](record, TOPIC, GOAL, self.cards[record].day, a.state,
                                              a.actual_ms or None, evaluation.comparison if evaluation else None,
                                              a.connection.at))
        return contracts["goal_result"](rows, TOPIC, GOAL)


def start(reason="interrupted", seconds=360, roster=ORIGINAL, valid=True, rollback=False, sample=None):
    case = HistoricalCase.from_sample(sample) if sample is not None else HistoricalCase(roster=roster)
    assert case.connect(case.card(FIRST, case.roster), 0)
    assert case.status() == ("active", None)
    if rollback:
        case.seal(reason, seconds, valid, rollback=True)
        assert not case.jobs and not case.activities and case.item.used_units == 1
    case.seal(reason, seconds, valid)
    return case


def evaluate(case, outcome="achieved", observations=None, comparison="improved"):
    last = case.latest()
    record = last.connection.record_id
    scope = case.cards[record].scope
    if observations is None:
        observations = {chunk: MISSING[chunk] for chunk in scope}
    if outcome == "unverified":
        comparison = None
    no_opportunity = tuple(k for k, v in observations.items() if v == "no_opportunity")
    results = {k: "unverified" if k in no_opportunity else v for k, v in observations.items()}
    e = Evaluation(last.end_reason, outcome, results, comparison, no_opportunity)
    assert case.adopt(record, e) == "adopted"
    before = deepcopy(case)
    assert case.adopt(record, e) == "replay" and case == before
    return e


def check_d(case):
    assert case.chunks["D"].formal == [(7, "fluent")]
    assert (case.chunks["D"].level, case.chunks["D"].interval, case.chunks["D"].due) == (2, 3, 10)
    assert case.chunks["B"].due == 13 and DUE_D in case.settled


EMPTY_MESSAGES = {
    "no_speech": "本场没有学习者发言，未计入训练时长",
    "insufficient_speech_evidence": "未能确认有效发言，本场未计入训练时长",
}


@dataclass(frozen=True)
class Capture:
    """Verified whole-call facts. A transcript and technical duration do not establish a speaker."""
    reason: str
    seconds: int
    speech: bool = False
    question_played: bool = False
    mic_continuous: bool = True
    muted: bool = False
    source: str = "live_clock"
    verified: bool = True
    transcript: bool = False
    uncertain_speaker: bool = False
    readable: bool = True
    integrity_ok: bool = True

    def basis(self):
        if not self.verified or not self.readable or not self.integrity_ok:
            return None
        if self.speech:
            return "speech"
        if self.uncertain_speaker or self.muted or not self.mic_continuous:
            return "insufficient_speech_evidence"
        if (self.reason == "time_limit" and self.source == "live_clock" and self.seconds == 480
                and self.question_played):
            return "silent_timeout"
        return "no_speech"

    def empty_message(self):
        return EMPTY_MESSAGES.get(self.basis())


@dataclass
class Transfer112(HistoricalCase):
    """One original item, at most one saved call, one unit across both connections."""
    captures: dict = field(default_factory=dict)
    prepared: dict = field(default_factory=dict)
    pending_connect: bool = False

    def status(self):
        if self.day != self.plan_day or not self.active or not self.eligible:
            return "ineligible", None
        last = self.latest()
        if self.pending_connect:
            return "checking", None
        if last is None:
            return "pending", self.roster
        if last.state == "empty":
            if (last.end_reason == "interrupted" and len(self.item.attempts) == 1
                    and self.item.used_units == 1):
                return "reopen", self.roster
            return "exhausted", None
        if last.state == "adopted":
            outcome = self.evaluations[last.connection.record_id].outcome
            return ("exhausted" if outcome == "unverified" else "done"), None
        return super().status()

    def new_card(self, record=SECOND):
        return self.card(record, self.roster, key=f"key-{record}", scene=f"scene-{record}")

    def prepare(self, card):
        if card.key in self.prepared:
            return "replay" if self.prepared[card.key] == card else "rejected"
        if not self.authorize(card):
            return "rejected"
        self.prepared[card.key] = card
        return "prepared"

    def connect(self, card, second, capacity=True, rollback=False):
        if self.prepared.get(card.key) != card:
            return False
        return super().connect(card, second, capacity, rollback)

    def finish(self, capture, rollback=False):
        attempt = self.latest()
        number = attempt.connection.record_id
        if attempt.state != "connected":
            assert self.captures[number] == capture
            return attempt.state
        basis = capture.basis()
        if basis is None:
            return "sealing"
        self.seal(capture.reason, capture.seconds, valid=basis not in EMPTY_MESSAGES,
                  rollback=rollback, source=capture.source)
        if rollback:
            return "sealing"
        self.captures[number] = capture
        assert self.item.used_units == 1 and len(self.jobs) <= 1
        return self.latest().state

    def supplement_flag(self, evaluation):
        return False

    def adopt(self, record, evaluation, rollback=False):
        if record not in self.jobs or tuple(evaluation.observations) != self.roster:
            return "rejected"
        capture = self.captures[record]
        if capture.basis() == "silent_timeout":
            if (evaluation.outcome == "achieved" or evaluation.comparison is not None
                    or any(v != "unverified" for v in evaluation.observations.values())
                    or any(evaluation.use_counts.values())):
                return "rejected"
        return super().adopt(record, evaluation, rollback)


def connect_initial(case):
    card = case.new_card(FIRST)
    assert case.prepare(card) == "prepared"
    assert case.connect(card, 0)
    assert case.status() == ("active", None) and case.item.used_units == 1
    return case


def one_call(capture, sample=None, roster=ORIGINAL):
    case = Transfer112.from_sample(sample) if sample is not None else Transfer112(roster=roster)
    connect_initial(case)
    result = case.finish(capture)
    assert result == ("empty" if capture.basis() in EMPTY_MESSAGES else "saved")
    return case


def reopen_call(case, capture):
    assert case.status() == ("reopen", case.roster)
    card = case.new_card()
    assert card.predecessor == FIRST and card.roster == card.scope == case.roster
    assert case.prepare(card) == "prepared" and case.connect(card, 30)
    assert case.latest().connection.at == START + timedelta(seconds=30)
    assert case.finish(capture) in ("saved", "empty")
    assert case.item.used_units == 1 and not case.authorize(case.new_card(75))
    return case


def verify_saved(case, number, seconds):
    assert case.totals() == (1, 1, 1, seconds)
    assert set(case.jobs) == {number} and case.jobs[number] == "queued"
    assert not case.settled and not case.activities and not case.evaluations
    assert case.status() == ("awaiting_analysis", None)
    assert case.prepare(case.new_card(75)) == "rejected"
    assert not case.connect(case.new_card(75), 600)


def verify_adopted(case, number, outcome):
    status = "exhausted" if outcome == "unverified" else "done"
    assert case.status() == (status, None)
    assert case.needs_supplement == {number: False}
    assert not case.authorize(case.new_card(75)) and case.retry(number) == 200
    assert case.prepare(case.new_card(75)) == "rejected"
    assert set(case.evaluations) == {number} and set(case.jobs) == {number}
    assert tuple(c for r, c in case.activities if r == number) == case.roster


def test_capture():
    # T03 has earlier speech. The separate silent sample has none at all.
    examples = (
        ("opening cutoff", Capture("interrupted", 12), "no_speech", "reopen"),
        ("question then cutoff", Capture("interrupted", 40, question_played=True), "no_speech", "reopen"),
        ("question then user end", Capture("user_end", 40, question_played=True), "no_speech", "exhausted"),
        ("natural without speech", Capture("natural", 35), "no_speech", "exhausted"),
        ("clarification", Capture("interrupted", 30, speech=True, transcript=True), "speech", "awaiting_analysis"),
        ("partial answer", Capture("interrupted", 40, speech=True, question_played=True), "speech", "awaiting_analysis"),
        ("voice without transcript", Capture("user_end", 25, speech=True), "speech", "awaiting_analysis"),
        ("earlier voice in T03", Capture("time_limit", 480, speech=True, question_played=True),
         "speech", "awaiting_analysis"),
        ("silent timeout", Capture("time_limit", 480, question_played=True), "silent_timeout", "awaiting_analysis"),
        ("opening only", Capture("time_limit", 480), "no_speech", "exhausted"),
        ("truncated question", Capture("time_limit", 480, question_played=False), "no_speech", "exhausted"),
        ("muted", Capture("time_limit", 480, question_played=True, muted=True),
         "insufficient_speech_evidence", "exhausted"),
        ("mic gap", Capture("time_limit", 480, question_played=True, mic_continuous=False),
         "insufficient_speech_evidence", "exhausted"),
        ("recovered media", Capture("interrupted", 480, question_played=True, source="recovered_media"),
         "no_speech", "reopen"),
        ("voice despite a partial gap", Capture("interrupted", 12, speech=True, uncertain_speaker=True),
         "speech", "awaiting_analysis"),
        ("mixed echo", Capture("interrupted", 12, uncertain_speaker=True),
         "insufficient_speech_evidence", "reopen"),
        ("uncertain at cutoff", Capture("time_limit", 480, question_played=True, uncertain_speaker=True),
         "insufficient_speech_evidence", "exhausted"),
        ("uncertain at user end", Capture("user_end", 40, uncertain_speaker=True),
         "insufficient_speech_evidence", "exhausted"),
        ("uncertain at natural end", Capture("natural", 35, uncertain_speaker=True),
         "insufficient_speech_evidence", "exhausted"),
    )
    counts = Counter()
    for label, capture, basis, expected in examples:
        assert capture.basis() == basis, label
        case = connect_initial(Transfer112())
        for failure in (dict(verified=False), dict(readable=False), dict(integrity_ok=False)):
            unverified = replace(capture, **failure)
            assert unverified.basis() is None and unverified.empty_message() is None
            assert case.finish(unverified) == "sealing"
            assert case.status() == ("active", None) and case.totals() == (1, 0, 0, 0)
            assert not case.jobs and not case.authorize(case.new_card())
        assert case.finish(capture, rollback=True) == "sealing"
        assert case.status() == ("active", None) and not case.jobs
        result = case.finish(capture)
        after_commit = deepcopy(case)
        assert case.finish(capture) == result and case == after_commit
        assert case.latest().end_reason == capture.reason and case.status()[0] == expected, label
        if basis in EMPTY_MESSAGES:
            assert capture.empty_message() == EMPTY_MESSAGES[basis]
            assert case.totals() == (1, 0, 0, 0) and case.retry(FIRST) == 409
            assert not case.jobs and not case.evaluations and not case.settled
            assert case.authorize(case.new_card()) == (expected == "reopen")
        else:
            assert capture.empty_message() is None
            verify_saved(case, FIRST, capture.seconds)
        counts[basis] += 1
    assert counts == {"speech": 5, "silent_timeout": 1, "no_speech": 7, "insufficient_speech_evidence": 6}
    print("TR66/67: 19 verified inputs, 57 incomplete controls, rollback and replay; outcomes", counts)


def test_silent_evaluation():
    capture = Capture("time_limit", 480, question_played=True)
    for outcome in ("unachieved", "unverified"):
        case = one_call(capture)
        case.jobs[FIRST] = "failed"
        assert case.status() == ("analysis_failed", None) and case.retry(FIRST) == 202
        case.jobs[FIRST] = "running"
        rows = {c: "unverified" for c in case.roster}
        assessment = Evaluation("time_limit", outcome, rows)
        for invalid in (replace(assessment, outcome="achieved"),
                        replace(assessment, observations={"C": "unverified", "D": "fluent", "B": "unverified"}),
                        replace(assessment, observations={"C": "unverified", "D": "unverified"}),
                        replace(assessment, use_counts={"C": 1}),
                        replace(assessment, comparison="improved")):
            before = deepcopy(case)
            assert case.adopt(FIRST, invalid) == "rejected" and case == before
        assert case.adopt(FIRST, assessment) == "adopted"
        verify_adopted(case, FIRST, outcome)
        assert not case.settled and case.chunks == prefix.chunks
        assert case.totals() == (1, 1, 1, 480)
        assert case.adopt(FIRST, assessment) == "replay"
    print("TR69: silent timeout, unachieved or unverified, no credit, 10 contradictory assessments rejected")


def test_endings():
    # The T04 fixture is independent of PL21. Its two due entries are the complete roster.
    reasons = (*NORMAL, "interrupted")
    counts = {"done": 0, "exhausted": 0}
    for reason, outcome, c in product(reasons, OUTCOMES,
                                      ("unverified", "no_opportunity", "alternative", "prompted", "fluent")):
        duration = 480 if reason == "time_limit" else 360
        case = one_call(Capture(reason, duration, speech=True), roster=("C", "D"))
        verify_saved(case, FIRST, duration)
        evaluation = evaluate(case, outcome, {"C": c, "D": "fluent"})
        assert (c == "no_opportunity") == ("C" in evaluation.no_opportunity)
        assert case.latest().end_reason == reason and evaluation.reason == reason
        assert case.chunks["D"].formal == [(7, "fluent")] and case.chunks["D"].due == 10
        expected = {DUE_D, DUE_C} if c == "fluent" else {DUE_D}
        assert case.settled == expected and case.chunks["C"].due == (14 if c == "fluent" else 7)
        verify_adopted(case, FIRST, outcome)
        counts[case.status()[0]] += 1
    assert counts == {"done": 40, "exhausted": 20}
    print("TR04/PL19: 4 endings x 3 goals x 5 C results; 40 done, 20 exhausted, no second call")


def test_reopen():
    case = one_call(Capture("interrupted", 12))
    first = case.cards[FIRST]
    assert case.prepare(first) == "replay" and not case.connect(first, 30)
    assert case.status() == ("reopen", ORIGINAL) and case.totals() == (1, 0, 0, 0)
    assert case.retry(FIRST) == 409
    card = case.new_card()
    assert card.predecessor == FIRST and card.task == first.task and card.baseline == first.baseline
    assert card.key != first.key and card.scene != first.scene
    assert card.scope == card.roster == ("C", "D", "B")
    mismatches = (
        replace(card, task="other-task"), replace(card, goal=2), replace(card, topic=13),
        replace(card, baseline="other-baseline"), replace(card, version=2), replace(card, day=8),
        replace(card, predecessor=None), replace(card, predecessor=70),
        replace(card, roster=("B", "C", "D")), replace(card, scope=("B", "C", "D")),
        replace(card, scope=("C",)), replace(card, scope=("C", "B")),
        replace(card, scope=("C", "D", "E")), replace(card, scope=("C", "C", "B")),
        replace(card, key=first.key), replace(card, scene=first.scene),
    )
    before = deepcopy(case)
    for invalid in mismatches:
        assert case.prepare(invalid) == "rejected" and not case.connect(invalid, 30)
        assert case == before
    assert case.prepare(card) == "prepared" and case.prepare(card) == "replay"
    alternate = case.new_card(74)
    assert case.prepare(alternate) == "prepared" and case.latest().connection.record_id == FIRST
    assert not case.connect(card, 30, capacity=False)
    assert not case.connect(card, 30, rollback=True)
    assert case.status() == ("reopen", ORIGINAL) and case.totals() == (1, 0, 0, 0)
    for change in (dict(active=False), dict(day=8), dict(eligible=False), dict(pending_connect=True)):
        blocked = replace(case, **change)
        assert not blocked.connect(card, 30) and not blocked.authorize(alternate)
        assert blocked.item == case.item and not blocked.jobs
    assert case.connect(card, 30) and case.status() == ("active", None)
    assert not case.connect(alternate, 31) and not case.connect(card, 32)
    assert case.latest().connection.at == START + timedelta(seconds=30)
    assert case.finish(Capture("interrupted", 12)) == "empty"
    assert case.status() == ("exhausted", None) and case.totals() == (1, 0, 0, 0)
    assert not case.jobs and not case.evaluations and not case.settled
    assert case.retry(SECOND) == 409 and case.prepare(case.new_card(75)) == "rejected"
    assert not case.connect(alternate, 50)
    print("TR25/68: 16 invalid reopen cards; pre-connection rollback, stale cards, two empties, no third call")


def test_original_and_reopened():
    strategy = pl21["DEFAULT"]
    for reopened, outcome in product((False, True), OUTCOMES):
        sample, task = dialogue["pl48_prefix"](strategy)
        capture = Capture("interrupted", 360, speech=True)
        case = one_call(Capture("interrupted", 12) if reopened else capture, sample=sample)
        if reopened:
            reopen_call(case, capture)
        number = SECOND if reopened else FIRST
        assert case.task == task and case.latest().connection.record_id == number
        verify_saved(case, number, 360)
        proposed = case.cards[SECOND] if reopened else case.new_card()
        assert case.prepare(proposed) == ("replay" if reopened else "rejected")
        assert not case.connect(proposed, 400)
        case.jobs[number] = "failed"
        assert case.status() == ("analysis_failed", None) and not case.authorize(case.new_card(75))
        assert case.retry(number) == case.retry(number) == 202
        case.jobs[number] = "running"
        assert case.retry(number) == 202
        assessment = evaluate(case, outcome)
        assert tuple(assessment.observations) == case.roster
        verify_adopted(case, number, outcome)
        check_d(case)
        assert case.settled == {DUE_D} and case.chunks["C"].due == 7
        assert case.chunks["B"].correct == sample.chunks["B"].correct + 1
        assert len(case.chunks["B"].natural) == len(sample.chunks["B"].natural) + 1
        assert case.chunks["B"].formal == sample.chunks["B"].formal
        assert case.totals() == (1, 1, 1, 360)
        if reopened:
            assert case.retry(FIRST) == 409 and FIRST not in case.evaluations
    case = one_call(Capture("interrupted", 12))
    reopen_call(case, Capture("interrupted", 300, speech=True))
    evaluate(case, "unverified", {"C": "fluent", "D": "fluent", "B": "variant"})
    verify_adopted(case, SECOND, "unverified")
    assert case.totals() == (1, 1, 1, 300) and case.settled == {DUE_C, DUE_D}
    assert case.chunks["C"].due == 14 and case.chunks["D"].due == 10
    print("TR25/63, PL07: 6 original or reopened results; 300 s control with only goal unresolved")


def test_no_duplicate_credit():
    for settled in (True, False):
        case = one_call(Capture("interrupted", 360, speech=True))
        if settled:
            case.settled.add(DUE_D)
        else:
            case.chunks["D"].due = 10
        prior = deepcopy(case.chunks["D"])
        evaluate(case)
        verify_adopted(case, FIRST, "achieved")
        assert case.chunks["D"].formal == prior.formal and case.chunks["D"].due == prior.due
        assert case.chunks["D"].correct == prior.correct + 1
        assert case.activities[FIRST, "D"] == "fluent"
        assert case.settled == ({DUE_D} if settled else set())


@dataclass(frozen=True)
class Observation:
    chunk: str
    result: str
    uses: tuple
    count: int
    independent: bool
    natural: tuple


@dataclass(frozen=True)
class TransferDelivery:
    record: int
    task: str
    goal: int
    baseline: str
    scene: str
    reason: str
    roster: tuple
    scope: tuple
    outcome: str
    goal_ref: dict
    observations: tuple


def deliver(case, packet, evidence, sources, job, lease, now, rollback=False):
    """Validate the controlled TR64 transfer before making any business changes."""
    attempt = case.latest()
    record = attempt.connection.record_id
    card = case.cards[record]
    if not job.owns(lease, now) or case.jobs[record] != "running":
        return "rejected"
    if ((packet.record, packet.task, packet.goal, packet.baseline, packet.scene, packet.reason,
         packet.roster, packet.scope) != (record, card.task, card.goal, card.baseline, card.scene,
                                          attempt.end_reason, card.roster, card.scope)):
        return "rejected"
    if packet.goal_ref != sources["goal"] or packet.goal_ref["recordId"] != record:
        return "rejected"
    if tuple(row.chunk for row in packet.observations) != card.scope:
        return "rejected"
    observations = {}
    for row in packet.observations:
        locations = set()
        for use in row.uses:
            ref = use.ref
            location = (ref["turnId"], ref["sentenceId"], *evidence["position"](ref))
            if (ref["recordId"] != record or ref not in sources[row.chunk]
                    or location in locations):
                return "rejected"
            locations.add(location)
        count, independent, natural = evidence["summarize"](row.uses)
        if (row.count, row.independent, row.natural) != (count, independent, tuple(natural)):
            return "rejected"
        if row.result in ("fluent", "variant") and not independent:
            return "rejected"
        observations[row.chunk] = row.result
    evaluation = Evaluation(packet.reason, packet.outcome, observations, "improved",
                            use_counts={row.chunk: row.count for row in packet.observations})
    return case.adopt(record, evaluation, rollback=rollback)


def delivery_checks():
    with redirect_stdout(StringIO()):
        evidence = run_path(str(HERE / "stage6-occurrence-simulation.py"))
    locations = tuple(dict(ref, recordId=SECOND) for ref in evidence["refs"])
    target = dict(locations[0], turnId=1, sentenceId=1)
    sources = {"goal": target, "C": locations, "D": (dict(locations[0], turnId=3),),
               "B": (dict(locations[1], turnId=4),)}

    def observation(name, result):
        refs = sources[name]
        uses = tuple(evidence["Use"](ref, True, "independent", True) for ref in refs)
        return Observation(name, result, uses, len(uses), True, refs)

    strategy = pl21["DEFAULT"]
    sample, task = dialogue["pl48_prefix"](strategy)
    case = one_call(Capture("interrupted", 12), sample=sample)
    reopen_call(case, Capture("interrupted", 300, speech=True))
    case.jobs[SECOND] = "running"
    card = case.cards[SECOND]
    first = case.cards[FIRST]
    c, d, b = observation("C", "fluent"), observation("D", "fluent"), observation("B", "variant")
    packet = TransferDelivery(SECOND, task.task_id, card.goal, card.baseline, card.scene,
                              "interrupted", card.roster, card.scope, "achieved", target, (c, d, b))
    foreign = dict(locations[0], recordId=FIRST)
    wrong_ref = dict(locations[0], sentenceSpan=dict(locations[0]["sentenceSpan"], startChar=4))
    wrong_use = replace(c.uses[0], ref=foreign)
    conflicts = (
        replace(packet, record=FIRST), replace(packet, task="other-task"),
        replace(packet, goal=2), replace(packet, baseline="other-baseline"),
        replace(packet, scene=first.scene), replace(packet, reason="natural"),
        replace(packet, roster=("C", "D")), replace(packet, scope=("C",)),
        replace(packet, goal_ref=dict(target, recordId=FIRST)),
        replace(packet, goal_ref=dict(target, recordId=81)),
        replace(packet, observations=(c, b)), replace(packet, observations=(c, c, b)),
        replace(packet, observations=(c, d, b, replace(b, chunk="E"))),
        replace(packet, observations=(d, c, b)),
        replace(packet, observations=(replace(c, uses=(wrong_use, c.uses[1])), d, b)),
        replace(packet, observations=(replace(c, natural=(foreign, locations[1])), d, b)),
        replace(packet, observations=(replace(c, uses=(c.uses[0], c.uses[0])), d, b)),
        replace(packet, observations=(replace(c, uses=(replace(c.uses[0], ref=wrong_ref), c.uses[1])), d, b)),
        replace(packet, observations=(replace(c, count=1), d, b)),
        replace(packet, observations=(replace(c, independent=False), d, b)),
    )
    job = contracts["Job"]()
    before = deepcopy(case)
    for invalid in conflicts:
        assert deliver(case, invalid, evidence, sources, job, "L1", 10) == "rejected"
        assert case == before
    assert len(conflicts) == 20
    for lease, now in (("old", 10), ("L1", 120)):
        assert deliver(case, packet, evidence, sources, job, lease, now) == "rejected"
        assert case == before
    assert deliver(case, packet, evidence, sources, job, "L1", 10, rollback=True) == "rollback"
    assert case == before
    local = deepcopy(case)
    missing = Observation("C", "unverified", (), 0, False, ())
    assert deliver(local, replace(packet, observations=(missing, d, b)),
                   evidence, sources, job, "L1", 10) == "adopted"
    assert local.settled == {DUE_D} and local.chunks["C"].due == 7
    assert deliver(case, packet, evidence, sources, job, "L1", 10) == "adopted"
    verify_adopted(case, SECOND, "achieved")
    assert case.settled == {DUE_C, DUE_D} and case.chunks["C"].due == 14
    assert len(case.activities) == 3 and case.activities[SECOND, "C"] == "fluent"
    assert case.chunks["C"].correct == before.chunks["C"].correct + 2
    assert len(case.chunks["C"].formal) == len(before.chunks["C"].formal) + 1
    assert case.adopt(SECOND, case.evaluations[SECOND]) == "replay"
    assert case.chunks["C"].correct == before.chunks["C"].correct + 2
    check_d(case)
    print("TR64: 20 invalid deliveries, 2 invalid leases, 1 rollback; two uses, one activity, one credit")


def deadline_and_recovery():
    # All times are seconds since connection. Start a fresh controlled lease window
    # before each cutoff; the other session has its own two slots.
    examples = [(12, 11, None, None)]
    for outcome in OUTCOMES:
        examples.extend(((12, 13, "speech", outcome), (12, 13, "reopen", outcome)))
    for deadline in (481, 480):
        examples.extend((deadline, None, "speech", outcome) for outcome in OUTCOMES)
        examples.extend((deadline, None, "silent_timeout", outcome) for outcome in ("unachieved", "unverified"))
        examples.append((deadline, None, "empty", None))
    for deadline, available, kind, outcome in examples:
        end = min(deadline, 480)
        app = dialogue["SessionSlots"](4, 2, 2)
        app.reserve("A")
        app.reserve("B")
        app.pool.advance(end - 6)
        assert app.pool.open_guard("app", "guard")
        for key in ("old", "new"):
            assert app.acquire("A", key, end + 10) in app.sessions["A"]
            assert app.pool.finish(key, "app", "uncertain")
        assert app.acquire("A", "third", deadline) == "busy"
        assert app.acquire("B", "b-turn", end + 10) in app.sessions["B"]
        other = deepcopy(app.pool.lookup("b-turn")[1])
        case = connect_initial(Transfer112())
        if available is not None and available < end:
            app.pool.advance(available)
            assert app.pool.finish("old", "app", "terminal")
            assert app.acquire("A", "third", deadline) in app.sessions["A"]
            assert case.status() == ("active", None) and not case.jobs and not case.settled
            assert case.latest().connection.at == START and case.item.used_units == 1
            assert app.pool.lookup("b-turn")[1] == other
            continue
        app.pool.advance(end)
        reason = "interrupted" if deadline < 480 else "time_limit"
        connected = dialogue["Connected"](FIRST, TOPIC, START)
        facts = dialogue["Facts"]().connect(connected, connected.training_date)
        stop = dialogue["live_end"](connected, end * 1000, "interrupted")
        assert stop.reason == reason and stop.duration_ms == end * 1000
        capture = Capture(reason, end, speech=kind == "speech", question_played=kind == "silent_timeout")
        valid = capture.basis() not in EMPTY_MESSAGES
        frozen = facts.freeze(stop)
        assert frozen.seal(stop, valid, fail=True) == frozen
        assert case.finish(capture, rollback=True) == "sealing"
        assert frozen.planning_state == "connected" and not frozen.jobs
        assert case.status() == ("active", None) and not case.authorize(case.new_card())
        restored = frozen.seal(stop, valid)
        assert restored.seal(stop, valid) == restored
        assert case.finish(capture) == case.finish(capture) == restored.state
        assert restored.jobs == int(valid) and restored.actual_ms == (end * 1000 if valid else 0)
        assert restored.units == case.item.used_units == 1
        assert app.pool.lookup("b-turn")[1] == other
        if deadline == 12:
            app.pool.advance(available)
            assert app.pool.finish("old", "app", "terminal")
            assert app.acquire("A", "third", deadline) == "expired"
        if kind == "empty":
            assert case.status() == ("exhausted", None) and not case.jobs and not case.settled
            assert case.totals() == (1, 0, 0, 0) and not case.authorize(case.new_card())
            continue
        if kind == "reopen":
            assert case.totals() == (1, 0, 0, 0)
            reopen_call(case, Capture("natural", 120, speech=True))
        number = SECOND if kind == "reopen" else FIRST
        seconds = 120 if kind == "reopen" else end
        verify_saved(case, number, seconds)
        if kind == "silent_timeout":
            evaluate(case, outcome, {c: "unverified" for c in case.roster}, comparison=None)
            assert not case.settled
        else:
            evaluate(case, outcome)
            check_d(case)
            assert case.settled == {DUE_D}
        verify_adopted(case, number, outcome)
        assert case.chunks["C"].due == 7 and case.totals() == (1, 1, 1, seconds)
    assert len(examples) == 19
    print("TR50/PL50: 1 continuing, 3 speech at 12 s, 3 empty then 120 s, 12 time limits; B isolated")


def check_system_paths():
    design = (HERE / "design.md").read_text(encoding="utf-8")
    vt005 = design.split('<a id="vt-005">', 1)[1].split('<a id="vt-006">', 1)[0]
    vt009 = design.split('<a id="vt-009">', 1)[1].split('<a id="vt-009-occurrences">', 1)[0]
    for name in ("saved/speech", "saved/silent_timeout", "empty/no_speech", "480 秒", "120 秒",
                 "12 秒", "TR66～69", "TR50", "PL50", "empty/insufficient_speech_evidence", "OPEN-070"):
        assert name in vt005, name
    for name in ("reopenOfRecordId=71", "observationChunkIds=[C,D,B]", "needsSupplement=false",
                 "latestCompletedTransferRecordId", "latestTransferRecordId", "TR64", "TR65",
                 "第 10 天", "第 14 天", "第 15 天"):
        assert name in vt009, name
    for legacy in ("补 C 的新场", "同日补缺", "660 秒", "132 秒", "supplement`", "needsSupplement=true"):
        assert legacy not in vt005 + vt009, legacy
    training = (HERE / "contexts/training.md").read_text(encoding="utf-8")
    assert all(message in training and message in design for message in EMPTY_MESSAGES.values())
    plan = (HERE / "contexts/planning.md").read_text(encoding="utf-8")
    for target in (4, 25, *range(63, 70)):
        assert f"| TR{target:02d} · " in training
    for target in (7, 19, 21, 50):
        assert f"| PL{target:02d} · " in plan
    assert "新记录的 `needsSupplement=false`" in plan


if __name__ == "__main__":
    check_system_paths()
    test_capture()
    test_silent_evaluation()
    test_endings()
    test_reopen()
    test_original_and_reopened()
    test_no_duplicate_credit()
    delivery_checks()
    deadline_and_recovery()

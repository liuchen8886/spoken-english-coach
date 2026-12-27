"""1.12 VT-007 / TR09, TR80–84 / PL10, PL38, PL57–60, PL67–68. Controlled facts only.
No browser, database, model inference or production services are exercised.
"""
from contextlib import redirect_stdout
from copy import deepcopy
from dataclasses import dataclass, field, replace
from datetime import date, datetime, timedelta
from io import StringIO
from itertools import permutations, product
from pathlib import Path
from runpy import run_path

HERE = Path(__file__).resolve().parent
timing = run_path(str(HERE / "stage6-contract-refinements.py"))
TZ = timing["TZ"]
FIRST_DAY = date(2026, 12, 15)


@dataclass
class DayItem:
    day: int
    allocated: int
    group_identity: tuple
    used: int = 0
    chunk: str = "C"

    @property
    def task(self):
        return f"T{self.day}"


@dataclass(frozen=True)
class Record:
    task: str
    question: str
    audio: str
    submitted_at: datetime
    seen_before: bool
    group_identity: tuple
    result: str = "queued"
    topic: str = None

    @property
    def day(self):
        return (self.submitted_at.astimezone(TZ).date() - FIRST_DAY).days + 1


@dataclass(frozen=True)
class Examination:
    """A frozen recall target or the full observation roster of a dialogue."""
    day: int
    purpose: str
    roster: tuple
    state: str
    topic_open: bool = True

    def protects(self, day, chunk):
        if chunk not in self.roster or self.day > day:
            return False
        if self.state in ("sealing", "queued", "running", "failed"):
            return True
        if self.day != day or self.state in ("adopted", "expired", "exhausted"):
            return False
        if self.purpose != "recall" and not self.topic_open:
            return False
        return self.state in ("pending", "prepared", "active", "reopen")


@dataclass
class Group:
    # The original cycle, group and method version survive a new daily item.
    identity: tuple = ("cycle1", "G", 1)
    items: dict = field(default_factory=dict)
    records: dict = field(default_factory=dict)
    opened: dict = field(default_factory=dict)
    satisfied: str = None
    due_day: int = None
    chunk: str = "C"
    method: str = "initial_drill"
    focus: str = None
    prepared: set = field(default_factory=set)
    exam: Examination = None
    topic: str = None
    eligible: bool = True

    def progress(self):
        answered = {r.question for r in self.records.values()
                    if r.result in ("incorrect", "other_expression", "correct_before_reference",
                                    "correct_after_reference")}
        correct = {r.question for r in self.records.values()
                   if r.result == "correct_before_reference" and not r.seen_before}
        return len(self.records), len(answered), len(correct)

    def pending(self):
        return any(r.result in ("queued", "running", "failed") for r in self.records.values())

    def phase(self):
        if self.satisfied:
            return "periodic_review"
        return "drilling" if self.records or self.method == "remedial_drill" else "pending_initial"

    def remaining_estimate(self):
        if self.satisfied:
            return 0
        if self.method == "remedial_drill":
            return 1
        _, answered, correct = self.progress()
        return max(2 - answered, 0, int(correct == 0))

    def protected(self, day):
        return self.exam is not None and self.exam.protects(day, self.chunk)

    def allocation_units(self, day, available_minutes):
        if not self.eligible or self.satisfied or self.pending():
            return 0
        # A current examination blocks execution. An outstanding older one also blocks allocation.
        if self.protected(day) and self.exam.day < day:
            return 0
        units = 2 if self.method == "initial_drill" and not self.records else 1
        return units if available_minutes >= units * 2 else 0

    def allocate(self, day, available_minutes):
        if day in self.items:
            return self.items[day]
        units = self.allocation_units(day, available_minutes)
        if units == 0:
            return None
        self.items[day] = DayItem(day, units, self.identity, chunk=self.chunk)
        return self.items[day]

    def can_start(self, day):
        item = self.items.get(day)
        return (item is not None and item.group_identity == self.identity
                and item.chunk == self.chunk and item.used < item.allocated
                and self.eligible and not self.pending() and not self.satisfied and not self.protected(day))

    def prepare(self, day, question):
        if not self.can_start(day):
            return "TASK_UNAVAILABLE"
        self.prepared.add(question)
        return "prepared"

    def read_material(self, day, question, reference=False):
        if self.protected(day):
            return "TASK_UNAVAILABLE"
        if question in self.opened:
            return "reference" if reference else "question"
        if question in self.prepared and self.can_start(day):
            return "hidden" if reference else "question"
        return "TASK_UNAVAILABLE"

    def submit(self, task, question, key, audio, at, rollback=False):
        original = self.records.get(key)
        if original is not None:
            if (original.task, original.question, original.audio) == (task, question, audio):
                return "replay"
            return "REQUEST_KEY_CONFLICT"
        record = Record(task, question, audio, at, question in self.opened, self.identity, topic=self.topic)
        item = self.items.get(record.day)
        if not self.can_start(record.day) or item.task != task:
            return "TASK_UNAVAILABLE"
        if rollback:
            return "rollback"
        self.prepared.add(question)
        self.records[key] = record
        self.opened.setdefault(question, at)
        item.used += 1
        return "saved"

    def adopt(self, key, answer):
        original = self.records[key]
        if original.result != "queued":
            return original.result
        if answer == "correct":
            answer = "correct_after_reference" if original.seen_before else "correct_before_reference"
        self.records[key] = replace(original, result=answer)
        _, answered, correct = self.progress()
        if correct >= 1 and (self.method == "remedial_drill" or answered >= 2):
            self.satisfied = key
            if self.method == "initial_drill":
                self.due_day = original.day + 1
        return answer


def timestamp(day, minute=0):
    return datetime(2026, 12, 15, 10, minute, tzinfo=TZ) + timedelta(days=day-1)


def submit(group, item, question, answer):
    key = f"R{len(group.records)+1}"
    at = timestamp(item.day, item.used)
    assert group.prepare(item.day, question) == "prepared"
    expected = "reference" if question in group.opened else "hidden"
    assert group.read_material(item.day, question, reference=True) == expected
    assert group.submit(item.task, question, key, "audio-" + key, at) == "saved"
    assert group.records[key].seen_before == (group.opened[question] < at)
    assert group.read_material(item.day, question, reference=True) == "reference"
    assert group.progress()[0] == len(group.records)
    assert group.pending() and group.satisfied is None and group.due_day is None
    result = group.adopt(key, answer)
    assert group.adopt(key, answer) == result and not group.pending()
    return key


def rows(name, start, stop):
    body = (HERE / name).read_text(encoding="utf-8").split(start, 1)[1].split(stop, 1)[0]
    return [line.strip("|").split(" | ") for line in body.splitlines() if line.startswith("| 第 ")]


def verify_tables():
    # Independently derive the result from the operation sequence and compare all three tables.
    tables = [
        rows("contexts/training.md", '<a id="drill-submission-paths">', '<a id="sc-training-007">'),
        rows("contexts/planning.md", '<a id="initial-drill-continuation">', '<a id="sc-planning-006">'),
        rows("design.md", '<a id="vt-007-drill-path">', '<a id="vt-007-drill-branches">')
    ]
    assert all(len(table) == 5 for table in tables)
    group = Group()
    path = [(1, "A", "incorrect"), (1, "A", "correct"), (2, "B", "incorrect"),
            (3, "B", "correct"), (4, "C", "correct")]
    for i, (day, question, answer) in enumerate(path):
        item = group.allocate(day, 20)
        assert item is not None
        key = submit(group, item, question, answer)
        record = group.records[key]
        assert record.group_identity == item.group_identity == group.identity
        remaining = item.allocated - item.used
        for columns, table in enumerate(tables):
            row = table[i]
            assert f"第 {day} 天" in row[0] and item.task in row[0]
            assert row[1] == ("同一分配" if i == 1 else str(item.allocated))
            assert key in row[2] and question in row[2]
            assert ("错误" if answer == "incorrect" else "正确") in row[2]
            assert ("重答" in row[2]) == record.seen_before
            assert str(remaining) == row[-3]
            assert tuple(map(int, row[-2].split(" / "))) == group.progress()
            if columns != 1:
                seen = str(record.seen_before).lower()
                assert seen in (row[2] if columns == 0 else row[3])
            elif record.seen_before:
                assert "参考后" in row[2]
            if i == 4:
                assert "第 5 天" in row[-1] and "R5" in row[-1]
        if day < 4:
            assert group.due_day is None and group.satisfied is None
        if i == 3:
            assert group.progress() == (4, 2, 0)
            assert [r.result for r in group.records.values()].count("correct_after_reference") == 2
    assert [item.allocated for item in group.items.values()] == [2, 1, 1, 1]
    assert sum(item.used for item in group.items.values()) == 5
    assert group.progress() == (5, 3, 1) and group.satisfied == "R5" and group.due_day == 5
    assert group.opened == {q: group.records[k].submitted_at for q, k in zip("ABC", ("R1", "R3", "R5"))}
    assert group.allocate(5, 20) is None
    assert group.submit("T4", "C", "K6", "new", timestamp(4, 1)) == "TASK_UNAVAILABLE"
    print("VT-007 / TR09 / PL10: 15 rows agree, 2+1+1+1 units, R5, first review day 5")


def alternatives():
    # A and B are questions, not separate groups. Enumerate the old 2+1 claim.
    cases = 0
    for path in product(product("AB", ("incorrect", "correct")), repeat=3):
        group = Group()
        for i, (question, answer) in enumerate(path):
            if group.satisfied:
                break
            item = group.allocate(1 if i < 2 else 2, 20)
            assert item.allocated == (2 if i < 2 else 1)
            submit(group, item, question, answer)
        after = {r.question for r in group.records.values() if r.result == "correct_after_reference"}
        assert after != {"A", "B"}
        cases += 1
    assert cases == 64
    # The two-first-errors sample is distinct from the 2+1+1+1 reference-retry sample.
    group = Group()
    item = group.allocate(1, 20)
    for q in "AB":
        submit(group, item, q, "incorrect")
    assert group.progress() == (2, 2, 0) and set(group.opened) == {"A", "B"}
    assert all(r.result == "incorrect" for r in group.records.values())
    item = group.allocate(2, 20)
    assert item.allocated == 1
    submit(group, item, "C", "correct")
    assert group.progress() == (3, 3, 1) and group.due_day == 3
    # A retry followed by a correct first answer on B is also possible in three submissions.
    group = Group()
    item = group.allocate(1, 20)
    submit(group, item, "A", "incorrect")
    submit(group, item, "A", "correct")
    submit(group, group.allocate(2, 20), "B", "correct")
    assert group.progress() == (3, 2, 1) and group.satisfied == "R3" and group.due_day == 3
    assert group.records["R2"].result == "correct_after_reference"
    assert group.records["R3"].result == "correct_before_reference"
    # J02 includes a genuine answer using another expression.
    group = Group()
    item = group.allocate(1, 20)
    submit(group, item, "A", "correct")
    submit(group, item, "B", "other_expression")
    assert group.progress() == (2, 2, 1) and group.due_day == 2
    print("TR55 / PL57 and J02: 64 old paths ruled out, distinct first-error and alternative cases")


def repeat_and_delay():
    group = Group()
    for day, q, answer in ((1, "A", "incorrect"), (1, "A", "correct"),
                            (2, "B", "incorrect"), (3, "B", "correct"), (4, "B", "correct")):
        submit(group, group.allocate(day, 20), q, answer)
    assert group.progress() == (5, 2, 0) and group.due_day is None
    assert [k for k, v in group.records.items() if v.question == "B"] == ["R3", "R4", "R5"]
    assert group.opened["B"] == group.records["R3"].submitted_at
    assert group.submit("T4", "C", "R6", "new", timestamp(4, 1)) == "TASK_UNAVAILABLE"
    assert "C" not in group.opened
    submit(group, group.allocate(5, 20), "C", "correct")
    assert group.progress() == (6, 3, 1) and group.satisfied == "R6" and group.due_day == 6

    group = Group()
    for day, q, answer in ((1, "A", "incorrect"), (1, "A", "correct"),
                            (2, "B", "incorrect"), (3, "B", "correct")):
        submit(group, group.allocate(day, 20), q, answer)
    item = group.allocate(4, 20)
    assert group.submit(item.task, "C", "R5", "audio-R5", timestamp(4)) == "saved"
    assert group.progress() == (5, 2, 0) and group.due_day is None
    assert group.allocate(5, 20) is None and group.due_day is None
    assert group.adopt("R5", "correct") == "correct_before_reference"
    assert group.satisfied == "R5" and group.due_day == 5 and group.progress() == (5, 3, 1)
    assert 5 not in group.items and item.used == 1
    print("TR56 / PL58 and PL60: third B reply, R6 day 5, delayed R5 due day 5")


def authorization_and_retry():
    group = Group()
    item = group.allocate(1, 20)
    key, audio, start = "R1", "audio-R1", timestamp(1)
    assert group.submit(item.task, "A", key, audio, start, rollback=True) == "rollback"
    assert not group.opened and not group.records and item.used == 0
    assert group.submit(item.task, "A", key, audio, start) == "saved"
    assert group.submit(item.task, "A", key, audio, timestamp(1, 1)) == "replay"
    assert item.used == 1 and group.opened == {"A": start}
    assert group.submit(item.task, "B", "other", "audio", timestamp(1, 1)) == "TASK_UNAVAILABLE"
    group.adopt(key, "incorrect")
    assert group.submit(item.task, "A", "R2", "audio-R2", timestamp(1, 2)) == "saved"
    group.records["R2"] = replace(group.records["R2"], result="failed")
    assert group.pending() and group.allocate(2, 20) is None
    assert group.progress() == (2, 1, 0)
    # A failed job must be requeued on the original recording before adoption.
    assert group.adopt("R2", "correct") == "failed"
    group.records["R2"] = replace(group.records["R2"], result="queued")
    assert group.adopt("R2", "correct") == "correct_after_reference"
    assert group.allocate(2, 20).allocated == 1
    for q in "AB":
        assert group.submit("T1", q, "R3", "new", timestamp(1, 3)) == "TASK_UNAVAILABLE"
    assert group.submit("T1", "B", "R3", "new", timestamp(2)) == "TASK_UNAVAILABLE"
    assert group.submit("T1", "A", key, audio, timestamp(2)) == "replay"
    for task, question, payload in (("T2", "A", audio), ("T1", "B", audio), ("T1", "A", "changed")):
        assert group.submit(task, question, key, payload, timestamp(2)) == "REQUEST_KEY_CONFLICT"
    assert len(group.records) == item.used == 2 and group.items[2].used == 0
    assert group.opened == {"A": start} and group.records["R1"].submitted_at == start
    assert group.records["R2"].day == 1 and group.records["R2"].seen_before
    print("TR27 / PL59: rollback, two rejected third attempts, expired task, replay and Key conflicts")


def unit_limits():
    def prior(*answers, method="initial_drill"):
        group = Group(method=method)
        item = group.allocate(1, 20)
        for question, result in zip("AB", answers):
            submit(group, item, question, result)
        return group

    skipped = prior()
    prepared = prior()
    assert prepared.prepare(1, "A") == "prepared"
    assert prepared.read_material(1, "A", reference=True) == "hidden"
    assert not prepared.records and prepared.items[1].used == 0
    unverified = prior("unverified")
    assert unverified.progress() == (1, 0, 0) and unverified.remaining_estimate() == 2
    assert unverified.read_material(1, "A", reference=True) == "reference"
    initial = [(Group(), 2), (skipped, 2), (prepared, 2), (unverified, 1),
               (prior("incorrect"), 1), (prior("incorrect", "incorrect"), 1),
               (prior("correct", "other_expression"), 0)]
    repeat = [(Group(method="remedial_drill"), 1), (prior("incorrect", method="remedial_drill"), 1),
              (prior("correct", method="remedial_drill"), 0)]
    for state in ("queued", "running", "failed"):
        for method, samples in (("initial_drill", initial), ("remedial_drill", repeat)):
            group = prior(method=method)
            assert group.submit("T1", "A", "R1", "audio", timestamp(1)) == "saved"
            group.records["R1"] = replace(group.records["R1"], result=state)
            samples.append((group, 0))
    checks = 0
    for (group, units), budget in product(initial + repeat, (0, 1, 2, 3, 4, 6, 20)):
        copy = deepcopy(group)
        item = copy.allocate(2, budget)
        expected = units if budget >= 2 * units else 0
        assert (item.allocated if item else 0) == expected
        if item:
            assert item.used == 0 and item.group_identity == group.identity
            assert item.allocated * 2 <= budget
            assert copy.allocate(2, 20) is item
        else:
            assert 2 not in copy.items
        assert group.items == {day: i for day, i in copy.items.items() if day != 2}
        checks += 1
    assert checks == 112
    assert skipped.allocate(2, 2) is None and unverified.allocate(2, 6).allocated == 1
    assert unverified.submit("T1", "A", "new", "audio", timestamp(2)) == "TASK_UNAVAILABLE"
    assert unverified.items[1].used == 1 and unverified.items[2].used == 0
    submit(unverified, unverified.items[2], "A", "correct")
    assert unverified.progress() == (2, 1, 0) and not unverified.can_start(2)
    assert unverified.submit("T2", "B", "new", "audio", timestamp(2, 1)) == "TASK_UNAVAILABLE"
    submit(unverified, unverified.allocate(3, 6), "B", "correct")
    assert unverified.progress() == (3, 2, 1) and unverified.due_day == 4
    assert unverified.opened["A"] == unverified.records["R1"].submitted_at
    assert unverified.satisfied == "R3"
    same_day = prior("unverified")
    original = same_day.items[1]
    assert same_day.remaining_estimate() == 2 and same_day.can_start(1)
    assert original.allocated == 2 and original.used == 1
    submit(same_day, original, "B", "correct")
    assert same_day.progress() == (2, 1, 1) and not same_day.satisfied and not same_day.can_start(1)
    print("TR81 / PL60: 112 allocation cases; no answer at 2 min -> 0; adopted 1/0/0 at 6 min -> 1")


def prepared_on_previous_day():
    group = Group(topic="topic-1")
    original = group.allocate(1, 20)
    assert group.prepare(1, "A") == "prepared"
    assert group.prepare(1, "A") == "prepared"
    assert not group.records and not group.opened and original.used == 0
    assert group.phase() == "pending_initial"
    assert group.read_material(2, "A") == "TASK_UNAVAILABLE"
    item = group.allocate(2, 4)
    assert item.task != original.task and item.group_identity == original.group_identity
    assert item.allocated == 2 and group.prepared == {"A"}
    assert group.prepare(2, "A") == "prepared"
    assert group.read_material(2, "A", reference=True) == "hidden"
    # The topic closes between preparation and the first saved answer.
    group.topic = None
    at = timestamp(2)
    assert group.submit(item.task, "A", "R1", "audio", at, rollback=True) == "rollback"
    assert not group.records and not group.opened and item.used == 0
    assert group.phase() == "pending_initial"
    assert group.submit(item.task, "A", "R1", "audio", at) == "saved"
    assert group.phase() == "drilling"
    assert group.records["R1"].topic is None and group.opened == {"A": at}
    assert not group.can_start(2) and item.used == 1
    assert group.adopt("R1", "incorrect") == "incorrect" and group.can_start(2)
    assert group.allocate(2, 20) is item and item.allocated == 2
    submit(group, item, "B", "correct")
    assert group.satisfied == "R2" and group.due_day == 3
    assert group.phase() == "periodic_review"
    assert original.used == 0 and item.used == 2 and group.progress() == (2, 2, 1)
    assert group.submit(item.task, "A", "R1", "audio", timestamp(3)) == "replay"
    print("TR82 / PL38: same group and question, new item, 2 units, no carryover")


def competition():
    # A was collected first, but only B has an adopted submission. C is still unprepared.
    groups = {name: Group(chunk=name, identity=("cycle-" + name, "group-" + name, 1)) for name in "ABC"}
    a, b = groups["A"], groups["B"]
    a.allocate(1, 20)
    assert a.prepare(1, "A") == "prepared"
    submit(b, b.allocate(1, 20), "B", "unverified")

    def assign(order, minutes):
        result = []
        for name in sorted(order, key=lambda n: (not groups[n].records, "ABC".index(n))):
            units = groups[name].allocation_units(2, minutes)
            if units:
                result.append((name, units))
                minutes -= units * 2
        return tuple(result)

    for order in permutations("ABC"):
        for minutes, expected in ((2, (("B", 1),)), (4, (("B", 1),)),
                                  (6, (("B", 1), ("A", 2))),
                                  (10, (("B", 1), ("A", 2), ("C", 2)))):
            assert assign(order, minutes) == expected

    def valid(items, minutes):
        names = [name for name, _ in items]
        if len(set(names)) != len(names) or sum(u * 2 for _, u in items) > minutes:
            return False
        return all(groups[name].allocation_units(2, minutes) == units for name, units in items)

    assert valid(assign("ABC", 6), 6)
    for invalid in ((("B", 2),), (("B", 1), ("A", 1)), (("B", 1), ("B", 1)),
                    (("B", 1), ("A", 2), ("C", 2))):
        assert not valid(invalid, 6)
    assert not any(2 in group.items for group in groups.values())
    print("PL60: 24 order and budget cases; over-allocation, under-allocation, duplicate, over-budget rejected")


def order_checks():
    # The last two rosters protect C as an observation even before its first due date.
    examinations = (
        ("recall", ("C",)), ("migration", ("C", "D", "B")), ("summary", ("C", "D", "B")),
        ("migration", ("A", "C")), ("summary", ("A", "C")),
    )
    pending = ("pending", "prepared", "active", "queued", "running", "failed")
    blocked = 0
    released = 0
    for method, (purpose, roster) in product(("initial_drill", "remedial_drill"), examinations):
        group = Group(method=method)
        first = group.allocate(1, 20)
        submit(group, first, "A", "incorrect")
        item = group.allocate(2, 20)
        assert item.allocated == 1 and item.used == 0
        assert group.prepare(2, "B") == "prepared"
        states = pending if purpose == "recall" else (*pending, "sealing", "reopen")
        for state in states:
            group.exam = Examination(2, purpose, roster, state)
            before = deepcopy(group)
            assert not group.can_start(2)
            for question in ("A", "B", "new"):
                assert group.prepare(2, question) == "TASK_UNAVAILABLE"
                assert group.read_material(2, question) == "TASK_UNAVAILABLE"
                assert group.read_material(2, question, reference=True) == "TASK_UNAVAILABLE"
                assert group.submit(item.task, question, "R2", "new", timestamp(2)) == "TASK_UNAVAILABLE"
            assert group.submit(first.task, "A", "R1", "audio-R1", timestamp(2)) == "replay"
            assert group.submit(first.task, "A", "R1", "changed", timestamp(2)) == "REQUEST_KEY_CONFLICT"
            assert group == before and item.used == 0
            assert group.records["R1"].audio == "audio-R1" and "B" not in group.opened

            # An unrelated chunk is still executable, regardless of the recommendation order.
            other = Group(chunk="E", method=method, exam=group.exam)
            other_item = other.allocate(2, 20)
            assert other.can_start(2)
            submit(other, other_item, "X", "incorrect")
            assert other_item.used == 1 and group == before
            if state in ("sealing", "queued", "running", "failed"):
                group.exam = replace(group.exam, topic_open=False)
                assert not group.can_start(2) and group.allocate(3, 20) is None
            blocked += 1

        for state in ("adopted", "expired", "exhausted"):
            group.exam = Examination(2, purpose, roster, state)
            assert group.can_start(2) and group.read_material(2, "A", reference=True) == "reference"
            assert group.read_material(2, "B", reference=True) == "hidden"
            assert group.items[2] is item and item.used == 0
            released += 1
        if purpose != "recall":
            group.exam = Examination(2, purpose, roster, "pending", topic_open=False)
            assert group.can_start(2)
        else:
            group.exam = Examination(2, purpose, roster, "pending", topic_open=False)
            assert not group.can_start(2)
            group.exam = replace(group.exam, state="adopted")
        submit(group, item, "B", "correct")
        assert group.satisfied == "R2" and not group.can_start(2)
        assert group.read_material(3, "A", reference=True) == "reference"
    assert (blocked, released) == (76, 30)
    print("TR80 / PL67: 76 protected and 30 released cases; material, new answers and replay checked")


def same_day_allocation():
    # The examination can be allocated alongside the drill, even if the drill is blocked.
    for purpose, method in product(("recall", "migration", "summary"), ("initial_drill", "remedial_drill")):
        if purpose == "recall" and method == "initial_drill":
            continue  # No recall is due before the first drill is satisfied.
        exam = Examination(8, purpose, ("C",), "pending")
        group = Group(method=method, exam=exam)
        item = group.allocate(8, 20)
        assert item.allocated == (2 if method == "initial_drill" else 1)
        assert not group.can_start(8) and group.prepare(8, "A") == "TASK_UNAVAILABLE"
        if purpose != "recall":
            group.exam = replace(exam, state="reopen")
            assert not group.can_start(8)
            group.exam = replace(exam, state="exhausted")
            assert group.can_start(8)
        group.exam = replace(exam, state="adopted")
        assert group.can_start(8)
        submit(group, item, "A", "incorrect")
        assert item.used == 1 and not group.satisfied
        assert group.can_start(8) == (method == "initial_drill")


def remedial_checks():
    with redirect_stdout(StringIO()):
        chunk_type = run_path(str(HERE / "stage6-design-simulation.py"))["Chunk"]

    def adopt_exam(chunk, day, kind, result, eligible=True, group=None):
        if kind == "recall":
            formal = chunk.review(day, result)
        else:
            formal = chunk.transfer(day, result, due=eligible)
        trigger = formal and result in ("wrong", "forgotten")
        if trigger and group is None:
            group = Group(method="remedial_drill", identity=("repeat-7", "G2", 1),
                          focus=(kind, day, result))
        return formal, group

    results = ("fluent", "difficult", "wrong", "forgotten", "alternative", "unverified")
    for purpose, result in product(("recall", "migration"), results):
        chunk = chunk_type(level=1, interval=1, due=7)
        formal, group = adopt_exam(chunk, 7, purpose, result)
        assert formal == (result not in ("alternative", "unverified"))
        assert bool(group) == (result in ("wrong", "forgotten"))
        assert len(chunk.formal) == int(formal)
        if group:
            assert group.focus == (purpose, 7, result) and not group.items
            assert chunk.due == 8 and chunk.interval == 1 and chunk.level == 2
    for result, due in (("prompted", True), ("wrong", False), ("forgotten", False)):
        chunk = chunk_type(level=1, interval=1, due=7 if due else 13)
        before = deepcopy(chunk)
        formal, group = adopt_exam(chunk, 7, "migration", result, eligible=due)
        assert not formal and group is None and chunk == before
    initial = Group()
    submit(initial, initial.allocate(7, 4), "A", "incorrect")
    assert initial.method == "initial_drill" and not initial.satisfied and initial.focus is None

    # The existing group does not change when the same chunk is assessed again.
    expected_dates = {"fluent": 11, "wrong": 9, "forgotten": 9, "alternative": 8, "unverified": 8}
    for source, exam, result, retry in product(("recall", "migration"), ("recall", "migration"),
                                                expected_dates, (False, True)):
        # An already-open reference requires a prior cycle, first triggered on day 6.
        chunk = chunk_type(level=1, interval=1, due=6 if retry else 7)
        group = None
        if retry:
            formal, group = adopt_exam(chunk, 6, source, "wrong")
            assert formal and not group.items and chunk.due == 7
            group.exam = Examination(7, source, ("C",), "pending")
            previous = group.allocate(7, 18)
            assert not group.can_start(7)
            group.exam = replace(group.exam, state="adopted")
        formal, continued = adopt_exam(chunk, 7, source, "wrong", group=group)
        assert formal and chunk.due == 8
        if retry:
            assert continued is group
            submit(group, previous, "A", "incorrect")
            assert not group.satisfied and previous.used == 1
        else:
            group = continued
            assert not group.items
        assert group.allocate(8, 1) is None
        exam_minutes = 2 if exam == "recall" else 10
        group.exam = Examination(8, exam, ("C",), "pending")
        item = group.allocate(8, 20 - exam_minutes)
        assert item.allocated == 1 and item.used == 0
        assert exam_minutes + 2 * item.allocated == (4 if exam == "recall" else 12)
        assert not group.can_start(8) and group.phase() == "drilling"
        group.exam = replace(group.exam, state="failed")
        assert not group.can_start(8) and item.used == 0
        group.exam = replace(group.exam, state="adopted")
        identity, focus = group.identity, group.focus
        formal, continued = adopt_exam(chunk, 8, exam, result, group=group)
        assert continued is group and group.identity == identity and group.focus == focus
        assert formal == (result not in ("alternative", "unverified"))
        assert chunk.due == expected_dates[result] and len(chunk.formal) == 1 + int(retry) + int(formal)
        assert group.can_start(8) and item.used == 0
        frozen = (chunk.level, chunk.interval, chunk.due, tuple(chunk.formal))
        if retry:
            submit(group, item, "A", "correct")
            assert group.records["R2"].seen_before and not group.satisfied and not group.can_start(8)
            assert group.submit(item.task, "B", "R3", "new", timestamp(8, 1)) == "TASK_UNAVAILABLE"
            assert group.opened["A"] == group.records["R1"].submitted_at
            if chunk.due <= 9:
                # An overdue single recall on the new day also precedes a new drill question.
                group.exam = Examination(9, "recall", ("C",), "pending")
            item = group.allocate(9, 18 if chunk.due <= 9 else 20)
            assert item.allocated == 1 and item.group_identity == identity
            if chunk.due <= 9:
                assert not group.can_start(9)
                formal, continued = adopt_exam(chunk, 9, "recall", "unverified", group=group)
                assert not formal and continued is group
                group.exam = replace(group.exam, state="adopted")
        key = submit(group, item, "B", "correct")
        assert group.satisfied == key and group.due_day is None and group.phase() == "periodic_review"
        assert group.allocate(item.day + 1, 20) is None
        assert (chunk.level, chunk.interval, chunk.due, tuple(chunk.formal)) == frozen
    print("TR83/84 / PL68: 15 trigger checks, 40 assessment and remedial paths, original dates preserved")


def midnight():
    # Use the existing TR44 oracle with an independent date in the same timezone.
    original = datetime(2026, 12, 15, 23, 59, 59, 900000, tzinfo=TZ)
    later = original + timedelta(milliseconds=200)
    assert later.date() != original.date()
    group = Group()
    group.allocate(1, 20)
    assert group.submit("T1", "A", "R1", "audio", original, rollback=True) == "rollback"
    assert group.items[1].used == 0 and not group.opened and not group.records
    assert group.submit("T1", "A", "R1", "audio", later) == "TASK_UNAVAILABLE"
    assert group.submit("T1", "A", "R1", "audio", original) == "saved"
    assert group.submit("T1", "A", "R1", "audio", later) == "replay"
    assert group.submit("T1", "A", "R2", "fresh", later) == "TASK_UNAVAILABLE"
    fact = timing["accept_oral"](None, "R1", original, original.date())
    assert fact.training_date == original.date()
    assert fact.reference_opened_at == group.opened["A"] == group.records["R1"].submitted_at
    assert group.records["R1"].day == 1 and group.items[1].used == 1
    print("TR44 / PL45: midnight, first reference time and original date retained")


def delayed_adoption():
    # Use the same personal plan publisher as VT-003/004 for the independent day-5 allocation.
    with redirect_stdout(StringIO()):
        planning = run_path(str(HERE / "stage6-pl21-simulation.py"))
    session = planning["Session"](11, "desktop", "token")
    for when in ("before_read", "before_publish", "after_publish"):
        group = Group()
        for day, question, answer in ((1, "A", "incorrect"), (1, "A", "correct"),
                                      (2, "B", "incorrect"), (3, "B", "correct")):
            submit(group, group.allocate(day, 20), question, answer)
        item = group.allocate(4, 20)
        assert group.prepare(4, "C") == "prepared"
        assert group.submit(item.task, "C", "R5", "audio-R5", timestamp(4)) == "saved"
        assert group.progress() == (5, 2, 0) and group.due_day is None

        sample = planning["Sample"](planning["DEFAULT"], goals={},
                                    chunks={"D": planning["Chunk"](level=1, interval=1, due=5)})
        service = planning["day_service"](sample, 5)
        assert service.get(session)[1].state == "unpublished"
        assert service.begin_post(session, "https://coach.test", session.csrf, {}) is None

        def adopt_r5():
            assert group.adopt("R5", "correct") == "correct_before_reference"
            assert group.due_day == 5 and group.satisfied == "R5"
            sample.chunks["C"] = planning["Chunk"](level=1, interval=1, due=group.due_day)
            # C was collected before D. Both are due on day 5.
            sample.chunks = {c: sample.chunks[c] for c in "CD"}

        if when == "before_read":
            adopt_r5()
        assert group.allocate(5, 20) is None
        draft = service.read_input()
        if when == "before_publish":
            adopt_r5()
        status, view = service.publish(draft, session=session)
        assert status == 200 and view.state == "published"
        if when == "after_publish":
            adopt_r5()
        assert group.adopt("R5", "correct") == "correct_before_reference"
        assert group.progress() == (5, 3, 1) and group.due_day == 5
        assert group.items[4].used == 1 and len(group.items) == 4
        assert service.get(session) == (status, view) and service.writes == service.drafts == 1
        assert sample.plans[5] is draft.plan and service.bases[5] == draft.basis
        expected = ("C", "D") if when == "before_read" else ("D",)
        assert tuple(i.target for i in draft.plan.items) == expected
        assert all(i.kind == "recall" and i.needs == (("review", i.target, 5),) for i in draft.plan.items)
        assert draft.plan.reserved == len(expected) * 2
    print("PL60: day-5 R5 adoption before read, before publication and after publication")


def verify_system():
    design = (HERE / "design.md").read_text(encoding="utf-8")
    section = design.split('<a id="vt-007">', 1)[1].split('<a id="vt-008">', 1)[0]
    allocation = section.split('<a id="vt-007-allocation-112">', 1)[1].split('<a id="vt-007-order-112">', 1)[0]
    rows = [line.strip("|").split(" | ") for line in allocation.splitlines() if line.startswith("| ")]
    assert [tuple(map(int, row[1:])) for row in rows[2:]] == [
        (0, 0, 0, 2, 2), (0, 1, 1, 1, 1), (0, 1, 1, 1, 1), (0, 0, 0, 0, 0)]
    for expected in ("1 / 0 / 0", "2 / 1 / 0", "3 / 2 / 1", "DATA_UNAVAILABLE",
                     "blocked_by_order", "canDrill=false", "409 TASK_UNAVAILABLE",
                     "第 11 天", "第 9 天", "第 8 天", "TR80", "TR81/82", "TR83/84", "PL67", "PL68"):
        assert expected in section, expected
    for context, prefix, numbers in (("training", "TR", (9, 80, 81, 82, 83, 84)),
                                     ("planning", "PL", (10, 38, 57, 58, 59, 60, 67, 68))):
        text = (HERE / "contexts" / (context + ".md")).read_text(encoding="utf-8")
        for number in numbers:
            assert f"| {prefix}{number:02d} · " in text


if __name__ == "__main__":
    verify_system()
    verify_tables()
    alternatives()
    repeat_and_delay()
    authorization_and_retry()
    unit_limits()
    prepared_on_previous_day()
    competition()
    order_checks()
    same_day_allocation()
    remedial_checks()
    delayed_adoption()
    midnight()

"""PL21 / VT-003, VT-004 and VT-010. In-memory design checks for the default strategy.

Run with python3 -I -B stage6-pl21-simulation.py. No Web, database, worker or AI calls.
"""
from collections import Counter
from contextlib import redirect_stdout
from copy import deepcopy
from datetime import date
from dataclasses import dataclass, field, replace
from io import StringIO
from pathlib import Path
from runpy import run_path

HERE = Path(__file__).resolve().parent
DEFAULT = "default_rules"

GOALS = "PSTF"
BUDGET = 20
DIALOGUES = ("baseline", "daily", "migration", "summary")
LABEL = {"baseline": "基线", "daily": "日常", "migration": "首次迁移", "summary": "总结"}

# Use the independent goal and mastery transitions, then verify each published allocation.
with redirect_stdout(StringIO()):
    prior = run_path(str(HERE / "stage6-design-simulation.py"))
Goal, Chunk = prior["Goal"], prior["Chunk"]
choose, adopt = prior["choose"], prior["adopt"]


def select_roster(chunks, day, relevance):
    """The input order is collection order. Relevance only filters candidates."""
    if relevance is None:
        return ()
    related = [name for name in chunks if relevance.get(name) in ("related", "high")]
    due = [name for name in related if chunks[name].due is not None and chunks[name].due <= day]
    due.sort(key=lambda name: chunks[name].due)  # Stable for a shared due date.
    extra = [name for name in related if name not in due and chunks[name].level != 4]
    return tuple((due + extra)[:3])


@dataclass(frozen=True)
class Item:
    task_id: str
    kind: str
    target: str
    minutes: int
    units: int
    needs: tuple


@dataclass(frozen=True)
class Plan:
    plan_id: str
    day: int
    strategy: str
    items: tuple
    decisions: tuple
    observations: tuple
    strategy_version: int = 1
    rule_config_version: int = 1
    budget_minutes: int = BUDGET
    topic_id: str = None

    @property
    def reserved(self):
        return sum(item.minutes * item.units for item in self.items)


@dataclass(frozen=True)
class Record:
    record_id: str
    day: int
    task_id: str
    kind: str
    target: str
    duration_ms: int


@dataclass
class Sample:
    strategy: str
    goals: dict = field(default_factory=lambda: {g: Goal() for g in GOALS})
    chunks: dict = field(default_factory=dict)
    cycles: dict = field(default_factory=dict)
    groups: dict = field(default_factory=dict)
    pending: dict = field(default_factory=dict)
    plans: dict = field(default_factory=dict)
    records: list = field(default_factory=list)
    credits: list = field(default_factory=list)
    home_at_end: dict = field(default_factory=dict)
    pending_scopes: dict = field(default_factory=dict)
    owner: int = 11
    recall_keys: dict = field(default_factory=dict)
    completed_transfers: dict = field(default_factory=dict)
    empty_dialogues: set = field(default_factory=set)
    closed_topics: set = field(default_factory=set)

    def unmet_migrations(self, day):
        issued = {item.needs[0] for date, plan in self.plans.items() if date < day
                  for item in plan.items if item.kind == "migration"}
        return issued - self.completed_transfers.keys()

    def migration_need(self, goal, day):
        original = [need for need in self.unmet_migrations(day) if need[2] == goal]
        if original:
            need, = original
            return need
        history = [anchor for need, anchor in self.completed_transfers.items() if need[2] == goal]
        if history:
            record, actual_day = max(history, key=lambda a: a[1])
            if day - actual_day < 2 or not self.goals[goal].daily:
                return None
            trigger = record
        else:
            if not self.goals[goal].daily:
                return None
            baseline, = (r for r in self.records if r.kind == "baseline" and r.target == goal)
            trigger = baseline.record_id
        return ("migration", f"{self.strategy}-topic", goal, trigger)

    def satisfy_migration(self, item, record_id, actual_day):
        need = item.needs[0]
        assert need[0] == "migration" and item in self.plans[actual_day].items
        if need in self.completed_transfers:
            return self.completed_transfers[need]
        assert any(r.record_id == str(record_id) and r.day == actual_day and r.task_id == item.task_id
                   for r in self.records)
        adopt(self.goals, ("migration", item.target), actual_day)
        self.completed_transfers[need] = (str(record_id), actual_day)
        return self.completed_transfers[need]

    def dialogue_need(self, kind, goal, day):
        topic = f"{self.strategy}-topic"
        if kind == "summary":
            return kind, topic
        if kind == "daily":
            return kind, topic, goal, day
        if kind == "migration":
            return self.migration_need(goal, day)
        return kind, topic, goal

    def today(self, day):
        """Legacy fixture entry point for a published plan, never the HTTP GET."""
        if day not in self.plans:
            self.plans[day] = self.draft(day)
        return self.plans[day]

    def draft(self, day, budget=BUDGET, relevance="fixture"):
        assert self.strategy == DEFAULT
        # The PL21 fixture has equal priorities. An existing need precedes a new migration.
        blocked = tuple(g for g in GOALS if g not in self.goals or g in self.pending)
        kind, goal = choose(self.goals, day, blocked=blocked) if len(blocked) < len(GOALS) else (None, None)
        if kind in ("migration", "daily"):
            outstanding = {need[2] for need in self.unmet_migrations(day)} - self.pending.keys()
            if outstanding:
                kind, goal = "migration", min(outstanding, key=GOALS.index)
        # Insertion order is the order of confirmed collection, independent of chunk IDs.
        saved_order = {name: index for index, name in enumerate(self.chunks)}
        due = sorted((c for c, state in self.chunks.items()
                      if state.due is not None and state.due <= day),
                     key=lambda c: (self.chunks[c].due, saved_order[c]))
        initial = [c for c in self.chunks if not self.chunks[c].level]
        assert not set(initial) & set(self.groups)
        if relevance == "fixture":
            related = {("migration", "P"): "BCD", ("summary", "P"): "B"}.get((kind, goal), "")
            relevance = {name: "related" for name in related}
        observations = select_roster(self.chunks, day, relevance) if kind in ("migration", "summary") else ()
        due_keys = {c: ("review", c, self.chunks[c].due) for c in due}
        carried = tuple(due_keys[c] for c in observations if c in due)
        remaining = budget
        items, decisions = [], []
        prefix = self.strategy if self.goals else f"personal-{self.owner}"
        plan_id = f"{prefix}-day-{day}"

        def add(purpose, target, minutes, units, needs):
            items.append(Item(f"{plan_id}-{len(items) + 1}", purpose, target, minutes, units, needs))

        dialogue = self.dialogue_need(kind, goal, day) if kind else None
        if kind in ("summary", "baseline", "migration"):
            assert dialogue is not None
            add(kind, goal, 10, 1, (dialogue, *carried))
            remaining -= 10
        for c in due:
            if c in observations:
                decisions.append((due_keys[c], kind))
            elif remaining >= 2:
                add("recall", c, 2, 1, (due_keys[c],))
                decisions.append((due_keys[c], "recall"))
                remaining -= 2
            else:
                decisions.append((due_keys[c], "budget"))
        if kind == "daily" and remaining >= 10:
            add(kind, goal, 10, 1, (dialogue,))
            remaining -= 10

        # Each open cycle in this sample has yet to be prepared, including D
        # on day 6. Collection order is A, B, C, D.
        for c in initial:
            need = ("initial_drill", c, self.cycles[c])
            if remaining < 4:
                reason = "budget"
            else:
                add("initial_drill", c, 2, 2, (need,))
                remaining -= 4
                reason = "selected"
            decisions.append((need, reason))
        topic_id = f"{self.strategy}-topic" if self.goals else None
        plan = Plan(plan_id, day, self.strategy, tuple(items), tuple(decisions), observations,
                    budget_minutes=budget, topic_id=topic_id)
        assert len([i for i in items if i.kind in DIALOGUES]) <= 1
        assert plan.reserved == budget - remaining <= budget
        needs = [key for item in items for key in item.needs]
        assert all(item.needs for item in items) and len(needs) == len(set(needs))
        assert all((key in needs) == (dict(decisions)[key] != "budget") for key in due_keys.values())
        assert all(item.target not in self.pending for item in items if item.kind in DIALOGUES)
        return plan

    def used(self, item):
        count = sum(r.task_id == item.task_id for r in self.records)
        # A dialogue consumes one unit per item, even after an empty first connection.
        if item.kind in DIALOGUES:
            return int(count > 0 or item.task_id in self.empty_dialogues)
        return count

    def can_start(self, day, item):
        plan = self.plans.get(day)
        if plan is None or item not in plan.items or self.used(item) >= item.units:
            return False
        if item.kind in DIALOGUES and plan.topic_id in self.closed_topics:
            return False
        if item.target in self.pending:
            return False
        if item.kind == "initial_drill" and item.target in plan.observations:
            transfer = next(i for i in plan.items if i.kind in ("migration", "summary"))
            if plan.topic_id in self.closed_topics:
                return True
            return self.used(transfer) == 1 and transfer.target not in self.pending
        return True

    def budget(self, day):
        plan = self.plans[day]
        used = sum(self.used(item) * item.minutes for item in plan.items)
        return plan.reserved, used, plan.reserved - used, plan.budget_minutes - plan.reserved

    def home(self, day):
        # A saved dialogue consumes its unit before the evaluation completes.
        items = self.plans[day].items
        done = sum(self.used(item) == item.units and item.target not in self.pending
                   and item.task_id not in self.empty_dialogues
                   for item in items)
        return (*self.budget(day), len(items), done)

    def save(self, day, item):
        assert self.can_start(day, item)
        duration = 300000 if item.kind in DIALOGUES else 20000
        record = Record(f"{item.task_id}-r{self.used(item) + 1}", day, item.task_id,
                        item.kind, item.target, duration)
        self.records.append(record)
        return record

    def recover_p(self):
        task, original_day, record = self.pending.pop("P")
        assert original_day == record.day == 5 and record in self.records
        adopt(self.goals, task, original_day)
        assert self.goals["P"].recent == 5

    def complete_recall(self, day, item, key):
        # A replay reads the saved answer before testing the current execution grant.
        if key in self.recall_keys:
            original = self.recall_keys[key]
            assert original.task_id == item.task_id
            return original
        assert item.kind == "recall" and self.can_start(day, item)
        chunk = self.chunks[item.target]
        assert item.needs == (("review", item.target, chunk.due),)
        answer = self.save(day, item)
        assert chunk.review(day, "fluent")
        self.recall_keys[key] = answer
        return answer

    def execute(self, day):
        plan = self.today(day)
        # The learner does not start D on days 4 and 5. This choice occurs
        # after publication and never changes the candidate set or allocation.
        for item in plan.items:
            if self.used(item) == item.units:
                continue
            if item.kind in DIALOGUES and plan.topic_id in self.closed_topics:
                assert not self.can_start(day, item)
                continue
            c = item.target
            if item.kind == "initial_drill":
                if c == "D" and day in (4, 5):
                    assert self.can_start(day, item)
                    continue
                assert c not in self.groups and item.needs == (("initial_drill", c, self.cycles[c]),)
                self.groups[c] = item.task_id
                for _ in range(2):
                    self.save(day, item)
                self.chunks[c].drill(day)
                continue
            if item.kind == "recall":
                self.complete_recall(day, item, item.task_id)
                continue
            record = self.save(day, item)
            task = (item.kind, c)
            if day == 5:
                assert task == ("daily", "P")
                self.pending[c] = (task, day, record)
                continue
            if item.kind == "migration":
                self.satisfy_migration(item, record.record_id, day)
            else:
                adopt(self.goals, task, day)
            if task == ("migration", "P"):
                assert plan.observations == ("C", "D", "B")
                assert set(item.needs[1:]) == {("review", "C", 7), ("review", "D", 7)}
                assert not self.chunks["B"].transfer(day, "fluent", correct=1, independent=True,
                                                     natural_use=True, scenario_id=7, scene="import")
                assert not self.chunks["C"].transfer(day, "alternative", due=True)
                assert self.chunks["D"].transfer(day, "fluent", due=True, correct=1, independent=True,
                                                 natural_use=True, scenario_id=7, scene="import")
                self.credits.append((record.record_id, "D", 7))
                assert [self.chunks[c].due for c in "BCD"] == [13, 7, 10]
            elif task == ("summary", "P"):
                assert plan.observations == ("B",) and len(item.needs) == 1
                assert not self.chunks["B"].transfer(day, "fluent", correct=4, independent=True,
                                                     natural_use=True, scenario_id=14, scene="recovery")
            else:
                assert not plan.observations
            if day == 1:
                self.chunks = {key: Chunk() for key in "ABCD"}
                self.cycles = {key: f"{self.strategy}-cycle-{key}" for key in self.chunks}
                assert self.today(day) == plan and len(plan.items) == 1
        self.home_at_end[day] = self.home(day)
        if day in (4, 5):
            assert "D" not in self.groups and self.chunks["D"].due is None
            assert not any(r.target == "D" for r in self.records)


@dataclass(frozen=True)
class Session:
    owner: int
    identity: str
    csrf: str
    active: bool = True
    readable: bool = True


@dataclass(frozen=True)
class TodayView:
    state: str
    day: int
    plan_id: str = None
    task_ids: tuple = ()
    budget: tuple = None
    available: tuple = ()
    pending: int = 0
    unsealed: tuple = ()


@dataclass(frozen=True)
class HistoryTask:
    task_id: str
    order: int
    order_group: int
    purpose: str
    method: str
    method_version: int
    display_title: str
    goal_id: str
    chunk_id: str
    allocated_units: int
    used_units: int
    reserved_minutes: int
    used_minutes: int
    display_state: str


@dataclass(frozen=True)
class PlanHistoryView:
    business_date: str
    state: str
    plan_id: str = None
    topic_id: str = None
    budget_source: str = None
    budget_minutes: int = None
    budget: tuple = None
    tasks: tuple = ()


def fixture_date(day):
    return date(2026, 12, day).isoformat()


def history_tasks(sample, plan, current_day):
    """Project only task fields, never frozen observations, answers or authorization."""
    groups = {}
    pending = {row[2].task_id for row in sample.pending.values()}
    for order, item in enumerate(plan.items, 1):
        used = sample.used(item)
        state = "pending" if plan.day == current_day else "expired"
        if item.task_id in pending:
            state = "awaiting_analysis"
        elif item.task_id in sample.empty_dialogues:
            state = "exhausted"
        elif used == item.units:
            state = "done"
        group = order
        if item.kind == "recall":
            group = groups.setdefault(item.needs[0][-1], order)
        dialogue = item.kind in DIALOGUES
        method = "conversation" if item.kind in ("baseline", "daily") else (
            "transfer" if dialogue else item.kind)
        goal = item.target if dialogue else None
        chunk = item.target if not dialogue and used else None
        title = LABEL[item.kind] if dialogue else ("单条复习" if item.kind == "recall" else "首次强化")
        yield HistoryTask(item.task_id, order, group, item.kind, method, 1, title, goal, chunk,
                          item.units, used, item.units * item.minutes, used * item.minutes, state)


@dataclass(frozen=True)
class HardConditions:
    owner: int
    day: int
    topic: str
    budget: int = BUDGET
    method_version: int = 1


@dataclass(frozen=True)
class Proposal:
    hard: HardConditions
    plan: Plan
    basis: tuple
    session_id: str = None


@dataclass
class Today:
    """VT-003 request model. The caller supplies the server day, never a client date."""
    sample: Sample
    hard: HardConditions
    unsealed: tuple = ()
    drafts: int = 0
    relevance_calls: int = 0
    writes: int = 0
    bases: dict = field(default_factory=dict)
    history_readable: bool = True

    def check_session(self, session):
        if not session.readable:
            return 503
        if not session.active:
            return 401
        if session.owner != self.hard.owner or session.owner != self.sample.owner:
            return 404
        return 200

    def view(self, state="unpublished"):
        day = self.hard.day
        pending = len(self.sample.pending)
        plan = self.sample.plans.get(day)
        if plan is None:
            return TodayView(state, day, pending=pending, unsealed=self.unsealed)
        return TodayView("published", day, plan.plan_id, tuple(i.task_id for i in plan.items),
                         self.sample.budget(day),
                         tuple(i.task_id for i in plan.items if self.sample.can_start(day, i)),
                         pending, self.unsealed)

    def get(self, session):
        status = self.check_session(session)
        return status, self.view() if status == 200 else None

    def read_plan(self, session, business_date, parameters=None):
        """P09 reads the original allocation by the current principal and calendar date."""
        status = self.check_session(session)
        if status != 200:
            return status, None
        try:
            day = date.fromisoformat(business_date)
        except (TypeError, ValueError):
            return 422, None
        if day.isoformat() != business_date or parameters:
            return 422, None
        if not self.history_readable:
            return 503, None
        plan = self.sample.plans.get(day.day) if (day.year, day.month) == (2026, 12) else None
        if plan is None:
            return 200, PlanHistoryView(business_date, "unpublished")
        if not plan.items or any(self.sample.used(i) > i.units for i in plan.items):
            return 503, None
        source = "topic" if plan.topic_id else "personal"
        return 200, PlanHistoryView(business_date, "published", plan.plan_id, plan.topic_id,
                                    source, plan.budget_minutes, self.sample.budget(plan.day),
                                    tuple(history_tasks(self.sample, plan, self.hard.day)))

    def task_status(self, session, task_id, start=False):
        status = self.check_session(session)
        if status != 200:
            return status
        for plan in self.sample.plans.values():
            for item in plan.items:
                if item.task_id == task_id:
                    return 409 if start and not self.sample.can_start(self.hard.day, item) else 200
        return 404

    def begin_post(self, session, origin, token, body):
        status = self.check_session(session)
        if status != 200:
            return status, None
        if origin != "https://coach.test" or not token or token != session.csrf:
            return 403, None
        if body != {}:
            return 422, None
        if self.hard.day in self.sample.plans:
            return 200, self.view()
        return None  # Authorized. No planning input has been read yet.

    def read_input(self, session=None):
        day = self.hard.day
        assert day not in self.sample.plans
        sample = self.sample
        pending = tuple((g, r.record_id, sample.pending_scopes.get(r.record_id, sample.plans[r.day].observations))
                        for g, (_, _, r) in sorted(sample.pending.items()))
        progress = tuple((g, state.transfer, state.daily) for g, state in sample.goals.items())
        due = tuple((c, state.due) for c, state in sorted(sample.chunks.items()))
        self.drafts += 1
        # Empty fixtures have no eligible goals or personal tasks.
        session_id = session.identity if session is not None else None
        if not (set(sample.goals) - set(sample.pending)) and not sample.chunks:
            return Proposal(self.hard, None, (pending, progress, due, ()), session_id)
        plan = sample.draft(day, self.hard.budget)
        if not plan.items:
            return Proposal(self.hard, None, (pending, progress, due, plan.decisions), session_id)
        self.relevance_calls += int(plan.items[0].kind in ("migration", "summary"))
        return Proposal(self.hard, plan, (pending, progress, due, plan.decisions), session_id)

    def publish(self, proposal, fail_write=False, session=None):
        if session is not None:
            if not session.readable:
                return 503, None
            if proposal.session_id is not None and session.identity != proposal.session_id:
                return 401, None
            status = self.check_session(session)
            if status != 200:
                return status, None
        day = self.hard.day
        if day in self.sample.plans:
            return 200, self.view()
        if proposal.hard != self.hard:
            return "refresh", None
        plan = proposal.plan
        if plan is None:
            state = "waiting_analysis" if self.sample.pending else "empty"
            return 200, self.view(state)
        needs = [key for item in plan.items for key in item.needs]
        if (plan.day != day or plan.strategy != self.sample.strategy or not plan.items
                or plan.budget_minutes != self.hard.budget or plan.topic_id != self.hard.topic
                or proposal.hard.method_version != 1
                or plan.reserved > self.hard.budget or len(set(needs)) != len(needs)
                or any(not i.needs or i.minutes <= 0 or i.units <= 0 for i in plan.items)
                or fail_write):
            return 503, None
        # A successful publication commits the complete assignment and its actual input.
        self.sample.plans[day] = plan
        self.bases[day] = proposal.basis
        self.writes += 1
        return 200, self.view()

    def post(self, session, origin, token, body):
        result = self.begin_post(session, origin, token, body)
        if result is not None:
            return result
        return self.publish(self.read_input(session), session=session)


def auto_post(response, requested, current, current_page=True):
    status, view = response
    return (status == 200 and view.state == "unpublished" and current_page
            and current == requested and current.active and current.readable)


def open_home(service, session):
    response = service.get(session)
    if auto_post(response, session, session):
        return service.post(session, "https://coach.test", session.csrf, {})
    return response


def day_service(sample, day, owner=11, budget=BUDGET):
    topic = f"{sample.strategy}-topic" if sample.goals else None
    return Today(sample, HardConditions(owner, day, topic, budget))


def table(text, start, end):
    body = text.split(start, 1)[1].split(end, 1)[0]
    return [line[2:-2].split(" | ") for line in body.splitlines() if line.startswith("| ")]


def verify_pl21(sample, rows):
    assert len(rows) == 15
    for day, row in enumerate(rows[:-1], 1):
        plan = sample.plans[day]
        assert row[0] == str(day)
        assert (plan.strategy, plan.strategy_version, plan.rule_config_version) == (sample.strategy, 1, 1)
        dialogue, = (item for item in plan.items if item.kind in DIALOGUES)
        assert row[1] == f"{dialogue.target} {LABEL[dialogue.kind]}"
        extras = []
        for kind, label in (("recall", "单条"), ("initial_drill", "初强")):
            targets = [i.target for i in plan.items if i.kind == kind]
            if targets:
                extras.append("、".join(targets) + " " + label)
        assert sample.strategy == DEFAULT
        assert row[2] == ("，".join(extras) or "无")
        reserved, used, unconsumed, _ = sample.budget(day)
        assert tuple(map(int, row[3:7])) == (len(plan.items), reserved, unconsumed, used)
    totals = tuple(sum(column) for column in zip(*(sample.budget(d) for d in sample.plans)))
    assert tuple(map(int, rows[-1][3:7])) == (29, totals[0], totals[2], totals[1])
    assert max(p.reserved for p in sample.plans.values()) == 18
    assert sum(totals[1:]) == 280  # used + unconsumed + unallocated
    return totals


def verify_history(sample):
    plans = sample.plans
    assert len({p.plan_id for p in plans.values()}) == 14
    items = [i for p in plans.values() for i in p.items]
    assert len({item.task_id for item in items}) == len(items)
    d_tasks = [i for i in items if i.kind == "initial_drill" and i.target == "D"]
    assert len(d_tasks) == 3
    need = ("initial_drill", "D", sample.cycles["D"])
    for day in (2, 3, 4, 5, 6):
        choices = dict(plans[day].decisions)
        expected = "budget" if day < 4 else "selected"

        assert choices[need] == expected
    for old in d_tasks[:-1]:
        assert old.needs == (need,) and (old.minutes, old.units, sample.used(old)) == (2, 2, 0)
        assert not sample.can_start(6, old) and old.task_id not in sample.groups.values()
    assert d_tasks[-1].needs == (need,) and d_tasks[-1].task_id == sample.groups["D"]
    assert sample.used(d_tasks[-1]) == 2
    assert [r.day for r in sample.records if r.kind == "initial_drill" and r.target == "D"] == [6, 6]
    assert tuple((i.kind, i.target) for i in plans[6].items) == (
        ("recall", "A"), ("recall", "B"), ("daily", "S"), ("initial_drill", "D"))
    assert tuple((i.kind, i.target) for i in plans[3].items[:3]) == (
        ("baseline", "T"), ("recall", "A"), ("recall", "B"))
    assert len(plans[7].items) == 1 and plans[7].items[0].kind == "migration"
    baseline = next(r for r in sample.records if r.kind == "baseline" and r.target == "P")
    assert plans[7].items[0].needs[0][-1] == baseline.record_id
    assert plans[8].items[1].needs == (("review", "C", 7),)
    return len(items)


def verify_report(sample):
    records = tuple(sample.records)
    counts = Counter(r.kind for r in records)
    assert counts == Counter(baseline=4, daily=5, migration=4, summary=1, initial_drill=8, recall=9)
    assert len({r.record_id for r in records}) == len(records) == 31
    assert len({r.day for r in records}) == 14 and sum(r.duration_ms for r in records) == 4540000
    assert [sum(r.day == day for r in records) for day in (4, 5, 6)] == [2, 1, 5]
    assert [r.target for r in records if r.day == 5] == ["P"]
    assert all(sample.used(item) <= item.units for plan in sample.plans.values() for item in plan.items)
    assert len(sample.credits) == 1 and sample.credits[0][1:] == ("D", 7)
    assert len(sample.completed_transfers) == 4 and not sample.unmet_migrations(15)
    assert [sample.goals[g].count for g in GOALS] == [5, 3, 3, 3]
    assert [sample.goals[g].transfer for g in GOALS] == [14, 8, 10, 12]
    assert [key[2] for key in sample.completed_transfers] == list(GOALS)
    assert [anchor[1] for anchor in sample.completed_transfers.values()] == [7, 8, 10, 12]
    assert sum(len(c.formal) for c in sample.chunks.values()) == counts["recall"] + len(sample.credits) == 10
    assert {c: [d for d, _ in s.formal] for c, s in sample.chunks.items()} == {
        "A": [3, 6, 13], "B": [3, 6, 13], "C": [4, 8], "D": [7, 10]}
    assert {c: s.level for c, s in sample.chunks.items()} == dict(A=3, B=4, C=3, D=3)
    assert {c: s.due for c, s in sample.chunks.items()} == dict(A=27, B=27, C=15, D=17)
    b = sample.chunks["B"]
    assert (b.correct, len(b.natural), b.interval) == (5, 2, 14)
    snapshot = tuple((c, s.level, s.due, tuple(s.formal)) for c, s in sample.chunks.items())
    report = (records, tuple(sample.credits), snapshot)
    assert sample.chunks["C"].review(15, "fluent") and sample.chunks["C"].due == 29
    assert {entry[0]: entry[2] for entry in report[2]}["C"] == 15 and len(report[0]) == 31
    return tuple((r.day, r.kind, r.target, r.duration_ms) for r in records), snapshot


def run(strategy, rows):
    sample = Sample(strategy)
    session = Session(11, "phone", "phone-token")
    for day in range(1, 15):
        # The second device reads the original allocation and current eligibility.
        desktop = Session(11, "desktop", "desktop-token")
        service = day_service(sample, day)
        before = tuple(sample.plans.items())
        assert service.get(session) == (200, TodayView("unpublished", day, pending=len(sample.pending)))
        assert tuple(sample.plans.items()) == before and (service.drafts, service.relevance_calls, service.writes) == (0, 0, 0)
        status, view = open_home(service, session)
        plan = sample.plans[day]
        assert (status, view.state, view.plan_id) == (200, "published", plan.plan_id)
        assert view.task_ids == tuple(i.task_id for i in plan.items)
        assert service.writes == service.drafts == 1
        assert sample.today(day) is plan and sample.budget(day)[1] == 0
        assert service.get(desktop) == (status, view)
        if day == 3:
            baseline, recall_a, recall_b, _ = plan.items
            assert (baseline.kind, recall_a.target, recall_b.target) == ("baseline", "A", "B")
            _, a, b, _ = service.read_plan(desktop, fixture_date(3))[1].tasks
            assert a.order_group == b.order_group and a.order < b.order
            assert a.chunk_id is None and b.chunk_id is None
            assert {recall_a.task_id, recall_b.task_id} <= set(view.available)

            answer = sample.complete_recall(day, recall_b, "phone-b")
            switched = service.get(desktop)[1]
            assert switched.plan_id == plan.plan_id and switched.task_ids == view.task_ids
            assert switched.budget == (18, 2, 16, 2)
            assert recall_a.task_id in switched.available and recall_b.task_id not in switched.available
            assert sample.complete_recall(day, recall_b, "phone-b") == answer
            assert sample.used(recall_b) == 1 and sample.chunks["B"].formal == [(3, "fluent")]
            assert service.get(desktop)[1] == switched
            sample.complete_recall(day, recall_a, "desktop-a")
            assert sample.budget(day) == (18, 4, 14, 2)
            assert sample.can_start(day, baseline)
        if day == 6:
            assert set(sample.pending) == {"P"} and sample.goals["P"].daily == 0
            original_basis = service.bases[day]
            assert view.pending == 1 and sample.goals["P"].count == 1
            assert [(i.kind, i.target) for i in plan.items] == [
                ("recall", "A"), ("recall", "B"), ("daily", "S"), ("initial_drill", "D")]
            assert view.available == view.task_ids
            assert "D" not in sample.groups
            assert not any(r.target == "D" for r in sample.records)
            old = service.read_plan(desktop, fixture_date(5))[1]
            assert old.tasks[0].display_state == "awaiting_analysis"
            assert old.budget == sample.budget(5)
            before = sample.budget(day)
            sample.recover_p()
            assert sample.today(day) is plan and sample.budget(day) == before
            assert service.get(desktop)[1] == replace(view, pending=0)
            assert service.bases[day] == original_basis
            assert sample.goals["P"].count == 2 and sample.goals["P"].daily == 1
            updated = service.read_plan(desktop, fixture_date(5))[1]
            assert updated.tasks[0].display_state == "done" and updated.budget == old.budget
        sample.execute(day)
        if day == 3:
            assert [r.target for r in sample.records if r.day == 3] == ["B", "A", "T", "C", "C"]
        assert sample.today(day) is plan
        assert service.get(session)[1].budget == sample.budget(day)
        assert open_home(service, session)[1].plan_id == plan.plan_id and service.drafts == 1
        assert service.get(desktop) == service.get(session)
        assert service.writes == service.drafts == 1
        if day == 6:
            for original_day in (4, 5):
                result = service.read_plan(desktop, fixture_date(original_day))[1]
                assert result.plan_id == sample.plans[original_day].plan_id
                assert result.budget == sample.budget(original_day)
                old_d = result.tasks[-1]
                assert old_d.task_id == sample.plans[original_day].items[-1].task_id
                assert (old_d.allocated_units, old_d.used_units, old_d.reserved_minutes,
                        old_d.used_minutes, old_d.display_state) == (2, 0, 4, 0, "expired")
                assert service.task_status(desktop, old_d.task_id) == 200
                assert service.task_status(desktop, old_d.task_id, start=True) == 409
    count = verify_history(sample)
    totals = verify_pl21(sample, rows)
    expected = (29, 182, 174, 8, 98)
    assert (count, *totals) == expected
    assert sample.budget(6) == (18, 18, 0, 2)
    assert all(sample.budget(d)[0] == sample.budget(d)[1] for d in range(1, 15) if d not in (4, 5))
    print(strategy, "items / planned / used / unconsumed / unallocated:", count, *totals)
    print("days 4, 5, 6:", *(sample.budget(d) for d in (4, 5, 6)))
    return sample, verify_report(sample)


def timing_control():
    sample = Sample(DEFAULT)
    for day in range(1, 6):
        sample.execute(day)
    sample.recover_p()
    service = day_service(sample, 6)
    session = Session(11, "desktop", "current")
    assert open_home(service, session)[0] == 200
    plan = sample.plans[6]
    assert (plan.items[0].kind, plan.items[0].target) == ("migration", "P")
    assert plan.observations == ("B", "C", "D")
    assert plan.items[0].needs[1:] == (("review", "B", 6),)
    assert [(i.kind, i.target) for i in plan.items[1:]] == [("recall", "A"), ("initial_drill", "D")]
    assert plan.reserved == 16
    migration, recall_a, drill_d = plan.items
    assert sample.can_start(6, recall_a) and not sample.can_start(6, drill_d)
    sample.complete_recall(6, recall_a, "first-a")
    original = sample.save(6, migration)
    sample.pending["P"] = (("migration", "P"), 6, original)
    assert not sample.can_start(6, drill_d)
    sample.pending.pop("P")
    sample.satisfy_migration(migration, original.record_id, 6)
    assert sample.can_start(6, drill_d)
    assert sample.budget(6) == (16, 12, 4, 4)
    print("Early adoption: day 6 P migration, B carried, A recall, D drill, 16 reserved")


def check_entry(strategy):
    phone = Session(11, "phone", "phone-token")
    pc = Session(11, "pc", "pc-token")
    other = Session(22, "other", "other-token")
    old = replace(phone, active=False)
    unavailable = replace(pc, readable=False)
    origin = "https://coach.test"
    sample = Sample(strategy)
    service = day_service(sample, 1)
    initial = deepcopy(sample)
    response = service.get(phone)
    assert response == service.get(pc) == (200, TodayView("unpublished", 1))
    assert auto_post(response, phone, phone)
    for current in (pc, other, old, unavailable):
        assert not auto_post(response, phone, current)
    assert not auto_post(response, phone, phone, current_page=False)
    for session, code in ((old, 401), (unavailable, 503)):
        assert service.get(session) == (code, None)
        assert not auto_post(service.get(session), session, session)
        assert service.post(session, origin, session.csrf, {}) == (code, None)
    for source, token in (("https://else.test", phone.csrf), (origin, pc.csrf), (origin, "")):
        assert service.post(phone, source, token, {}) == (403, None)
    for body in ({"userId": 22}, {"date": 1}, {"budget": 20}):
        assert service.post(phone, origin, phone.csrf, body) == (422, None)
    assert sample == initial and not service.bases
    assert (service.drafts, service.relevance_calls, service.writes) == (0, 0, 0)
    # The first response is lost. Both subsequent queries return the original allocation.
    assert service.post(phone, origin, phone.csrf, {})[0] == 200
    saved = service.get(pc)
    assert saved[1].state == "published" and not auto_post(saved, pc, pc)
    assert service.post(pc, origin, pc.csrf, {}) == service.get(phone) == saved
    assert service.post(pc, origin, phone.csrf, {}) == (403, None)
    assert service.writes == service.drafts == 1
    sample.execute(1)
    current = service.get(pc)[1]
    assert current.plan_id == saved[1].plan_id and current.task_ids == saved[1].task_ids
    assert current.budget == (10, 10, 0, 10) and not current.available
    assert day_service(Sample(strategy, owner=22), 1, owner=22).get(other)[1].state == "unpublished"

    for blocked, unsealed in ((False, ()), (True, ()), (False, (71,))):
        empty = Sample(strategy, goals={})
        test = day_service(empty, 8)
        test.unsealed = unsealed
        if blocked:
            empty.goals["P"] = Goal(baseline=1)
            task = Item("day-7-1", "daily", "P", 10, 1, (("daily", "topic", "P", 7),))
            empty.plans[7] = Plan("day-7", 7, strategy, (task,), (), ())
            record = empty.save(7, task)
            empty.pending["P"] = (("daily", "P"), 7, record)
        assert test.get(pc)[1].state == "unpublished"
        code, view = open_home(test, pc)
        assert code == 200 and view.state == ("waiting_analysis" if blocked else "empty")
        assert view.pending == int(blocked) and view.unsealed == unsealed
        assert not view.task_ids and view.budget is None and view.plan_id is None
        assert test.drafts == 1 and not test.writes and 8 not in empty.plans
        assert not auto_post((code, view), pc, pc)

    # Only the winner may persist, and a failed write leaves no plan or basis.
    test = day_service(Sample(strategy), 1)
    draft = test.read_input()
    task, = draft.plan.items
    for items in ((task, task), (replace(task, minutes=21),), (replace(task, needs=()),)):
        assert test.publish(replace(draft, plan=replace(draft.plan, items=items))) == (503, None)
    assert test.publish(draft, fail_write=True) == (503, None)
    assert test.publish(draft, session=old) == (401, None)
    assert test.publish(draft, session=unavailable) == (503, None)
    assert test.publish(draft, session=other) == (404, None)
    assert not test.sample.plans and not test.bases and not test.writes
    for delta in (dict(day=2), dict(topic="T2"), dict(method_version=2)):
        test.hard = replace(draft.hard, **delta)
        assert test.publish(draft) == ("refresh", None)
        assert not test.sample.plans and not test.bases
    test.hard = draft.hard
    assert test.publish(draft)[0] == 200
    assert test.get(pc)[1].budget == (10, 0, 10, 10)
    assert test.writes == 1

    # A personal change affects an unpublished personal allocation only.
    for change_first in (True, False):
        personal = Sample(strategy, goals={}, chunks={"C": Chunk(level=1, interval=1, due=7)})
        test = day_service(personal, 7, budget=20)
        draft = test.read_input()
        if change_first:
            test.hard = replace(test.hard, budget=15)
            assert test.publish(draft, session=pc) == ("refresh", None)
            assert not personal.plans and not test.writes
            draft = test.read_input()
        assert test.publish(draft, session=pc)[0] == 200
        test.hard = replace(test.hard, budget=15)
        expected = (2, 0, 2, 13 if change_first else 18)
        assert test.get(pc)[1].budget == expected
        assert test.writes == 1 and test.drafts == 1 + int(change_first)


def check_history_entry():
    """U25/U26: a personal plan can exist without any corresponding training record."""
    phone = Session(11, "phone", "phone-token")
    desktop = Session(11, "desktop", "desktop-token")
    other = Session(22, "other", "other-token")
    sample = Sample(DEFAULT, goals={}, chunks={"C": Chunk(level=1, interval=1, due=7)})
    original = day_service(sample, 7, budget=10)
    assert open_home(original, phone)[0] == 200
    plan = sample.plans[7]
    task, = plan.items
    assert task.needs == (("review", "C", 7),)
    assert not sample.records
    today = day_service(sample, 8, budget=10)
    before = deepcopy(today)
    status, old = today.read_plan(desktop, fixture_date(7))
    assert status == 200 and old.state == "published" and old.plan_id == plan.plan_id
    assert (old.topic_id, old.budget_source, old.budget_minutes) == (None, "personal", 10)
    assert old.budget == (2, 0, 2, 8)
    original_task, = old.tasks
    assert original_task.task_id == task.task_id and original_task.order == 1
    assert (original_task.reserved_minutes, original_task.used_minutes) == (2, 0)
    assert original_task.display_state == "expired" and original_task.chunk_id is None
    assert original_task.display_title == "单条复习"
    assert not {"can_start", "needs", "observations", "reference", "question_id"} & vars(original_task).keys()
    assert today.task_status(desktop, task.task_id) == 200
    assert today.task_status(desktop, task.task_id, start=True) == 409
    for day in (6, 8):
        assert today.read_plan(desktop, fixture_date(day)) == (
            200, PlanHistoryView(fixture_date(day), "unpublished"))
    for invalid in ("2026-12-7", "2026-02-30", "2026-13-01"):
        assert today.read_plan(desktop, invalid) == (422, None)
    assert today.read_plan(desktop, fixture_date(7), {"userId": 22}) == (422, None)
    assert today.read_plan(replace(phone, active=False), fixture_date(7)) == (401, None)
    assert today.read_plan(replace(desktop, readable=False), fixture_date(7)) == (503, None)
    assert replace(today, history_readable=False).read_plan(desktop, fixture_date(7)) == (503, None)
    assert today == before and not sample.records
    # The application chooses the store for the current owner, not from a query parameter.
    other_sample = Sample(DEFAULT, goals={}, owner=22)
    other_day = day_service(other_sample, 8, owner=22, budget=15)
    assert other_day.read_plan(other, fixture_date(7))[1].state == "unpublished"
    other_sample.chunks["B"] = Chunk(level=1, interval=1, due=7)
    assert open_home(day_service(other_sample, 7, owner=22, budget=15), other)[0] == 200
    assert other_day.read_plan(other, fixture_date(7))[1].plan_id != old.plan_id
    assert other_day.task_status(other, task.task_id) == 404
    assert today.read_plan(desktop, fixture_date(7)) == (200, old)
    assert open_home(today, desktop)[0] == 200
    new_plan = sample.plans[8]
    new_task, = new_plan.items
    assert new_plan.plan_id != plan.plan_id and new_task.task_id != task.task_id
    assert new_task.needs == task.needs
    record = sample.complete_recall(8, new_task, "new-c")
    assert sample.complete_recall(8, new_task, "new-c") == record
    assert sample.chunks["C"].formal == [(8, "fluent")] and len(sample.records) == 1
    assert today.read_plan(desktop, fixture_date(7)) == (200, old)
    assert today.read_plan(desktop, fixture_date(8))[1].tasks[0].display_state == "done"
    assert sample.budget(8) == (2, 2, 0, 8)
    # A different current budget or topic must not filter or recompute the historical plan.
    today.hard = replace(today.hard, budget=20, topic="new-topic")
    assert today.read_plan(desktop, fixture_date(7)) == (200, old)
    assert today.writes == today.drafts == 1 and today.relevance_calls == 0
    print("VT-004 / OPEN-068: personal plan, zero consumption, expired task, new C, session and owner checks")


def check_session_before_publication():
    # U27/PL66: a later login by the same learner cannot authorize an older POST.
    phone = Session(11, "phone", "phone-token")
    desktop = Session(11, "desktop", "desktop-token")
    for day in (6, 7):
        for changed, code in ((replace(phone, active=False), 401),
                              (replace(phone, active=False, identity="expired"), 401),
                              (desktop, 401), (Session(22, "other", "other-token"), 401),
                              (replace(phone, readable=False), 503)):
            sample = Sample(DEFAULT)
            for d in range(1, day):
                sample.execute(d)
                if d == 6:
                    sample.recover_p()
            service = day_service(sample, day)
            assert service.get(phone)[1].state == "unpublished"
            assert service.begin_post(phone, "https://coach.test", phone.csrf, {}) is None
            proposal = service.read_input(phone)
            assert service.publish(proposal, session=changed) == (code, None)
            assert not service.writes and not service.bases and day not in sample.plans
            assert open_home(service, desktop)[0] == 200
            assert sample.plans[day] == proposal.plan and service.writes == 1
            assert service.publish(proposal, session=changed) == (code, None)
            assert service.drafts == 2 and service.writes == 1
    print("U27 / PL66: 10 invalidated or replaced POST sessions before publication")


def check_roster_and_budget():
    chunks = {name: Chunk(level=1, interval=1, due=6 if name == "A" else 8) for name in "ABCD"}
    relevance = {"A": "related", "B": "related", "C": "related", "D": "high"}
    assert select_roster(chunks, 8, relevance) == ("A", "B", "C")
    assert select_roster(chunks, 8, None) == ()
    sample = Sample(DEFAULT, goals={"P": Goal(baseline=1, daily=1)}, chunks=chunks)
    sample.records.append(Record("r1", 1, "t1", "baseline", "P", 300000))
    # The PL21 fixture ends on day 14. Use that deadline for the separate
    # summary check, keeping the same four overdue keys and collection order.
    for day, purpose in ((8, "migration"), (14, "summary")):
        for response, names, expected, minutes in ((relevance, "ABC", "D", 12), (None, "", "AB", 14)):
            plan = sample.draft(day, 15, response)
            assert plan.items[0].kind == purpose and plan.observations == tuple(names)
            assert tuple(i.target for i in plan.items if i.kind == "recall") == tuple(expected)
            assert plan.reserved == minutes
            assert plan.items[0].needs[1:] == tuple(("review", c, chunks[c].due) for c in names)
            assert len({n for i in plan.items for n in i.needs}) == sum(len(i.needs) for i in plan.items)
    assert select_roster(chunks, 8, dict(relevance, B="high", C="high")) == ("A", "B", "C")
    assert select_roster({"C": chunks["C"], "B": chunks["B"]}, 8, relevance) == ("C", "B")
    for budget, expected in ((10, 10), (15, 14), (20, 18)):
        sample = Sample(DEFAULT, chunks={c: Chunk() for c in "ABCD"}, cycles={c: c for c in "ABCD"})
        assert sample.draft(1, budget).reserved == expected
    personal = Sample(DEFAULT, goals={}, chunks={c: Chunk(level=1, interval=1, due=2)
                                                for c in "ABCDEF"})
    plan = personal.draft(8, 10)
    assert tuple(i.target for i in plan.items) == tuple("ABCDE")
    assert plan.reserved == 10 and personal.chunks["F"].due == 2
    # PL71: three due recalls outrank the daily conversation. The remaining
    # nine minutes can still cover two new groups after the conversation is skipped.
    crowded = Sample(DEFAULT, goals={"P": Goal(baseline=1)},
                     chunks={c: Chunk(level=1, interval=1, due=7) for c in "ABC"},
                     cycles={"D": "cycle-D", "E": "cycle-E"})
    crowded.chunks.update(D=Chunk(), E=Chunk())
    plan = crowded.draft(8, 15)
    assert [(i.kind, i.target) for i in plan.items] == [
        ("recall", "A"), ("recall", "B"), ("recall", "C"),
        ("initial_drill", "D"), ("initial_drill", "E")]
    assert plan.reserved == 14
    print("VT-003: ordered roster and fallback, 10/15/20 minute limits, 6 overdue personal chunks")


def check_fixed_eligibility():
    # PL71: closing a topic changes execution grants, not the published allocation.
    sample = Sample(DEFAULT, goals={"P": Goal(baseline=1, daily=1)},
                    chunks={c: Chunk(level=1, interval=1, due=7) for c in "ABC"},
                    cycles={"D": "cycle-D"})
    sample.chunks["D"] = Chunk()
    sample.records.append(Record("r1", 1, "t1", "baseline", "P", 300000))
    service = day_service(sample, 8)
    session = Session(11, "phone", "token")
    assert open_home(service, session)[0] == 200
    first = service.get(session)[1]
    plan = sample.plans[8]
    transfer, recall, drill = plan.items
    assert plan.observations == ("B", "C", "D") and plan.reserved == 16
    assert sample.can_start(8, transfer) and not sample.can_start(8, drill)
    sample.closed_topics.add(plan.topic_id)
    assert not sample.can_start(8, transfer) and service.task_status(session, transfer.task_id, start=True) == 409
    assert sample.can_start(8, recall) and sample.can_start(8, drill)
    sample.execute(8)
    assert sample.budget(8) == (16, 6, 10, 4)
    assert service.get(session)[1].task_ids == first.task_ids and service.drafts == service.writes == 1


def check_goal_comparison():
    # The same effective daily recording can count toward coverage without triggering migration.
    cases = (("pending", False, False, ("daily", "S"), 1),
             ("failed", False, False, ("daily", "S"), 1),
             ("unverified", True, False, ("daily", "S"), 2),
             ("silence", True, False, ("daily", "S"), 2),
             ("achieved", True, True, ("migration", "P"), 2),
             ("unachieved", True, True, ("migration", "P"), 2))
    for label, adopted, sufficient, expected, count in cases:
        goals = {g: Goal(baseline=i, count=1, recent=i) for i, g in enumerate("PS", 1)}
        if adopted:
            goals["P"].count += 1
            goals["P"].recent = 3
            goals["P"].daily += int(sufficient and label in ("achieved", "unachieved"))
        assert goals["P"].count == count
        sample = Sample(DEFAULT, goals=goals)
        sample.records.extend(Record(f"r{i}", i, f"t{i}", "baseline", g, 300000)
                              for i, g in enumerate("PS", 1))
        original = Record("r3", 3, "t3", "daily", "P", 300000)
        sample.records.append(original)
        if not adopted:
            sample.pending["P"] = (("daily", "P"), 3, original)
        plan = sample.draft(4)
        task, = plan.items
        assert (task.kind, task.target) == expected
        if task.kind == "migration":
            assert task.needs[0][-1] == "r1"
    print("VT-003 / TR71: six daily states, count and first migration checked")


def verify_today_contract(design):
    entry = design.split('<a id="vt-003-today">', 1)[1].split('<a id="vt-003-pl21">', 1)[0]
    for phrase in ("GET /planning/today", "POST /planning/today", "unpublished", "published",
                   "waiting_analysis", "X-CSRF-Token", "Origin", "401", "403", "422", "503", "原会话及本人"):
        assert phrase in entry
    assert entry.index("GET /planning/today") < entry.index("POST /planning/today")
    binding = design.split('<a id="vt-003-pl21">', 1)[1].split('<a id="vt-003-cross-day">', 1)[0]
    assert "先 GET，再由首页自动 POST" in binding
    assert "FrozenTaskSpec.baselineRecordId" in binding and "taskId" in binding
    for path in ("contexts/user.md", "contexts/planning.md"):
        context = (HERE / path).read_text(encoding="utf-8")
        assert all(phrase in context for phrase in ("GET /planning/today", "POST /planning/today",
                                                     "X-CSRF-Token", "Origin"))


def verify_system(default, report_snapshot):
    design = (HERE / "design.md").read_text(encoding="utf-8")
    verify_today_contract(design)
    rows = table(design, '<a id="vt-003-pl21">', '<a id="vt-003-cross-day">')[2:]
    assert len(rows) == 15
    for day, row in enumerate(rows[:-1], 1):
        plan = default.plans[day]
        assert row[0] == str(day)
        expected_order = []
        for group in row[1].split("、"):
            names, label = group.split()
            expected_order.extend(f"{name} {label}" for name in names.split("/"))
        labels = dict(LABEL, recall="单条", initial_drill="初强")
        assert expected_order == [f"{i.target} {labels[i.kind]}" for i in plan.items], day
        records = [r for r in default.records if r.day == day]
        assert tuple(map(int, row[2:])) == (len(plan.items), *default.budget(day), len(records)), day
        assert all(r.task_id in {i.task_id for i in plan.items} for r in records)
        assert plan.budget_minutes == 20
        assert plan.topic_id == f"{DEFAULT}-topic"
        for item in plan.items:
            if item.kind != "migration":
                continue
            baseline, = [r for r in default.records if r.kind == "baseline" and r.target == item.target]
            assert item.needs[0] == ("migration", plan.topic_id, item.target, baseline.record_id)
    total = tuple(sum(column) for column in zip(*(default.budget(d) for d in default.plans)))
    assert tuple(map(int, rows[-1][2:])) == (29, *total, len(default.records))
    home = table(design, '<a id="vt-004-pl21">', '<a id="vt-004-history-112">')[2:]
    assert len(home) == 3
    for row, day in zip(home, (4, 5, 6)):
        assert (row[0], int(row[1])) == ("`default_rules`", day)
        assert tuple(map(int, row[2:])) == default.home_at_end[day]
    history = design.split('<a id="vt-004-history-112">')[1].split('<a id="vt-005">')[0]
    for phrase in ("GET /planning/plans/{businessDate}", "published", "unpublished", "P09",
                   "原到期", "过期", "401", "404", "409", "422", "503"):
        assert phrase in history
    for file in ("contexts/user.md", "contexts/planning.md"):
        source = (HERE / file).read_text(encoding="utf-8")
        assert "GET /planning/plans/{businessDate}" in source
    report = design.split('<a id="vt-010-pl21">', 1)[1].split('<a id="vt-010-occurrence-report">', 1)[0]
    records, chunks = report_snapshot
    assert f"{len(records)} 份有效记录" in report
    assert f"{sum(len(formal) for _, _, _, formal in chunks)} 次正式复习" in report
    assert f"{sum(duration for _, _, _, duration in records) // 1000} 秒" in report
    daily = table(report, "**分日与逐条对账。**", "**目标取证与进展。**")[2:]
    assert len(daily) == 15
    for day, values in enumerate(daily[:-1], 1):
        day_records = [record for record in default.records if record.day == day]
        ids = {record.record_id for record in day_records}
        assert len(ids) == len(day_records)
        calls = [r for r in day_records if r.kind in DIALOGUES]
        assert len(calls) == 1
        recalls = sum(r.kind == "recall" for r in day_records)
        credits = [(number, chunk) for number, chunk, actual_day in default.credits if actual_day == day]
        assert all(number == calls[0].record_id for number, _ in credits)
        formal = sum(actual_day == day for _, _, _, history in chunks for actual_day, _ in history)
        assert formal == recalls + len(credits)
        assert tuple(int(n.replace(",", "")) for n in values) == (
            day, len(ids), sum(r.duration_ms for r in day_records) // 1000, recalls, len(credits), formal)
    assert tuple(int(n.replace(",", "")) for n in daily[-1][1:]) == (31, 4540, 9, 1, 10)
    goals = table(report, "**目标取证与进展。**", "**末场提交顺序。**")[2:]
    assert [row[0] for row in goals] == list(GOALS)
    for goal, baseline_day, latest, anchor, counts in goals:
        base, = (r for r in default.records if r.kind == "baseline" and r.target == goal)
        ordinary, = (r for r in default.records if r.kind == "migration" and r.target == goal)
        transfers = [r for r in default.records if r.kind in ("migration", "summary") and r.target == goal]
        last = max(transfers, key=lambda r: (r.day, r.record_id))
        assert int(baseline_day) == base.day
        assert latest == f"第 {last.day} 天" + ("总结" if last.kind == "summary" else "迁移")
        assert anchor == f"第 {ordinary.day} 天 {goal} 迁移"
        key = ("migration", default.plans[ordinary.day].topic_id, goal, base.record_id)
        assert default.completed_transfers[key] == (ordinary.record_id, ordinary.day)
        assert counts == f"{default.goals[goal].count} / 1"
        if goal == "P":
            assert last.record_id != ordinary.record_id and last.kind == "summary"
        else:
            assert last == ordinary
    print("VT-003: 14 ordered allocations and budgets; VT-004: three end-of-day views; VT-010: report checks agree")


def main():
    planning = (HERE / "contexts/planning.md").read_text(encoding="utf-8")
    rows = table(planning, "**逐日分配和消费。**", "**第 4～6 天的原项。**")[2:]
    default, actual = run(DEFAULT, rows)
    assert default.budget(4) == (16, 12, 4, 4) and default.budget(5) == (14, 10, 4, 6)
    assert tuple(p.reserved for p in default.plans.values()) == tuple(prior["reserved"])
    assert tuple(default.budget(d)[1] for d in default.plans) == tuple(prior["used"])
    print("PL21: 14 default days; 31 records, 10 formal reviews, 4540 s fixture; C 15 -> 29")
    verify_system(default, actual)
    check_history_entry()
    check_roster_and_budget()
    check_fixed_eligibility()
    check_goal_comparison()
    timing_control()
    check_entry(DEFAULT)
    check_session_before_publication()
    print("VT-003: default GET/POST daily flow; authorization, no-plan states, replay and rollback")


if __name__ == "__main__":
    main()

"""VT-009/010: controlled evidence and report checks for the 1.11 design.
The source sentences, semantic judgements and times are fixtures, not model outputs.
"""
from copy import deepcopy
from dataclasses import dataclass, replace
from itertools import permutations
from pathlib import Path
from runpy import run_path
import json
import re

HERE = Path(__file__).resolve().parent
current = run_path(str(HERE / "stage6-design-simulation.py"))
previous = run_path(str(HERE / "stage6-design-simulation-1.10.py"))
Chunk = current["Chunk"]
order = run_path(str(HERE / "stage6-contract-refinements.py"))["prompt_order"]
training = (HERE / "contexts/training.md").read_text(encoding="utf-8")
section = training.split('<a id="occurrence-evidence">', 1)[1].split('<a id="迁移逐条事实', 1)[0]
sentence = re.search(r"原话为 `([^\n`]+)`", section).group(1)
refs = json.loads(section.split("```json", 1)[1].split("```", 1)[0])
words = [m.span() for m in re.finditer(r"[a-zA-Z]+", sentence)]


def position(ref):
    span = ref["sentenceSpan"]
    return span["startChar"], span["endChar"]


def ref_for(begin, end, word_level=False):
    # The example sentence has 14 ASCII words. This fixture uses 400 ms per word.
    first = next(i for i, w in enumerate(words) if w[0] == begin)
    last = next(i for i, w in enumerate(words) if w[1] == end)
    start_ms, end_ms = 1000, 7000
    if word_level:
        start_ms += first * 400
        end_ms = 1000 + (last + 1) * 400
    return dict(recordId=51, turnId=8, sentenceId=2, speakerSide=1,
                startMs=start_ms, endMs=end_ms, quote=sentence[begin:end],
                sentenceSpan=dict(startChar=begin, endChar=end, wordAligned=word_level))


def references():
    assert len(sentence) == 79 and len(words) == 14
    assert [position(ref) for ref in refs] == [(3, 21), (44, 62)]
    assert all(ref == ref_for(*position(ref)) for ref in refs)
    assert refs[0]["quote"] == refs[1]["quote"] == "ran into a problem"
    assert len({(r["quote"], r["startMs"], r["endMs"]) for r in refs}) == 1
    assert len({position(r) for r in refs}) == 2
    aligned = [ref_for(*position(ref), word_level=True) for ref in refs]
    assert [(r["startMs"], r["endMs"]) for r in aligned] == [(1400, 3000), (4200, 5800)]
    # An astral character in a separate fixture requires a UTF-16 offset conversion.
    source = "🙂 " + sentence
    for ref in refs:
        begin, end = position(ref)
        begin += 2
        end += 2
        native = source.encode("utf-16-le")
        left = len(source[:begin].encode("utf-16-le"))
        right = len(source[:end].encode("utf-16-le"))
        assert left // 2 == begin + 1
        assert native[left:right].decode("utf-16-le") == ref["quote"]
        assert native[2*begin:2*end].decode("utf-16-le") != ref["quote"]
    # The match oracle for this one sentence maps a longer valid quotation to
    # the same usage as its contained, complete short quotation.
    def resolve(spans):
        confirmed = {}
        for start, end in spans:
            matches = [position(r) for r in refs
                       if start <= position(r)[0] and end >= position(r)[1]]
            if len(matches) != 1:
                continue
            hit = matches[0]
            old = confirmed.get(hit)
            if old is None or end - start < old[1] - old[0]:
                confirmed[hit] = (start, end)
        return sorted(confirmed.values())

    first, second = map(position, refs)
    assert resolve([first, first]) == [first]
    assert resolve([(3, 62)]) == []
    for spans in permutations((first, second, (3, 39), (3, 62))):
        assert resolve(spans) == [first, second]
    assert resolve([(3, 39), first]) == [first]
    print("TR51/52: two locations, one shared audio interval, 24 input orders, UTF-16 offsets")
    return aligned


@dataclass(frozen=True)
class Use:
    ref: dict
    correct: bool
    independence: str
    natural: bool


def summarize(uses):
    correct = [use for use in uses if use.correct]
    independent = any(use.independence == "independent" for use in correct)
    if not independent and any(use.independence == "unknown" for use in correct):
        independent = None
    natural = [use.ref for use in correct if use.natural and use.independence == "independent"]
    return len(correct), independent, natural


def prompt_test(aligned):
    def check(sources, prompt, expected, sufficient=True, error_first=False):
        uses = []
        for i, ref in enumerate(sources):
            interval = (ref["startMs"], ref["endMs"])
            observed = order(prompt, 0, interval, 0) if prompt else "before_prompt"
            flag = {"before_prompt": "independent", "prompted": "prompted",
                    "unverified": "unknown"}[observed]
            correct = not (error_first and i == 0)
            uses.append(Use(ref, correct, flag, correct and flag == "independent" and not error_first))
        count, independent, natural = summarize(uses)
        result = "fluent" if independent else ("unverified" if independent is None else "prompted")
        if error_first:
            result = "difficult"
        chunk = Chunk(1, 1, 7)
        credit = chunk.transfer(7, result, due=sufficient, correct=count, independent=independent,
                                natural_use=bool(natural), scenario_id=51, scene="deploy")
        assert (count, independent, len(natural), int(credit), chunk.due) == expected
        assert chunk.level == (2 if credit else 1)
        return uses

    for sources in (refs, aligned):
        check(sources, None, (2, True, 2, 1, 10))
        check(sources, (100, 500), (2, False, 0, 0, 7))
    check([refs[0]], None, (1, True, 1, 1, 10))
    check(aligned, (3500, 4000), (2, True, 1, 1, 10))
    check(refs, (3500, 4000), (2, None, 0, 0, 7))
    check(aligned, (3000, 3800), (2, None, 0, 0, 7))
    check(aligned, (2900, 3500), (2, None, 0, 0, 7))
    check(aligned, None, (2, True, 2, 0, 7), sufficient=False)
    check(aligned, None, (1, True, 0, 1, 8), error_first=True)
    print("TR53 / PL53: 10 samples; actual count, independent flag, natural references, credit, due day")

@dataclass(frozen=True)
class Activity:
    record: int
    day: int
    scene_id: int
    scene: str
    uses: tuple
    credit: bool


def verify_delivery(record, uses, count, independent, natural):
    # Check the exact envelope of this controlled case; no more attempts are inferred.
    end_by_sentence = {}
    for use in uses:
        ref = use.ref
        assert ref["recordId"] == record == 51 and ref["speakerSide"] == 1
        begin, end = position(ref)
        expected = ref_for(begin, end, ref["sentenceSpan"]["wordAligned"])
        assert ref == expected
        key = (ref["turnId"], ref["sentenceId"])
        assert begin >= end_by_sentence.get(key, 0)
        end_by_sentence[key] = end
    assert (count, independent, natural) == summarize(uses)


def adoption_and_reports(aligned):
    for sources in (refs, aligned):
        uses = tuple(Use(r, True, "independent", True) for r in sources)
        count, independent, natural = summarize(uses)
        verify_delivery(51, uses, count, independent, natural)
        ledger = {}
        for _ in range(3):
            verify_delivery(51, uses, count, independent, natural)
            prior = ledger.get((51, "B"))
            if prior is not None:
                assert prior.uses == uses
                continue
            chunk = Chunk(1, 1, 7)
            credit = chunk.transfer(7, "fluent", correct=count, independent=independent,
                                    natural_use=bool(natural), due=True, scenario_id=51, scene="deploy")
            ledger[(51, "B")] = Activity(51, 7, 51, "deploy", uses, credit)
        assert len(ledger) == len(chunk.formal) == len(chunk.natural) == 1
        assert chunk.due == 10 and chunk.correct == 2
        report = freeze_report(list(ledger.values()))
        assert report["use"] == [2, 1, 2, 1]
        assert len(report["evidence"]) == 2 and report["evidence"]["B1"]["ref"] == sources[0]
        assert report["evidence"]["B2"]["ref"] == sources[1]
        assert report["evidence"]["B1"] != report["evidence"]["B2"]
        assert report == freeze_report(list(ledger.values()))
        # Authorize just one occurrence, even when the other shares its time and quote.
        assert allowed(report, "A", "B", "B1", sources[0])
        assert not allowed(report, "A", "B", "B1", sources[1])
        assert not allowed(report, "A", "B", "B2", sources[1])
        assert not allowed(report, "A", "C", "B1", sources[0])
        assert not allowed(report, "other", "B", "B1", sources[0])
        assert not allowed(report, "A", "B", "goal", sources[0])
        before_adoption = freeze_report([])
        assert before_adoption["use"] == [0, 0, 0, 0] and not before_adoption["evidence"]
        assert chunk.correct == 2 and chunk.due == 10
    print("PL52/55: duplicates, recovery, two report keys, authorized occurrence, early closure")

    first, second = uses
    invalid = [
        ((first, first), 2, True, natural),
        ((first, replace(second, ref=ref_for(3, 39, True))), 2, True, natural),
        (uses, 1, True, natural), (uses, 2, False, natural),
        (uses, 2, True, [natural[0], natural[0]]),
    ]
    for field, value in (("recordId", 52), ("turnId", 9), ("speakerSide", 2),
                         ("sentenceId", 3), ("quote", "other"), ("startMs", 1000),
                         ("sentenceSpan", {})):
        altered = replace(first, ref={**first.ref, field: value})
        invalid.append(((altered, second), 2, True, natural))
    missing = deepcopy(first.ref)
    missing.pop("sentenceSpan")
    invalid.append(((replace(first, ref=missing), second), 2, True, natural))
    for candidate in invalid:
        try:
            verify_delivery(51, *candidate)
        except (AssertionError, KeyError, StopIteration):
            continue
        raise AssertionError("accepted invalid delivery")
    print("PL56: 13 malformed or inconsistent deliveries rejected before adoption")


def freeze_report(activities):
    items, evidence, natural = [], {}, []
    actual = independent = credit = 0
    for activity in sorted(activities, key=lambda item: (item.day, item.record)):
        count, used, proven = summarize(activity.uses)
        actual += count
        independent += int(used is True)
        natural.extend(proven)
        credit += int(activity.credit)
        occurrences = []
        for use in activity.uses:
            key = "B" + str(len(evidence) + 1)
            evidence[key] = {"chunkId": "B", "ref": use.ref}
            occurrences.append({"evidenceKey": key, "correct": use.correct,
                                "independence": use.independence, "natural": use.natural})
        items.append(dict(recordId=activity.record, trainingDate=activity.day,
                          occurrences=occurrences, actualUseCount=count,
                          independentUse=used, formalReview=activity.credit))
    basis = dict(schemaVersion=2, userId="A", migrationUses=items, evidence=evidence,
                 naturalEvidence=natural, use=[actual, independent, len(natural), credit])
    return json.loads(json.dumps(basis, ensure_ascii=False))


def allowed(report, owner, chunk, key, ref):
    return (report["userId"] == owner and key == "B1"
            and report["evidence"].get(key) == {"chunkId": chunk, "ref": ref})


def promotion():
    for day, scenario_id, scene, expected in (
        (7, 14, "recovery", 3), (14, 7, "import", 3), (14, 14, "import", 3),
        (14, 7, "recovery", 3), (14, 14, "recovery", 4)
    ):
        chunk = Chunk(3, 14, 27)
        chunk.transfer(7, "fluent", correct=2, independent=True,
                       natural_use=True, scenario_id=7, scene="import")
        assert chunk.level == 3 and len(chunk.natural) == 1
        chunk.transfer(day, "fluent", correct=1, independent=True,
                       natural_use=True, scenario_id=scenario_id, scene=scene)
        assert chunk.level == expected and chunk.due == 27 and not chunk.formal
    for day, scene in ((7, "recovery"), (14, "import")):
        old = previous["Chunk"](3, 14, 27)
        old.transfer(7, "fluent", correct=2, independent=True, scene="import")
        old.transfer(day, "fluent", correct=1, independent=True, scene=scene)
        assert old.level == 4
    chunk = Chunk(3, 14, 27)
    chunk.transfer(7, "difficult", correct=1, independent=True, scenario_id=7, scene="import")
    chunk.transfer(14, "fluent", correct=1, independent=True,
                   natural_use=True, scenario_id=14, scene="recovery")
    assert chunk.level == 3 and len(chunk.natural) == 1
    early = Chunk(2, 3, 7, [(4, "fluent")])
    early.natural = {(1, 1, "a"), (2, 2, "b")}
    assert early.review(7, "fluent") and early.level == 3
    assert not early.transfer(8, "prompted", correct=1) and early.level == 3
    assert early.review(14, "fluent") and early.level == 4
    print("PL18/54: two legacy false promotions, five pair checks, non-natural and early evidence")

def j06(first_record=70, summary_record=140):
    fixture = run_path(str(HERE / "lab/cases.py"))
    assert tuple(fixture["FOUR"]) == ("r1", "r2", "r3", "r4")
    # These are the controlled utterances only. Dates and eligibility come from PL21.
    first = fixture["J04_NOW"]["n3"]
    last = list(fixture["FOUR"].values())
    def scene(record, day, scene_name, utterances):
        uses = []
        for turn, text in enumerate(utterances, start=1):
            begin = text.index("ran into")
            end = text.index(" while ") if " while " in text else len(text.rstrip("."))
            ref = dict(recordId=record, turnId=turn, sentenceId=1, speakerSide=1,
                       quote=text[begin:end], sentenceSpan=dict(startChar=begin, endChar=end,
                                                                wordAligned=False))
            uses.append(Use(ref, True, "independent", True))
        return Activity(record, day, day, scene_name, tuple(uses), False)

    actual = [scene(first_record, 7, "import", [first]),
              scene(summary_record, 14, "service recovery", last)]
    chunk = Chunk()
    chunk.drill(2)
    for day in (3, 6):
        assert chunk.review(day, "fluent")
    assert chunk.level == 3 and chunk.due == 13
    for item in actual:
        if item.day == 14:
            assert chunk.review(13, "fluent")
            assert chunk.due == 27 and chunk.level == 3
        count, independent, natural = summarize(item.uses)
        assert not chunk.transfer(item.day, "fluent", correct=count, independent=independent,
                                  natural_use=bool(natural), scenario_id=item.scene_id, scene=item.scene)
        assert item.day < chunk.due
    assert (chunk.correct, len(chunk.natural), chunk.level, chunk.interval, chunk.due) == (5, 2, 4, 14, 27)
    assert [item[0] for item in chunk.formal] == [3, 6, 13]
    basis = freeze_report(actual)
    assert basis["use"] == [5, 2, 5, 0]
    assert len(basis["evidence"]) == 5
    assert [len(item["occurrences"]) for item in basis["migrationUses"]] == [1, 4]
    for activity, item in zip(actual, basis["migrationUses"]):
        for use, rendered in zip(activity.uses, item["occurrences"]):
            assert basis["evidence"][rendered["evidenceKey"]]["ref"] == use.ref
    assert freeze_report(actual[::-1]) == basis
    earlier = freeze_report(actual[:1])
    assert earlier["use"] == [1, 1, 1, 0] and len(earlier["evidence"]) == 1
    # The historical record lacks position information. Reading it may not invent a span.
    legacy = {"schemaVersion": 1, "use": [1, 1, 1, 0],
              "ref": {k: v for k, v in refs[0].items() if k != "sentenceSpan"}}
    assert json.loads(json.dumps(legacy)) == legacy and "sentenceSpan" not in legacy["ref"]
    print("VT-010 / J06: five references, two scenes, zero migration credits, three recalls, day 27")
    return basis


if __name__ == "__main__":
    aligned = references()
    prompt_test(aligned)
    adoption_and_reports(aligned)
    promotion()
    j06()

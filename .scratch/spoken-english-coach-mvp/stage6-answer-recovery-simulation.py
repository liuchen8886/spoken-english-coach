"""VT-012 / OPEN-064. Exercise P07 and P09 on controlled, in-memory facts.

The SQL is a small test fixture. It is not the product schema or a live HTTP,
PostgreSQL, browser, media device or worker test.
"""
from contextlib import closing, redirect_stdout
from dataclasses import dataclass, replace
from io import BytesIO, StringIO
from itertools import product
from pathlib import Path
from runpy import run_path
import sqlite3
import wave

HERE = Path(__file__).resolve().parent
with redirect_stdout(StringIO()):
    drill = run_path(str(HERE / "stage6-drill-simulation.py"))
    learning = run_path(str(HERE / "stage6-design-simulation.py"))

METHODS = ("recall", "initial_drill", "remedial_drill")
STATES = ("queued", "running", "failed", "succeeded")
OWNER, OTHER = 11, 22
CHUNK, TASK, RECORD, GROUP, QUESTION, TURN, JOB = 23, 70, 77, 60, 61, 81, 9


def audio_fixture():
    # Opaque test bytes in a 20-second WAV. No personal recording is used.
    buf = BytesIO()
    with wave.open(buf, "wb") as wav:
        wav.setparams((1, 2, 16000, 0, "NONE", "not compressed"))
        wav.writeframes(b"\x01\x00" * 20 * 16000)
    return buf.getvalue()


AUDIO = audio_fixture()


@dataclass(frozen=True)
class Submission:
    owner: int
    record: int
    task: int
    plan_day: int
    planning_topic: object
    training_day: int
    topic: object
    method: str
    version: int
    group: int
    question: int
    seen_before: bool
    submitted: str
    duration_ms: int


def make_case(method="recall", state="failed", day8_plan=False, stage="transcribe", topic=None):
    db = sqlite3.connect(":memory:")
    db.row_factory = sqlite3.Row
    db.executescript("""
        CREATE TABLE chunk(id INTEGER PRIMARY KEY, owner INT, due INT, interval_days INT, level INT);
        CREATE TABLE plan(id PRIMARY KEY, owner INT, day INT, topic INT);
        CREATE TABLE item(id PRIMARY KEY, plan_id INT, chunk_id INT, method TEXT, version INT, used INT);
        CREATE TABLE attempt(record_id INTEGER PRIMARY KEY, owner INT, item_id INT, day INT, topic INT,
            state TEXT, submitted TEXT, group_id INT, question_id INT, seen_before INT, assessment_id INT);
        CREATE TABLE job(id INTEGER PRIMARY KEY, record_id INT UNIQUE, state TEXT, stage TEXT, lease TEXT);
        CREATE TABLE media(record_id INT PRIMARY KEY, turn_id INT, duration INT, wav BLOB);
        CREATE TABLE question(id INT PRIMARY KEY, group_id INT, opened TEXT);
        CREATE TABLE assessment(id PRIMARY KEY, record_id INT UNIQUE, result TEXT);
        CREATE TABLE activity(record_id INT, chunk_id INT, day INT, formal INT, due_before INT,
            UNIQUE(record_id, chunk_id));
        CREATE UNIQUE INDEX review_once ON activity(chunk_id, due_before) WHERE formal = 1;
        INSERT INTO chunk VALUES (23,11,7,1,1), (25,22,7,1,1);
        INSERT INTO plan VALUES (6,11,6,NULL), (7,11,7,NULL);
    """)
    db.execute("UPDATE plan SET topic=? WHERE id=7", (topic,))
    db.execute("INSERT INTO item VALUES (70,7,23,?,1,1)", (method,))
    if day8_plan:
        db.execute("INSERT INTO chunk VALUES (24,11,8,1,1)")
        db.execute("INSERT INTO plan VALUES (8,11,8,NULL)")
        db.execute("INSERT INTO item VALUES (80,8,24,'recall',1,0)")
    if method == "recall":
        db.executescript("""
            INSERT INTO item VALUES (69,6,23,'initial_drill',1,2);
            INSERT INTO attempt VALUES (75,11,69,6,NULL,'adopted','d6a',58,59,0,175),
                                       (76,11,69,6,NULL,'adopted','d6b',58,60,0,176);
            INSERT INTO activity VALUES (75,23,6,0,NULL), (76,23,6,0,NULL);
            INSERT INTO assessment VALUES (175,75,'correct_before_reference'),(176,76,'incorrect');
        """)
        db.execute("INSERT INTO job VALUES (7,75,'succeeded','evaluate',NULL),(8,76,'succeeded','evaluate',NULL)")
    if method == "initial_drill":
        db.execute("UPDATE chunk SET due=NULL, interval_days=0, level=0 WHERE id=23")
    adopted = state == "succeeded"
    submitted = drill["timestamp"](7).isoformat()
    db.execute("INSERT INTO attempt VALUES (77,11,70,7,?,?,?,60,61,0,?)",
               (topic, "adopted" if adopted else "saved", submitted, 177 if adopted else None))
    db.execute("INSERT INTO job VALUES (9,77,?,?,?)", (state, stage, "old" if state == "running" else None))
    if adopted:
        db.execute("INSERT INTO assessment VALUES (177,77,'unverified')")
        db.execute("INSERT INTO activity VALUES (77,23,7,0,NULL)")
    db.execute("INSERT INTO question VALUES (61,60,?)", (submitted,))
    db.execute("INSERT INTO media VALUES (77,81,20000,?)", (AUDIO,))
    db.commit()
    original = Submission(OWNER, RECORD, TASK, 7, topic, 7, topic, method, 1,
                          GROUP, QUESTION, False, submitted, 20000)
    return db, original


def candidates(db, owner, chunk):
    return db.execute("""
        SELECT a.*, i.method, i.version, p.day AS plan_day, p.topic AS plan_topic
        FROM chunk c JOIN item i ON i.chunk_id=c.id JOIN plan p ON p.id=i.plan_id
        JOIN attempt a ON a.item_id=i.id
        WHERE c.owner=? AND c.id=? AND a.owner=c.owner AND p.owner=c.owner
          AND i.method IN ('recall','initial_drill','remedial_drill')
          AND a.state='saved' AND a.submitted IS NOT NULL AND a.assessment_id IS NULL
    """, (owner, chunk)).fetchall()


def lookup(db, owner, chunk, original, between_reads=None):
    """P07: find the pending candidate on the original plan; verify training facts separately."""
    if db.execute("SELECT 1 FROM chunk WHERE id=? AND owner=?", (chunk, owner)).fetchone() is None:
        return 404, None
    for read in range(2):
        rows = candidates(db, owner, chunk)
        if not rows:
            return 200, None
        if len(rows) != 1:
            return 503, None
        a = rows[0]
        if read == 0 and between_reads is not None:
            between_reads()
        job = db.execute("SELECT * FROM job WHERE record_id=?", (a["record_id"],)).fetchone()
        if original is None or job is None:
            return 503, None
        if (a["owner"], a["record_id"], a["item_id"], a["plan_day"], a["plan_topic"],
                a["day"], a["topic"], a["method"], a["version"], a["group_id"], a["question_id"],
                bool(a["seen_before"]), a["submitted"]) != (
                original.owner, original.record, original.task, original.plan_day, original.planning_topic,
                original.training_day, original.topic, original.method, original.version, original.group,
                original.question, original.seen_before, original.submitted):
            return 503, None
        if job["state"] == "succeeded":
            continue
        if job["state"] not in STATES or db.execute(
                "SELECT 1 FROM assessment WHERE record_id=?", (original.record,)).fetchone():
            return 503, None
        return 200, {"recordId": str(original.record), "jobState": job["state"]}
    return 503, None


def history(db, owner, topic="all"):
    """P09 uses the actual topic; P07 activity history uses only adopted activity."""
    sql = "SELECT record_id FROM attempt WHERE owner=? AND state IN ('saved','adopted')"
    params = [owner]
    if topic is None:
        sql += " AND topic IS NULL"
    elif topic != "all":
        sql += " AND topic=?"
        params.append(topic)
    return [row[0] for row in db.execute(sql + " ORDER BY day DESC, record_id DESC", params)]


def page(db, owner, topic="all", between_reads=None):
    """P09: compare the original ordered rows and current training status; reread once."""
    for read in range(2):
        ids = history(db, owner, topic)
        items = [dict(db.execute("""
            SELECT record_id, item_id, day, topic, state FROM attempt WHERE record_id=?
        """, (record,)).fetchone()) for record in ids]
        if read == 0 and between_reads is not None:
            between_reads()
        for item in items:
            job = db.execute("SELECT state FROM job WHERE record_id=?", (item["record_id"],)).fetchone()
            if not job or (job[0] == "succeeded") != (item["state"] == "adopted"):
                break
            item["job"] = job[0]
        else:
            return 200, items
    return 503, None


def activities(db):
    return [r[0] for r in db.execute("SELECT record_id FROM activity WHERE chunk_id=23 ORDER BY day DESC, record_id DESC")]


def retry(db, record):
    with db:
        changed = db.execute("""
            UPDATE job SET state='queued', lease=NULL WHERE record_id=? AND state='failed'
        """, (record,)).rowcount
    job = db.execute("SELECT state FROM job WHERE record_id=?", (record,)).fetchone()
    if job is None:
        return 409, None, 0
    state, = job
    if state == "succeeded":
        return 200, state, 0
    return 202, state, changed


def claim(db, lease):
    with db:
        return db.execute("UPDATE job SET state='running',lease=? WHERE id=9 AND state='queued'",
                          (lease,)).rowcount


def adopt(db, lease, rollback=False, result="fluent"):
    # One controlled transaction: stale leases and replays write nothing.
    with db:
        current = db.execute("SELECT state,lease FROM job WHERE id=9 AND record_id=77").fetchone()
        if tuple(current) != ("running", lease):
            return False
        db.execute("INSERT INTO assessment VALUES (177,77,?)", (result,))
        if rollback:
            db.rollback()
            return False
        formal = int(result == "fluent")
        db.execute("INSERT INTO activity VALUES (77,23,7,?,?)", (formal, 7 if formal else None))
        if formal:
            assert db.execute("UPDATE chunk SET due=10, interval_days=3, level=2 WHERE id=23 AND due=7").rowcount == 1
        db.execute("UPDATE attempt SET state='adopted',assessment_id=177 WHERE record_id=77")
        db.execute("UPDATE job SET state='succeeded',lease=NULL WHERE id=9")
    return True


def record_view(db, record):
    row = db.execute("""
        SELECT a.*, j.state AS job_state, j.stage, m.turn_id, m.duration, e.result
        FROM attempt a LEFT JOIN job j ON j.record_id=a.record_id
        LEFT JOIN assessment e ON e.id=a.assessment_id JOIN media m ON m.record_id=a.record_id
        WHERE a.record_id=?
    """, (record,)).fetchone()
    return {"recordId": str(record), "state": "saved", "jobState": row["job_state"],
            "questionId": str(row["question_id"]), "turnId": str(row["turn_id"]),
            "trainingDate": row["day"], "actualDurationMs": row["duration"],
            "sentences": [] if row["stage"] == "transcribe" and not row["result"] else ["fixture"],
            "assessment": row["result"]}


def access(db, original, endpoint, session="new", csrf=True, origin=True, readable=True,
           record=RECORD, turn=TURN, head=False, part=None):
    """Model a fresh permission check for every call, including a stale link or media URL."""
    if session == "revoked":
        return 401, None
    if not origin or (endpoint == "retry" and not csrf):
        return 403, None
    owner = OWNER if session == "new" else OTHER
    if endpoint == "history":
        return page(db, owner)
    if endpoint in ("chunk", "duplicate_favorite"):
        return lookup(db, owner, CHUNK, original)
    if not db.execute("SELECT 1 FROM attempt WHERE record_id=? AND owner=?", (record, owner)).fetchone():
        return 404, None
    if endpoint == "record":
        return 200, record_view(db, record)
    if endpoint == "effects":
        rows = db.execute("SELECT formal, day, due_before FROM activity WHERE record_id=?", (record,))
        changes = [dict(row) for row in rows]
        return 200, {"adopted": bool(changes), "chunkEffects": changes}
    if endpoint == "question":
        q = db.execute("SELECT * FROM question WHERE id=?", (original.question,)).fetchone()
        records = db.execute("SELECT record_id FROM attempt WHERE owner=? AND question_id=? ORDER BY record_id",
                             (owner, q["id"]))
        return 200, {"submittedRecordIds": [str(r[0]) for r in records],
                     "referenceOpen": q["opened"] is not None, "opened": q["opened"]}
    if endpoint == "audio":
        media = db.execute("SELECT wav FROM media WHERE record_id=? AND turn_id=?", (record, turn)).fetchone()
        if media is None:
            return 404, None
        if not readable:
            return 503, None
        if head:
            return 200, b""
        if part is not None:
            return 206, media[0][part]
        return 200, media[0]
    assert endpoint == "retry"
    if not readable:
        return 503, None
    status, state, changed = retry(db, record)
    if status == 200:
        return 200, record_view(db, record)
    return status, state, changed


def facts(db):
    """Original allocation, consumption, identity, question, audio and submission facts."""
    return tuple(tuple(tuple(row) for row in db.execute(sql)) for sql in (
        "SELECT * FROM plan ORDER BY id", "SELECT * FROM item ORDER BY id",
        "SELECT record_id,owner,item_id,day,topic,submitted,group_id,question_id,seen_before FROM attempt",
        "SELECT id,record_id FROM job", "SELECT * FROM question", "SELECT * FROM media"))


def effects(db):
    return tuple(db.execute("""
        SELECT c.level,c.interval_days,c.due,
        (SELECT COUNT(*) FROM assessment WHERE record_id=77),
        (SELECT COUNT(*) FROM activity WHERE record_id=77),
        (SELECT COUNT(*) FROM activity WHERE chunk_id=23 AND formal=1)
        FROM chunk c WHERE id=23
    """).fetchone())


def state_matrix():
    for method, state, plan in product(METHODS, STATES, (False, True)):
        db, original = make_case(method, state, plan)
        with closing(db):
            ref = None if state == "succeeded" else {"recordId": "77", "jobState": state}
            assert lookup(db, OWNER, CHUNK, original) == (200, ref)
            assert history(db, OWNER)[0] == RECORD
            assert (RECORD in activities(db)) == (ref is None)
            assert (record_view(db, RECORD)["assessment"] is not None) == (ref is None)
            assert retry(db, RECORD) == (
                200 if state == "succeeded" else 202, "queued" if state == "failed" else state,
                int(state == "failed"))
            assert retry(db, RECORD)[2] == 0
            assert db.execute("SELECT COUNT(*) FROM plan WHERE day=8").fetchone()[0] == int(plan)
            if ref is None:
                assert effects(db)[-1] == 0
                assert db.execute("SELECT due FROM chunk WHERE id=23").fetchone()[0] == (
                    None if method == "initial_drill" else 7)


def pending_detail(db, original):
    status, ref = lookup(db, OWNER, CHUNK, original)
    assert status == 200 and ref is not None
    due = db.execute("SELECT due FROM chunk WHERE id=23").fetchone()[0]
    return {"answerRecovery": ref, "canDrill": False, "canReview": False, "nextReviewDate": due,
            "blockedReason": "another_attempt_pending", "recent": activities(db)[:10]}


def today(db):
    # Only the one-chunk PL62 fixture, or its variant with a published unrelated item.
    if db.execute("SELECT 1 FROM plan WHERE owner=11 AND day=8").fetchone():
        return "published"
    if candidates(db, OWNER, CHUNK):
        return "waiting_analysis"
    return "empty"


def cross_day():
    for stage, plan in product(("transcribe", "evaluate"), (False, True)):
        db, original = make_case(day8_plan=plan, stage=stage)
        with closing(db):
            before = facts(db)
            assert effects(db) == (1, 1, 7, 0, 0, 0)
            assert access(db, original, "effects") == (200, {"adopted": False, "chunkEffects": []})
            assert activities(db) == [76, 75]
            assert db.execute("SELECT used FROM item WHERE id=70").fetchone()[0] == 1
            assert access(db, original, "chunk") == (200, {"recordId": "77", "jobState": "failed"})
            assert access(db, original, "duplicate_favorite") == access(db, original, "chunk")
            assert pending_detail(db, original) == {
                "answerRecovery": {"recordId": "77", "jobState": "failed"}, "canDrill": False,
                "canReview": False, "nextReviewDate": 7, "blockedReason": "another_attempt_pending", "recent": [76, 75]}
            assert history(db, OWNER) == history(db, OWNER, None) == [77, 76, 75]
            assert not history(db, OWNER, 3)
            assert db.execute("SELECT COUNT(*) FROM plan WHERE day=8").fetchone()[0] == int(plan)
            if not plan:
                assert db.execute("SELECT COUNT(*) FROM chunk WHERE owner=11").fetchone()[0] == 1
                assert today(db) == "waiting_analysis"
            p07 = int(access(db, original, "chunk")[1]["recordId"])
            row = access(db, original, "history")[1][0]
            assert row == dict(record_id=77, item_id=70, day=7, topic=None, state="saved", job="failed")
            p09 = row["record_id"]
            assert p07 == p09 == RECORD
            for record in (p07, p09):
                status, view = access(db, original, "record", record=record)
                assert status == 200 and view["state"] == "saved" and view["jobState"] == "failed"
                assert view["assessment"] is None and view["trainingDate"] == 7
                assert view["questionId"] == "61" and view["turnId"] == "81"
                assert view["actualDurationMs"] == original.duration_ms == 20000
                if stage == "transcribe":
                    assert view["sentences"] == []
                assert access(db, original, "question", record=record) == (
                    200, {"submittedRecordIds": ["77"], "referenceOpen": True, "opened": original.submitted})
                assert access(db, original, "audio", record=record, readable=False) == (503, None)
                status, data = access(db, original, "audio", record=record)
                assert status == 200 and data == AUDIO
                with wave.open(BytesIO(data)) as wav:
                    assert wav.getnframes() == 20 * wav.getframerate()
            assert facts(db) == before and effects(db) == (1, 1, 7, 0, 0, 0)
            # Lose the first response, reload the original and repeat the request.
            assert access(db, original, "retry") == (202, "queued", 1)
            assert access(db, original, "record")[1]["jobState"] == "queued"
            assert access(db, original, "retry") == (202, "queued", 0)
            assert claim(db, "first") == 1
            assert access(db, original, "retry") == (202, "running", 0)
            assert not adopt(db, "first", rollback=True)
            assert effects(db) == (1, 1, 7, 0, 0, 0) and facts(db) == before
            with db:
                db.execute("UPDATE job SET state='failed', lease=NULL WHERE id=9 AND lease='first'")
            assert access(db, original, "record")[1]["jobState"] == "failed"
            assert access(db, original, "retry") == (202, "queued", 1)
            assert claim(db, "second") == 1 and not adopt(db, "first")
            assert adopt(db, "second") and not adopt(db, "second")
            assert access(db, original, "retry") == (200, record_view(db, RECORD))
            assert access(db, original, "record")[1]["assessment"] == "fluent"
            assert today(db) == ("published" if plan else "empty")
            assert access(db, original, "chunk") == (200, None)
            assert activities(db) == history(db, OWNER) == [77, 76, 75]
            assert page(db, OWNER)[1][0] == dict(row, state="adopted", job="succeeded")
            assert facts(db) == before
            chunk = learning["Chunk"]()
            chunk.drill(6)
            assert chunk.review(original.training_day, "fluent")
            assert chunk.formal == [(7, "fluent")]
            assert (chunk.level, chunk.interval, chunk.due) == (2, 3, 10)
            assert effects(db) == (chunk.level, chunk.interval, chunk.due, 1, 1, 1)
            assert access(db, original, "effects") == (200, {
                "adopted": True, "chunkEffects": [dict(formal=1, day=7, due_before=7)]})
            assert tuple(db.execute("SELECT day,due_before FROM activity WHERE record_id=77").fetchone()) == (7, 7)


def permissions():
    db, original = make_case()
    with closing(db):
        before = facts(db)
        for endpoint in ("chunk", "history", "record", "question", "audio", "effects", "retry"):
            assert access(db, original, endpoint, session="revoked") == (401, None)
            expected = (200, []) if endpoint == "history" else (404, None)
            assert access(db, original, endpoint, session="other") == expected
        for session, status in (("revoked", 401), ("other", 404)):
            assert access(db, original, "audio", session=session, head=True) == (status, None)
            assert access(db, original, "audio", session=session, part=slice(8, 24)) == (status, None)
        assert access(db, original, "retry", csrf=False) == (403, None)
        assert access(db, original, "retry", origin=False) == (403, None)
        assert access(db, original, "retry", readable=False) == (503, None)
        assert access(db, original, "audio", turn=82) == (404, None)
        assert access(db, original, "audio", head=True) == (200, b"")
        assert access(db, original, "audio", part=slice(8, 24)) == (206, AUDIO[8:24])
        assert facts(db) == before and effects(db) == (1, 1, 7, 0, 0, 0)
        assert record_view(db, RECORD)["jobState"] == "failed"


def lookup_interleavings():
    for entry in ("P07", "P09"):
        db, original = make_case(state="running")
        with closing(db):
            def finish():
                assert adopt(db, "old")

            if entry == "P07":
                assert lookup(db, OWNER, CHUNK, original, between_reads=finish) == (200, None)
            else:
                status, items = page(db, OWNER, between_reads=finish)
                assert status == 200 and [r["record_id"] for r in items] == [77, 76, 75]
                assert items[0]["job"] == "succeeded" and items[0]["state"] == "adopted"
            assert activities(db) == [77, 76, 75]
            assert history(db, OWNER) == [77, 76, 75]
            assert effects(db) == (2, 3, 10, 1, 1, 1)
            assert access(db, original, "retry") == (200, record_view(db, RECORD))
    db, original = make_case()
    with closing(db):
        assert lookup(db, OWNER, CHUNK, None) == (503, None)
        conflicts = dict(owner=OTHER, record=78, task=71, plan_day=8, planning_topic=3,
                         training_day=8, topic=3, method="remedial_drill", version=2, group=62,
                         question=63, seen_before=True, submitted="wrong")
        for key, value in conflicts.items():
            assert lookup(db, OWNER, CHUNK, replace(original, **{key: value})) == (503, None)
        db.execute("UPDATE job SET state='succeeded' WHERE id=9")
        assert lookup(db, OWNER, CHUNK, original) == (503, None)
        db.execute("DELETE FROM job WHERE id=9")
        assert lookup(db, OWNER, CHUNK, original) == (503, None)
        assert access(db, original, "retry") == (409, None, 0)
        db.execute("INSERT INTO job VALUES (9,77,'failed','evaluate',NULL)")
        db.execute("INSERT INTO attempt VALUES (78,11,70,7,NULL,'saved','d7b',60,61,1,NULL)")
        assert lookup(db, OWNER, CHUNK, original) == (503, None)


def scope():
    db, original = make_case(day8_plan=True)
    with closing(db):
        assert lookup(db, OWNER, 24, original) == (200, None)
        assert lookup(db, OWNER, 25, original) == (404, None)
        db.execute("UPDATE item SET method='transfer' WHERE id=70")
        assert lookup(db, OWNER, CHUNK, original) == (200, None)
        db.execute("UPDATE item SET method='recall' WHERE id=70")
        db.execute("UPDATE attempt SET state='prepared', submitted=NULL WHERE record_id=77")
        assert lookup(db, OWNER, CHUNK, original) == (200, None)
    db, original = make_case(state="succeeded")
    with closing(db):
        assert lookup(db, OWNER, CHUNK, original) == (200, None)
        assert effects(db) == (1, 1, 7, 1, 1, 0)
        assert access(db, original, "retry") == (200, record_view(db, RECORD))
        assert record_view(db, RECORD)["assessment"] == "unverified"


def same_question():
    group = drill["Group"]()
    item = group.allocate(7, 20)
    first, second = drill["timestamp"](7), drill["timestamp"](7, 1)
    assert group.submit(item.task, "A", "76", "wav-a", first) == "saved"
    assert group.adopt("76", "incorrect") == "incorrect"
    assert group.submit(item.task, "A", "77", "wav-b", second) == "saved"
    group.records["77"] = replace(group.records["77"], result="failed")
    assert group.adopt("77", "correct") == "failed"
    assert group.progress() == (2, 1, 0)
    db, original = make_case("initial_drill", day8_plan=True, topic=3, stage="evaluate")
    with closing(db):
        original = replace(original, seen_before=True, submitted=second.isoformat())
        with db:
            db.execute("UPDATE item SET used=2 WHERE id=70")
            db.execute("UPDATE attempt SET seen_before=1, submitted=? WHERE record_id=77",
                       (original.submitted,))
            db.execute("UPDATE question SET opened=? WHERE id=61", (first.isoformat(),))
            db.execute("INSERT INTO attempt VALUES (76,11,70,7,3,'adopted',?,60,61,0,176)",
                       (first.isoformat(),))
            db.execute("INSERT INTO assessment VALUES (176,76,'incorrect')")
            db.execute("INSERT INTO activity VALUES (76,23,7,0,NULL)")
            db.execute("INSERT INTO job VALUES (8,76,'succeeded','evaluate',NULL)")
            # Freeze the closed topic's evidence before the late adoption.
            db.execute("CREATE TABLE report_basis AS SELECT * FROM activity")
        before = facts(db)
        assert history(db, OWNER, 3) == history(db, OWNER) == [77, 76]
        assert history(db, OWNER, None) == []
        assert activities(db) == [76]
        assert access(db, original, "chunk") == (200, {"recordId": "77", "jobState": "failed"})
        assert access(db, original, "question") == (
            200, {"submittedRecordIds": ["76", "77"], "referenceOpen": True, "opened": first.isoformat()})
        assert retry(db, 76) == (200, "succeeded", 0)
        assert access(db, original, "retry") == (202, "queued", 1)
        group.records["77"] = replace(group.records["77"], result="queued")
        assert claim(db, "new") == 1
        result = group.adopt("77", "correct")
        assert result == "correct_after_reference" and adopt(db, "new", result=result)
        assert group.progress() == (2, 1, 0) and group.due_day is None
        assert group.opened["A"] == first and group.records["77"].seen_before
        assert facts(db) == before and effects(db) == (0, 0, None, 1, 1, 0)
        assert activities(db) == [77, 76] and lookup(db, OWNER, CHUNK, original) == (200, None)
        assert history(db, OWNER, 3) == [77, 76] and not history(db, OWNER, None)
        assert [r[0] for r in db.execute("SELECT record_id FROM report_basis")] == [76]


if __name__ == "__main__":
    state_matrix()
    print("TR60-62 / PL62-64: 3 methods x 4 states x 2 day-8 plan variants = 24 projections")
    cross_day()
    print("P07/P09: 2 failure stages x 2 plan variants; original 77, 20 s, 1 unit, 1 adoption, day 7 -> 10")
    permissions()
    print("Session, owner, origin, CSRF, HEAD, Range, audio availability and turn checks passed")
    lookup_interleavings()
    scope()
    print("Read interleaving, 12 identity mismatches, missing job, duplicate candidates and exclusions passed")
    same_question()
    print("Same question: 76 + 77, progress (2, 1, 0); original topic, report basis and allocation retained")

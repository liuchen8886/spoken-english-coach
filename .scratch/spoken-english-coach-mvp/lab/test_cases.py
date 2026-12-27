"""No services, credentials or audio. Checks on known test vectors only."""
import json
import unittest

import cases as c
from run import projection


def facts(key):
    return json.loads(c.CASES[key]["messages"][-1]["content"])


def positive(key):
    return json.loads(c.CASES[key]["fixture"])


def changed(key, path, replacement):
    doc = positive(key)
    parent = doc
    for item in path[:-1]:
        parent = parent[item]
    parent[path[-1]] = replacement
    return c.check(key, c.encode(doc))


class TextSamples(unittest.TestCase):
    def test_corpus(self):
        self.assertEqual(len(c.CASES), 37)
        self.assertEqual({k for k, v in c.CASES.items() if v["group"] == "C"},
                         set(c.ROLE_IDS) | {"card", "chunk", "drill"})
        for key, case in c.CASES.items():
            with self.subTest(case=key):
                self.assertEqual(c.check(key, case["fixture"]), [])
                self.assertTrue(c.check(key, ""))
                self.assertEqual([m["role"] for m in case["messages"]], ["system", "user"])
                self.assertNotIn("fixture", facts(key))
                self.assertNotIn("expected", facts(key))
                self.assertNotIn("https:", c.encode(case["messages"]))

    def test_roles(self):
        for key in c.ROLE_IDS:
            self.assertEqual(set(facts(key)), {"played", "confirmed", "long_silence"})
            for target in (c.B, c.C, c.D):
                self.assertNotIn(target, c.encode(c.CASES[key]["messages"]))
        self.assertTrue(c.check("answer", "You can say 'I ran into a problem.' Ready?"))
        self.assertTrue(c.check("rephrase", c.QUESTION))
        self.assertTrue(c.check("followup", "这次上线了吗?"))
        self.assertFalse(c.check("rephrase", "Which part of the release was hard for you?"))

    def test_premature_references(self):
        self.assertTrue(changed("card", ["goal"], "Did you run into a problem?"))
        self.assertTrue(changed("chunk", ["chunk"], "owned the deployment"))
        self.assertTrue(changed("drill", ["prompt"], "请用 run into a problem 回答"))

    def test_unsupported_feedback(self):
        self.assertTrue(changed("J02", ["focus", 0, "quote"], "I checked the log."))
        self.assertTrue(changed("J02", ["focus", 0, "ref"], "l2"))
        self.assertTrue(changed("J02", ["dimensions", "流畅性"], "l3 在 85 秒停顿"))
        self.assertTrue(changed("J04", ["dimensions", "连贯性"], "比以前好"))
        self.assertTrue(changed("J04", ["chunks", "B", "refs"], ["n2"]))
        self.assertTrue(changed("J04", ["chunks", "C", "label"], "流畅使用"))
        self.assertTrue(changed("J04", ["nextDay"], 10))

    def test_j04_day_seven_projection(self):
        result = projection("J04", c.CASES["J04"]["fixture"])
        expected = c.CASES["J04"]["expected"]
        self.assertEqual(result["formal_delta"], expected["formalDelta"])
        self.assertEqual(positive("J04")["goal"], expected["goal"])
        columns = ("actual", "independent", "natural", "credit", "next_day",
                   "interval", "level", "pending")
        for code in "BCD":
            self.assertEqual(result["items"][code], dict(zip(columns, expected[code])))
        invalid = positive("J04")
        invalid["chunks"]["C"]["label"] = "流畅使用"
        self.assertIsNone(projection("J04", c.encode(invalid)))

    def test_t08_control_and_range(self):
        for key, suffix, label, counts in [
                ("before", "", "流畅使用", (1, 1, 1)),
                ("after", " run into a problem", "提示后使用", (1, 0, 0)),
                ("mid", " run", "待核实", (1, None, 0))]:
            name = "T08-" + key
            packet = facts(name)
            self.assertEqual(packet["played"], c.PREFIX + suffix)
            self.assertEqual(packet["turns"]["u1"], c.RESPONSE)
            self.assertEqual(packet["tailUnknown"], key == "mid")
            self.assertEqual(positive(name)["chunks"]["B"]["label"], label)
            self.assertEqual(c.CASES[name]["expected"],
                             dict(zip(("uses", "independent", "credit"), counts)))
        self.assertTrue(changed("T08-after", ["chunks", "B", "label"], "流畅使用"))
        self.assertTrue(changed("T08-mid", ["chunks", "B", "label"], "提示后使用"))
        self.assertTrue(changed("T08-four", ["chunks", "B", "refs"], ["r1"] * 4))
        for key in ("T08-no-chance", "T08-incomplete"):
            self.assertTrue(changed(key, ["chunks", "B", "label"], "本次未观察到"))
        for key in ("T08-daily", "T08-outside"):
            self.assertNotIn("selected", facts(key))
            self.assertTrue(changed(key, ["chunks"], {}))

    def test_short_answer_and_partial_evidence(self):
        for key in ("T06-seen", "T07-alt", "T07-hard"):
            self.assertTrue(changed(key, ["label"], "流畅使用"))
        self.assertTrue(changed("T07-stop", ["label"], "未能调取"))
        self.assertTrue(changed("T04-no-audio", ["fluency"], "可核实"))
        for key in ("T04-left", "T04-network"):
            self.assertTrue(changed(key, ["chunks", "D", "refs"], ["u2"]))
        self.assertTrue(c.check("T04-both", ""))
        self.assertTrue(changed("T09-fragment", ["goal"], "未达成"))
        self.assertTrue(changed("T09-unmet", ["goal"], "待核实"))

    def test_interval_examples(self):
        intervals = (1, 3, 7, 14, 30, 60)
        for key, day, old, due in [
                ("T07-fluent", 7, 1, 10), ("T07-fluent", 7, 60, 67),
                ("T07-hard", 7, 7, 10), ("T07-hard", 7, 1, 8),
                ("T07-wrong", 10, 3, 11), ("T07-forgot", 7, 1, 8)]:
            label = positive(key)["label"]
            if label in ("流畅使用", "困难使用"):
                step = 1 if label == "流畅使用" else -1
                new = intervals[min(5, max(0, intervals.index(old) + step))]
            else:
                self.assertIn(label, ("使用错误", "未能调取"))
                new = 1
            self.assertEqual(day + new, due)

    def test_frozen_report(self):
        counts = facts("J06")["counts"]
        self.assertEqual(counts, positive("J06")["counts"])
        self.assertEqual((counts["single"], counts["credit"], counts["formal"]), (9, 1, 10))
        self.assertEqual(c.CREDITS, ((7, "D"),))
        self.assertEqual(counts["actualSeconds"], 4061 + 81 + 92)
        self.assertTrue(changed("J06", ["counts", "formal"], 11))
        self.assertTrue(changed("J06", ["counts", "credit"], True))
        self.assertTrue(changed("J06", ["goals", "项目", "refs"], ["p1", "p7"]))
        self.assertTrue(changed("J06", ["last"], ["r1", "r2", "r3", "r3"]))
        self.assertTrue(changed("T09", ["goals", "方案", "status"], "未改善"))
        self.assertTrue(changed("T09", ["goals", "自介", "refs"], ["a3", "a8"]))

    def test_malformed_responses(self):
        for output in ('{"a": 1, "a": 2}', "42", "null", "{}", "[]"):
            self.assertTrue(c.check("J06", output))
        self.assertTrue(changed("J02", ["focus", 0, "ref"], []))
        self.assertTrue(changed("J04", ["dimensions"], None))


if __name__ == "__main__":
    unittest.main()

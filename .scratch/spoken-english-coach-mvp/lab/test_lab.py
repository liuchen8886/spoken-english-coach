"""Regression checks. No API key, HTTPS, devices or model calls."""
import json
import tempfile
import time
import unittest
from pathlib import Path
from unittest.mock import patch

import gateway as g
import run
from trials import execute, matrix, payload, policy_tests, recovery


class SSE(list):
    status = 200
    def getheader(self, name, default):
        return 'text/event-stream; charset=utf-8'


def raw(text='', stop=False, **fields):
    delta = {'content': text}
    if 'extra' in fields:
        delta.update(fields.pop('extra'))
    event = {'model': g.MODEL, 'choices': [{'delta': delta, 'finish_reason': 'stop' if stop else None}]}
    return b'data: ' + g.encode({**event, **fields}) + b'\n'


class LabTests(unittest.TestCase):
    def test_manifest(self):
        run.verify_corpus()
        pairs = list(run.schedule('AB'))
        self.assertEqual([r for r,c,_ in pairs if c=='J04'],list('ABBA'))
        self.assertEqual(len(pairs),16)
        self.assertEqual(len(list(matrix())),71)

    def test_public_mapping_fails_closed(self):
        html = '<tr>模型 deepseek-flash pro</tr><tr>模型版本 DeepSeek-V4.1-Flash-1214 pro</tr>'
        self.assertEqual(g.mapping(html), g.VERSION)
        with self.assertRaises(g.Blocked):
            g.mapping(html.replace('1214','1215'))

    def test_scope(self):
        with patch.object(g.http.client, 'HTTPSConnection', side_effect=AssertionError):
            rows = policy_tests()
            self.assertEqual(len(rows),15)
            self.assertEqual(sum(row['received'] for row in rows),0)
            body=payload('J04')
            token=g.Permit(body)
            with self.assertRaises(g.Blocked):
                token.take(dict(body, temperature=.7))
            with self.assertRaises(g.Blocked):
                token.take(body)

    def test_network_allowlist_before_auth(self):
        # A modified message cannot reach the HTTPS client, even if called "fiction".
        dummy = g.Official.__new__(g.Official)
        dummy.allowed = json.loads((g.HERE/'approved.json').read_text())
        with patch.object(g.http.client, 'HTTPSConnection', side_effect=AssertionError):
            with self.assertRaisesRegex(g.Blocked, 'not_approved'):
                dummy.open('J06',g.encode(payload('J04')),30)
            with self.assertRaisesRegex(g.Blocked, 'not_approved'):
                dummy.open('J06',g.encode(dict(payload('J06'),tools=[])),30)

    def test_missing_or_public_key(self):
        with tempfile.TemporaryDirectory() as temp:
            p=Path(temp)/'key'
            with patch.object(g,'KEYFILE',p), patch.dict(g.os.environ,{},clear=True):
                with self.assertRaisesRegex(g.Blocked,'missing_key'):
                    g.credential()
                p.touch()
                p.chmod(0o644)
                with self.assertRaisesRegex(g.Blocked,'private_key_file_required'):
                    g.credential()

    def test_sse(self):
        stats={}
        usage=dict(prompt_tokens=110,prompt_cache_hit_tokens=100,prompt_cache_miss_tokens=10,
                   completion_tokens=20)
        result=list(g.stream(SSE([b': keep-alive',b'',raw('Hello?'),raw(stop=True,usage=usage),
                                  b'data: [DONE]']), stats, time.monotonic()+3))
        self.assertEqual(len(result),2)
        self.assertEqual(g.estimate(stats['usage']),[.000092,.000184])
        self.assertIsNone(g.estimate(dict(usage,prompt_tokens=100)))
        self.assertIsNone(g.estimate(None))

    def test_unexpected_responses(self):
        for bad in ([raw('incomplete')],[raw(),b'data: [DONE]'],[raw(model='another')],
                    [raw(extra={'reasoning_content':'unexpected'})],
                    [raw(extra={'tool_calls':[{}]})],[raw(choices=[])],
                    [raw(system_fingerprint='a'),raw(system_fingerprint='b')]):
            with self.assertRaises(g.Blocked):
                list(g.stream(SSE(bad), {}, time.monotonic()+1))

    def test_counterexamples(self):
        for key, chunks in [('answer', ['You can say ', 'that you fixed it. OK?']),
                            ('J06',[run.CASES['J06']['fixture'].replace('"formal":10','"formal":11')]),
                            ('J04',[run.CASES['J04']['fixture'].replace('本次未观察到','流畅使用')])]:
            row, text = execute('A',key,chunks=chunks)
            self.assertEqual(row['status'],'ok')
            self.assertTrue(row['issues'])
            self.assertNotIn('sentence_ms',row)
            self.assertIsNone(run.projection(key,text))

    def test_recovery(self):
        for case, fault in [('T07-fluent','slow'),('J06','cut')]:
            job = recovery('A',case,fault)
            self.assertEqual(sum(job['writes'].values()),1)

    def test_j04(self):
        outcome = run.projection('J04',run.CASES['J04']['fixture'])
        self.assertEqual(outcome['formal_delta'],1)
        for key in 'BCD':
            values = outcome['items'][key]
            self.assertEqual([values[name] for name in ('actual','independent','natural',
                'credit','next_day','interval','level','pending')],run.CASES['J04']['expected'][key])


if __name__ == '__main__':
    unittest.main()

"""F 前置检查的离线测试。不访问网络、设备、NAS 或密钥值。"""
import json
import tempfile
import unittest
from pathlib import Path

from f import preflight


class FPreflightTests(unittest.TestCase):
    def test_matrix_is_six_sessions_and_39_minutes(self):
        plan = preflight.matrix_summary()
        self.assertEqual(plan['session_count'], 6)
        self.assertEqual(plan['call_minutes'], 39)
        self.assertEqual(plan['recovery_count'], 5)
        self.assertEqual(len(plan['observations']), 10)
        by_id = {row['id']: row for row in plan['sessions']}
        self.assertIn('缺必答信息直至预算归零', by_id['F02']['special_requirements'])
        self.assertIn('与 F04 同时进行', by_id['F03']['special_requirements'])

    def test_runtime_scan_ignores_design_prototypes(self):
        with tempfile.TemporaryDirectory() as temp:
            root = Path(temp)
            (root / 'prototype-mvp').mkdir()
            (root / 'prototype-mvp' / 'index.html').write_text('demo')
            self.assertEqual(preflight.scan_runtime(root), [])
            (root / 'backend').mkdir()
            (root / 'backend' / 'main.py').write_text('app')
            self.assertEqual(preflight.scan_runtime(root), ['backend/main.py'])

    def test_credentials_report_names_not_secret_values(self):
        with tempfile.TemporaryDirectory() as temp:
            path = Path(temp) / 'keys.json'
            secret = 'must-not-appear-in-output'
            data = {
                'deepseek': {'apikey': secret},
                'tingwu': {'appkey': secret},
                'ali_access_key_id': secret,
                'ali_access_key_secret': secret,
                'dashscope': {'apikey': secret},
            }
            path.write_text(json.dumps(data))
            path.chmod(0o600)
            result = preflight.credential_presence(path)
            self.assertEqual(result['status'], 'available')
            self.assertNotIn(secret, json.dumps(result, ensure_ascii=False))

    def test_url_sanitizing_removes_query_and_rejects_userinfo(self):
        shown = preflight.sanitize_url('https://app.example.test/ws?token=hidden')
        self.assertEqual(shown, 'https://app.example.test/ws')
        with self.assertRaises(ValueError):
            preflight.sanitize_url('https://user:pass@app.example.test/')


if __name__ == '__main__':
    unittest.main()

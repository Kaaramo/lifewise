import json
import sys
import unittest
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from run_pipeline_hybrid import execute

CASES = {c['id']:c for c in json.loads((Path(__file__).resolve().parents[1]/'scenarios.json').read_text(encoding='utf-8'))}

class TestHybridPipeline(unittest.TestCase):
    def test_no_alert_does_not_call_slm(self):
        result = execute(CASES['S01'], 'unreachable-model')
        self.assertEqual(result['decision']['decision'], 'no_alert')
        self.assertFalse(result['slm_called'])
        self.assertFalse(result['notification_simulated'])

    def test_alert_without_model_has_fallback_message(self):
        result = execute(CASES['S04'])
        self.assertEqual(result['decision']['decision'], 'verification_recommended')
        self.assertIn('portefeuille', result['decision']['message'])
        self.assertFalse(result['slm_called'])
        self.assertTrue(result['notification_simulated'])

    def test_inference_error_without_model(self):
        result = execute(CASES['S06'])
        self.assertEqual(result['decision']['decision'], 'insufficient_evidence')
        self.assertFalse(result['notification_simulated'])

if __name__ == '__main__':
    unittest.main()

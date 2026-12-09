import unittest,json,sys
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT))
from run_pipeline import execute

class PipelineTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.cases={c['id']:c for c in json.loads((ROOT/'scenarios.json').read_text(encoding='utf-8'))}
    def test_alert_simulated(self):
        v=execute(self.cases['S04'])
        self.assertTrue(v['notification_simulated'])
        self.assertEqual(v['decision']['item'],'wallet')
    def test_no_departure_no_alert(self):
        v=execute(self.cases['S01'])
        self.assertFalse(v['notification_simulated'])
    def test_vision_failure(self):
        v=execute(self.cases['S06'])
        self.assertEqual(v['decision']['decision'],'insufficient_evidence')
        self.assertFalse(v['notification_simulated'])

if __name__=='__main__':unittest.main()

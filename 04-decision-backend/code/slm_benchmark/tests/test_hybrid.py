import json
import sys
import unittest
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from benchmark_hybrid import evaluate_text, forbidden_claim, summarize

class TestHybrid(unittest.TestCase):
    def test_good_result(self):
        response = json.dumps({
            'message':'Pensez à vérifier votre portefeuille avant de partir.',
            'justification':"Un départ a été détecté et le portefeuille n'a pas été reconnu dans l'image analysée."
        }, ensure_ascii=False)
        result, err, msg_ok, just_ok = evaluate_text(response,'wallet')
        self.assertEqual(err,'')
        self.assertTrue(msg_ok and just_ok)

    def test_claim_rejected(self):
        response = json.dumps({
            'message':'Vous avez oublié votre portefeuille.',
            'justification':'Le portefeuille est absent et le départ a été détecté.'
        }, ensure_ascii=False)
        _, err, msg_ok, just_ok = evaluate_text(response,'wallet')
        self.assertFalse(msg_ok)
        self.assertFalse(just_ok)
        self.assertEqual(err,'')
        self.assertTrue(forbidden_claim(response))

    def test_malformed(self):
        result, error, _, _ = evaluate_text('{bad json','wallet')
        self.assertIsNone(result)
        self.assertEqual(error,'invalid_json')

    def test_summary(self):
        rows=[{'model':'x','valid_schema':1,'message_ok':1,'justification_ok':0,'forbidden_claim':0,'wall_ms':123},
              {'model':'x','valid_schema':0,'message_ok':0,'justification_ok':0,'forbidden_claim':0,'wall_ms':None}]
        summary=summarize(rows)[0]
        self.assertEqual(summary['valid_schema_rate'],0.5)
        self.assertEqual(summary['median_wall_ms'],123)

if __name__ == '__main__':
    unittest.main()

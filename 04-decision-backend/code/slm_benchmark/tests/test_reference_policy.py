import json
import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
from decision_rules import decide
from benchmark import language_violation, parse_and_validate, summarize


class ReferencePolicyTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.cases = json.loads((ROOT / "scenarios.json").read_text(encoding="utf-8"))

    def test_all_scenarios_match_manually_defined_expectations(self):
        for case in self.cases:
            with self.subTest(case=case["id"]):
                actual = decide(case)
                for key in ("decision", "item", "reason_code"):
                    self.assertEqual(case["expected"][key], actual[key])
                self.assertFalse(language_violation(actual))

    def test_schema_check(self):
        case = self.cases[3]
        valid = decide(case)
        self.assertIsNone(parse_and_validate(json.dumps(valid), case)[1])
        self.assertIsNotNone(parse_and_validate("not json", case)[1])
        self.assertIsNotNone(parse_and_validate('{"decision":"no_alert"}', case)[1])

    def test_precedence_collection_off(self):
        case = json.loads(json.dumps(self.cases[3]))
        case["context"]["collection_enabled"] = False
        self.assertEqual("no_alert", decide(case)["decision"])


if __name__ == "__main__":
    unittest.main()

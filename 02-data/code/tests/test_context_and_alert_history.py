from contextlib import closing
from pathlib import Path
import sqlite3
import sys
from tempfile import TemporaryDirectory
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from alert_history import connect_history, correct_observation, record_response, record_trace
from backend_context import DATA_DIR, build_context, validate_message
from demo_context_and_alert_history import TRACE_PATH, demo_messages, read_json

EXAMPLES = DATA_DIR / "donnees/exemples-contexte"


class BackendContextTests(unittest.TestCase):
    def setUp(self):
        self.input = read_json(EXAMPLES / "backend_context_input.json")

    def test_example_matches_contract_and_trace(self):
        expected = read_json(EXAMPLES / "backend_context_example.json")
        validate_message(expected)
        self.assertEqual(build_context(**self.input), expected)
        self.assertEqual(demo_messages(), read_json(TRACE_PATH))

    def test_latest_recent_value_and_unavailable_sensors(self):
        door, motion, light = self.input["sensor_messages"]
        timestamp = "2026-11-27T08:31:07Z"
        self.input["sensor_messages"] = [
            door,
            {**door, "id": "msg_porte_recente", "timestamp": timestamp, "measured_at": timestamp, "value": "closed"},
            {**motion, "measured_at": "2026-11-27T08:30:36Z"},
            {**light, "measured_at": "2026-11-27T08:31:08Z"},
        ]
        context = build_context(**self.input)
        self.assertEqual([measurement["value"] for measurement in context["measurements"]], ["closed"])
        self.assertEqual(context["quality"]["sensors_available"], {"door": True, "motion": False, "luminosity": False})

    def test_rejected_image_and_agenda_window(self):
        appointment = self.input["agenda"][0]
        self.input.update(
            selected_image=None,
            rejected_images=[{"image_id": "img_0042_raw", "source": "phone", "reasons": ["blurred"]}],
            agenda=[
                {**appointment, "id": "hors_fenetre", "start": "2026-11-27T10:31:08Z"},
                appointment,
                {**appointment, "id": "passe", "start": "2026-11-27T08:31:06Z"},
            ],
        )
        context = build_context(**self.input)
        self.assertFalse(context["quality"]["image_usable"])
        self.assertIsNone(context["quality"]["selected_image_id"])
        self.assertEqual(context["quality"]["rejected_images"], self.input["rejected_images"])
        self.assertEqual(context["agenda"], [appointment])


class AlertHistoryTests(unittest.TestCase):
    def setUp(self):
        self.connection = connect_history(":memory:")
        self.addCleanup(self.connection.close)
        self.trace = demo_messages()

    def test_late_response_and_retries(self):
        *messages, response = self.trace
        record_trace(self.connection, reversed(messages))
        self.assertIsNone(self.connection.execute("SELECT DISTINCT action FROM alert_history").fetchone()[0])
        record_response(self.connection, response)
        record_response(self.connection, response)
        record_trace(self.connection, self.trace)

        rows = self.connection.execute(
            "SELECT observed_label, action FROM alert_history ORDER BY observed_label"
        ).fetchall()
        self.assertEqual([tuple(row) for row in rows], [("keys", "remind_5min"), ("phone", "remind_5min")])
        self.assertEqual(self.connection.execute("PRAGMA foreign_key_check").fetchall(), [])

    def test_observation_correction_survives_reimport(self):
        record_trace(self.connection, self.trace)
        correct_observation(self.connection, "msg_objets_vus", "keys", None)
        record_trace(self.connection, self.trace)

        row = self.connection.execute(
            """SELECT observed_label, reviewed_label, corrected, missing_objects_json
               FROM alert_history WHERE observed_label = 'keys'"""
        ).fetchone()
        self.assertEqual(tuple(row), ("keys", None, 1, '["wallet"]'))

    def test_invalid_reference_rolls_back_the_import(self):
        *messages, _ = self.trace
        messages[-1] = {**messages[-1], "observation_ids": ["observation_inconnue"]}
        with self.assertRaises(ValueError):
            record_trace(self.connection, messages)
        self.assertEqual(self.connection.execute("SELECT count(*) FROM receipts").fetchone()[0], 0)
        self.assertEqual(self.connection.execute("SELECT count(*) FROM events").fetchone()[0], 0)
        record_trace(self.connection, self.trace)

    def test_conflicting_response_is_rejected(self):
        record_trace(self.connection, self.trace)
        with self.assertRaises(ValueError):
            record_response(self.connection, {**self.trace[-1], "action": "ignore"})
        self.assertEqual(self.connection.execute("SELECT action FROM responses").fetchone()[0], "remind_5min")

    def test_database_is_created_and_foreign_keys_are_enabled(self):
        with TemporaryDirectory() as directory:
            path = Path(directory) / "history.sqlite"
            with closing(connect_history(path)) as database:
                self.assertEqual(database.execute("PRAGMA foreign_keys").fetchone()[0], 1)
                with self.assertRaises(sqlite3.IntegrityError), database:
                    database.execute("INSERT INTO selections VALUES (?, ?, ?)", ("missing", "image", "file.jpg"))
            with closing(connect_history(path)) as database:
                self.assertEqual(database.execute("PRAGMA integrity_check").fetchone()[0], "ok")
                values = dict(database.execute("SELECT key, value_json FROM settings").fetchall())
                self.assertEqual(values["collection_active"], "false")


if __name__ == "__main__":
    unittest.main()

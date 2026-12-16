"""Réponse « Je l'ai » (confirm) et migration des bases créées avant elle (16/12/2026)."""
from __future__ import annotations

import sqlite3
import sys
from pathlib import Path

CODE_DIR = Path(__file__).resolve().parents[2]
if str(CODE_DIR) not in sys.path:
    sys.path.insert(0, str(CODE_DIR))

from api.database import Database  # noqa: E402
from api.tests.test_api_s3 import _make_test_client  # noqa: E402

DECISION = {
    "event_id": "evt-confirm-1",
    "context": {
        "collection_enabled": True,
        "departure_detected": True,
        "image_usable": True,
        "expected_items": ["keys"],
    },
    "vision": {"status": "success", "evaluated_labels": ["keys"], "objects": []},
}


def test_confirm_ferme_l_alerte_sans_rappel(tmp_path: Path) -> None:
    client, _ = _make_test_client(tmp_path, [])
    alert_id = client.post("/api/v1/decisions", json=DECISION).json()["alert_id"]

    reponse = client.post(f"/api/v1/alerts/{alert_id}/responses", json={"action": "confirm", "response_id": "rsp-c1"})
    assert reponse.status_code == 200
    corps = reponse.json()
    assert corps["canonical_action"] == "confirm"
    assert corps["status"] == "confirmed"
    assert corps["remind_at"] is None

    assert client.get("/api/v1/alerts?status=pending").json()["count"] == 0
    assert client.get("/api/v1/alerts?status=confirmed").json()["count"] == 1
    assert client.post("/api/v1/reminders/dispatch").json()["dispatched_count"] == 0

    rejeu = client.post(f"/api/v1/alerts/{alert_id}/responses", json={"action": "confirm", "response_id": "rsp-c1"})
    assert rejeu.json()["idempotent_replay"] is True
    assert rejeu.json()["status"] == "confirmed"


def test_confirm_par_le_message_du_contrat(tmp_path: Path) -> None:
    client, _ = _make_test_client(tmp_path, [])
    client.post("/api/v1/decisions", json=DECISION)
    alerte = client.get("/api/v1/alerts?status=pending").json()["items"][0]
    message = {
        "schema_version": "0.1.0", "type": "user.response", "id": "reply-c1", "source": "mobile",
        "timestamp": "2026-12-16T08:31:10Z", "event_id": alerte["event_id"], "decision_id": alerte["decision_id"],
        "action": "confirm",
    }
    reponse = client.post("/api/v1/responses", json=message)
    assert reponse.status_code == 200
    assert reponse.json()["status"] == "confirmed"
    historique = client.get("/api/v1/history").json()
    assert historique["items"][0]["responses"][0]["canonical_action"] == "confirm"


def test_migration_d_une_base_creee_avant_confirm(tmp_path: Path) -> None:
    chemin = tmp_path / "ancienne.db"
    ancien = (Path(CODE_DIR) / "api" / "schema.sql").read_text(encoding="utf-8")
    ancien = ancien.replace("'pending', 'reminded', 'ignored', 'confirmed'", "'pending', 'reminded', 'ignored'")
    ancien = ancien.replace("'remind_in_5_minutes', 'ignore', 'confirm'", "'remind_in_5_minutes', 'ignore'")
    ancien = ancien.replace("'remind_5min', 'ignore', 'confirm'", "'remind_5min', 'ignore'")
    with sqlite3.connect(chemin) as conn:
        conn.executescript(ancien)
    db = Database(chemin)
    with db.connect() as conn:
        sql = conn.execute("SELECT sql FROM sqlite_master WHERE name = 'responses'").fetchone()[0]
        assert "'confirm'" in sql
        assert conn.execute("SELECT name FROM sqlite_master WHERE name = 'idx_responses_alert'").fetchone()
        assert conn.execute("PRAGMA foreign_key_check").fetchall() == []

"""Tests automatisés de l'API commune LIFEWISE S3 (4.5, 4.6, 4.7)."""
from __future__ import annotations

import sys
from datetime import datetime, timedelta, timezone
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

CODE_DIR = Path(__file__).resolve().parents[2]
if str(CODE_DIR) not in sys.path:
    sys.path.insert(0, str(CODE_DIR))

from api.app import create_app  # noqa: E402
from api.config import AppConfig  # noqa: E402
from api.database import Database  # noqa: E402


def _make_test_client(tmp_path: Path, sent_calls: list[dict], *, sender_status: int = 200):
    cfg = AppConfig(
        db_path=tmp_path / "test_lifewise.db",
        ollama_host="http://localhost:11434",
        slm_model=None,
        notification_channel="ntfy",
        ntfy_server_url="https://ntfy.sh",
        ntfy_topic="lifewise-test-topic",
        webhook_url="https://example.local/webhook",
        public_url="https://lifewise.example.local",
        reminder_delay_seconds=300,
        reminder_poll_interval_seconds=60.0,
    )
    db = Database(cfg.db_path, cfg)

    def fake_sender(url: str, payload: dict, timeout: float) -> tuple[int, str]:
        sent_calls.append({"url": url, "payload": payload, "timeout": timeout})
        if sender_status >= 400:
            return sender_status, "error"
        return sender_status, '{"id":"ok"}'

    app = create_app(
        cfg,
        db=db,
        notification_sender=fake_sender,
        enable_reminder_worker=False,
    )
    # Assure des tests indépendants de l'heure courante (plage 00:00 -> 23:59)
    db.update_settings({"active_start": "00:00", "active_end": "23:59"})
    return TestClient(app), db


def test_health_endpoint(tmp_path: Path) -> None:
    sent_calls: list[dict] = []
    client, _ = _make_test_client(tmp_path, sent_calls)
    resp = client.get("/api/v1/health")
    assert resp.status_code == 200
    body = resp.json()
    assert body["status"] == "ok"
    assert body["notification_channel"] == "ntfy"
    assert body["collection_enabled"] is True


def test_decision_triggers_alert_sqlite_and_ntfy(tmp_path: Path) -> None:
    sent_calls: list[dict] = []
    client, _ = _make_test_client(tmp_path, sent_calls)

    payload = {
        "event_id": "evt-004",
        "source": "phone",
        "context": {
            "collection_enabled": True,
            "departure_detected": True,
            "image_usable": True,
            "expected_items": ["keys", "wallet"],
            "calendar_event_soon": True,
        },
        "vision": {
            "status": "success",
            "evaluated_labels": ["keys", "wallet"],
            "objects": [{"label": "keys", "confidence": 0.92}],
        },
    }
    resp = client.post("/api/v1/decisions", json=payload)
    assert resp.status_code == 201
    data = resp.json()
    assert data["decision"] == "verification_recommended"
    assert data["alert"] is True
    assert data["item"] == "wallet"
    assert data["missing_objects"] == ["wallet"]
    assert "portefeuille" in data["message"].lower()
    assert data["notification"]["status"] == "sent"
    assert data["notification"]["channel"] == "ntfy"

    # Vérifier le payload ntfy + boutons d'action mobile
    assert len(sent_calls) == 1
    ntfy_payload = sent_calls[0]["payload"]
    assert ntfy_payload["topic"] == "lifewise-test-topic"
    assert len(ntfy_payload["actions"]) == 2
    assert "Rappeler dans 5 min" in ntfy_payload["actions"][0]["label"]

    # Vérifier la persistance dans /alerts et /history
    alerts = client.get("/api/v1/alerts").json()
    assert alerts["count"] == 1
    assert alerts["items"][0]["status"] == "pending"

    history = client.get("/api/v1/history").json()
    assert history["count"] == 1
    assert history["items"][0]["event_id"] == "evt-004"
    assert len(history["items"][0]["observations"]) == 1
    assert len(history["items"][0]["notifications"]) == 1


def test_no_alert_and_insufficient_evidence_do_not_notify(tmp_path: Path) -> None:
    sent_calls: list[dict] = []
    client, _ = _make_test_client(tmp_path, sent_calls)

    # S01 : aucun départ -> no_alert
    r1 = client.post(
        "/api/v1/decisions",
        json={
            "event_id": "evt-001",
            "context": {
                "collection_enabled": True,
                "departure_detected": False,
                "image_usable": True,
                "expected_items": ["wallet"],
            },
            "vision": {"status": "success", "evaluated_labels": ["wallet"], "objects": []},
        },
    )
    assert r1.status_code == 201
    assert r1.json()["decision"] == "no_alert"
    assert r1.json()["notification"] is None

    # S06 : échec Vision -> insufficient_evidence
    r2 = client.post(
        "/api/v1/decisions",
        json={
            "event_id": "evt-006",
            "context": {
                "collection_enabled": True,
                "departure_detected": True,
                "image_usable": True,
                "expected_items": ["wallet"],
            },
            "vision": {"status": "error", "evaluated_labels": [], "error": {"code": "timeout"}},
        },
    )
    assert r2.status_code == 201
    assert r2.json()["decision"] == "insufficient_evidence"
    assert r2.json()["status"] == "insufficient_data"
    assert r2.json()["notification"] is None
    assert len(sent_calls) == 0

    assert client.get("/api/v1/history").json()["count"] == 2
    assert client.get("/api/v1/history?only_alerts=true").json()["count"] == 0


def test_remind_in_5_minutes_and_dispatch_and_idempotence(tmp_path: Path) -> None:
    sent_calls: list[dict] = []
    client, db = _make_test_client(tmp_path, sent_calls)

    dec = client.post(
        "/api/v1/decisions",
        json={
            "event_id": "evt-rem-1",
            "context": {
                "collection_enabled": True,
                "departure_detected": True,
                "image_usable": True,
                "expected_items": ["keys"],
            },
            "vision": {"status": "success", "evaluated_labels": ["keys"], "objects": []},
        },
    ).json()
    alert_id = dec["alert_id"]

    # Réponse utilisateur : rappeler dans 5 min avec response_id pour idempotence
    r_resp = client.post(
        f"/api/v1/alerts/{alert_id}/responses",
        json={"action": "remind_in_5_minutes", "response_id": "rsp-unique-1"},
    )
    assert r_resp.status_code == 200
    body = r_resp.json()
    assert body["action"] == "remind_in_5_minutes"
    assert body["canonical_action"] == "remind_5min"
    assert body["status"] == "reminded"
    assert body["remind_at"] is not None
    assert body["idempotent_replay"] is False

    # Retransmission du même response_id -> idempotent
    r_replay = client.post(
        f"/api/v1/alerts/{alert_id}/responses",
        json={"action": "remind_5min", "response_id": "rsp-unique-1"},
    )
    assert r_replay.status_code == 200
    assert r_replay.json()["idempotent_replay"] is True

    # Avant échéance : aucun rappel émis
    assert client.post("/api/v1/reminders/dispatch").json()["dispatched_count"] == 0

    # Simuler l'échéance passée dans SQLite puis déclencher le dispatch
    past_iso = (datetime.now(timezone.utc) - timedelta(seconds=10)).isoformat().replace("+00:00", "Z")
    with db.connect() as conn:
        conn.execute("UPDATE alerts SET remind_at = ? WHERE id = ?", (past_iso, alert_id))

    dispatched = client.post("/api/v1/reminders/dispatch").json()
    assert dispatched["dispatched_count"] == 1
    assert dispatched["notifications"][0]["kind"] == "reminder"
    assert len(sent_calls) == 2

    # Deuxième dispatch : déjà envoyé (reminder_sent = 1)
    assert client.post("/api/v1/reminders/dispatch").json()["dispatched_count"] == 0


def test_ignore_alert_and_404(tmp_path: Path) -> None:
    sent_calls: list[dict] = []
    client, _ = _make_test_client(tmp_path, sent_calls)

    dec = client.post(
        "/api/v1/decisions",
        json={
            "event_id": "evt-ign-1",
            "context": {
                "collection_enabled": True,
                "departure_detected": True,
                "image_usable": True,
                "expected_items": ["wallet"],
            },
            "vision": {"status": "success", "evaluated_labels": ["wallet"], "objects": []},
        },
    ).json()
    alert_id = dec["alert_id"]

    r = client.post(f"/api/v1/alerts/{alert_id}/responses", json={"action": "ignore"})
    assert r.status_code == 200
    assert r.json()["status"] == "ignored"
    assert r.json()["remind_at"] is None

    assert client.post("/api/v1/alerts/alt_unknown/responses", json={"action": "ignore"}).status_code == 404


def test_settings_stop_collection_and_validation(tmp_path: Path) -> None:
    sent_calls: list[dict] = []
    client, _ = _make_test_client(tmp_path, sent_calls)

    # Désactiver la collecte depuis les réglages (exigence mobile 6.4)
    patch_res = client.patch(
        "/api/v1/settings",
        json={"collection_enabled": False, "frequency": "reduced"},
    )
    assert patch_res.status_code == 200
    assert patch_res.json()["collection_enabled"] is False
    assert patch_res.json()["collection_active"] is False

    # Un événement reçu pendant que la collecte est arrêtée ne génère pas d'alerte
    dec = client.post(
        "/api/v1/decisions",
        json={
            "event_id": "evt-off-1",
            "context": {
                "collection_enabled": True,
                "departure_detected": True,
                "image_usable": True,
                "expected_items": ["wallet"],
            },
            "vision": {"status": "success", "evaluated_labels": ["wallet"], "objects": []},
        },
    )
    assert dec.status_code == 201
    assert dec.json()["decision"] == "no_alert"
    assert dec.json()["reason_code"] == "COLLECTION_DISABLED"
    assert len(sent_calls) == 0

    # Plage horaire invalide -> 422
    bad_hours = client.patch("/api/v1/settings", json={"active_start": "22:00", "active_end": "07:00"})
    assert bad_hours.status_code == 422


def test_contract_010_format_and_observation_correction_and_webhook(tmp_path: Path) -> None:
    sent_calls: list[dict] = []
    client, _ = _make_test_client(tmp_path, sent_calls)

    # Basculer sur le canal webhook
    client.patch("/api/v1/settings", json={"notification_channel": "webhook"})

    # Payload proche du contrat 0.1.0 (Data + Vision)
    resp = client.post(
        "/api/v1/decisions",
        json={
            "event_id": "evt_0042",
            "source": "phone",
            "context": {
                "measurements": [{"sensor": "door", "value": "open"}],
                "quality": {"image_usable": True, "selected_image_id": "img_0042_selected"},
                "agenda": [{"id": "rdv_01", "title": "Réunion"}],
                "expected_items": ["phone", "keys", "wallet"],
            },
            "vision": {
                "status": "success",
                "objects_seen": [
                    {"label": "phone", "confidence": 0.93},
                    {"label": "keys", "confidence": 0.81},
                ],
            },
        },
    )
    assert resp.status_code == 201
    data = resp.json()
    assert data["decision"] == "verification_recommended"
    assert data["item"] == "wallet"
    assert data["notification"]["channel"] == "webhook"
    assert sent_calls[0]["url"] == "https://example.local/webhook"

    # Correction d'une observation dans SQLite
    corr = client.post(
        "/api/v1/history/evt_0042/corrections",
        json={"label": "keys", "state": "not_seen"},
    )
    assert corr.status_code == 200
    assert corr.json()["corrected"] is True
    assert corr.json()["corrected_label"] is None

    # Suppression historique
    deleted = client.delete("/api/v1/history")
    assert deleted.status_code == 200
    assert deleted.json()["deleted_events"] == 1
    assert client.get("/api/v1/history").json()["count"] == 0


def test_invalid_json_returns_400_and_test_notification(tmp_path: Path) -> None:
    sent_calls: list[dict] = []
    client, _ = _make_test_client(tmp_path, sent_calls)

    bad_json = client.post(
        "/api/v1/decisions",
        content="{not-valid-json",
        headers={"Content-Type": "application/json"},
    )
    assert bad_json.status_code == 400

    test_notif = client.post("/api/v1/notifications/test", json={})
    assert test_notif.status_code == 200
    assert test_notif.json()["kind"] == "test"
    assert test_notif.json()["status"] == "sent"


def _data_request():
    return {
        "event_id": "evt-42",
        "source": "phone",
        "context": {
            "schema_version": "0.1.0",
            "type": "context.updated",
            "id": "ctx-42",
            "event_id": "evt-42",
            "source": "data",
            "timestamp": "2026-11-27T08:31:07Z",
            "scenario_id": "s4-example",
            "measurements": [
                {"sensor": "door", "value": "open"},
                {"sensor": "motion", "value": False},
            ],
            "quality": {"image_usable": True, "selected_image_id": "img-42"},
            "agenda": [{"id": "meeting", "title": "Réunion", "start": "2026-11-27T08:45:00Z"}],
        },
        "vision": {
            "schema_version": "0.1.0",
            "type": "vision.objects",
            "id": "vis-42",
            "event_id": "evt-42",
            "image_id": "img-42",
            "source": "phone",
            "objects_seen": [
                {"label": "keys", "confidence": 0.95},
                {"label": "phone", "confidence": 0.9},
            ],
        },
    }


@pytest.mark.parametrize(
    ("variant", "expected_reason"),
    [
        ("closed", "NO_DEPARTURE"),
        ("no_measurements", "DEPARTURE_UNKNOWN"),
        ("rejected", "IMAGE_UNUSABLE"),
        ("vision_failure", "VISION_FAILURE"),
    ],
)
def test_data_context_is_used_before_alerting(tmp_path: Path, variant: str, expected_reason: str) -> None:
    sent_calls: list[dict] = []
    client, _ = _make_test_client(tmp_path, sent_calls)
    payload = _data_request()
    if variant == "closed":
        payload["context"]["measurements"][0]["value"] = "closed"
    elif variant == "no_measurements":
        payload["context"]["measurements"] = []
    elif variant == "rejected":
        payload["context"]["quality"] = {"image_usable": False, "selected_image_id": None}
        payload["vision"] = None
    else:
        payload["vision"].update(status="error", error={"code": "inference_failed"})
    response = client.post("/api/v1/decisions", json=payload)
    assert response.status_code == 201
    body = response.json()
    assert body["alert"] is False
    assert body["reason_code"] == expected_reason
    assert body["justification"]
    assert body["decision_created"]["justification"] == body["justification"]
    assert sent_calls == []


def test_contract_decision_keeps_references_and_mobile_reply(tmp_path: Path) -> None:
    sent_calls: list[dict] = []
    client, db = _make_test_client(tmp_path, sent_calls)
    payload = _data_request()
    first = client.post("/api/v1/decisions", json=payload)
    assert first.status_code == 201
    decision = first.json()["decision_created"]
    assert decision["type"] == "decision.created"
    assert decision["schema_version"] == "0.1.0"
    assert decision["alert"] is True
    assert decision["context_id"] == "ctx-42"
    assert decision["observation_ids"] == ["vis-42"]
    assert decision["scenario_id"] == "s4-example"
    assert decision["missing_objects"] == ["wallet"]
    assert "rendez-vous" in decision["justification"]
    replay = client.post("/api/v1/decisions", json=payload)
    assert replay.status_code == 201
    assert replay.json()["decision_created"] == decision
    assert replay.json()["notification"] == first.json()["notification"]
    assert len(sent_calls) == 1
    payload["context"]["measurements"][0]["value"] = "closed"
    assert client.post("/api/v1/decisions", json=payload).status_code == 409

    reply = {
        "schema_version": "0.1.0", "type": "user.response", "id": "reply-42", "source": "mobile",
        "timestamp": "2026-11-27T08:31:10Z", "event_id": "evt-42", "decision_id": decision["id"],
        "action": "remind_5min",
    }
    response = client.post("/api/v1/responses", json=reply)
    assert response.status_code == 200
    assert response.json()["remind_at"] == "2026-11-27T08:36:10Z"
    assert client.post("/api/v1/responses", json=reply).json()["idempotent_replay"] is True
    history = client.get("/api/v1/history").json()
    assert history["count"] == 1
    assert history["items"][0]["responses"][0]["canonical_action"] == "remind_5min"
    with db.connect() as conn:
        rows = conn.execute(
            """SELECT decision_id, image_id, observed_label, action
               FROM alert_history ORDER BY observed_label"""
        ).fetchall()
    assert [tuple(row) for row in rows] == [
        (decision["id"], "img-42", "keys", "remind_5min"),
        (decision["id"], "img-42", "phone", "remind_5min"),
    ]


@pytest.mark.parametrize(
    ("field", "value"), [("event_id", "wrong-event"), ("image_id", "wrong-image"), ("source", "webcam")]
)
def test_data_and_vision_must_refer_to_same_capture(tmp_path: Path, field: str, value: str) -> None:
    client, _ = _make_test_client(tmp_path, [])
    payload = _data_request()
    payload["vision"][field] = value
    assert client.post("/api/v1/decisions", json=payload).status_code == 422
    assert client.get("/api/v1/history").json()["count"] == 0

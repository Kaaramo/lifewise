"""Couche de persistance SQLite pour LIFEWISE (Sprint S3 — Tâche 4.7)."""
from __future__ import annotations

import json
import sqlite3
import uuid
from contextlib import contextmanager
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Any, Iterator

from .config import AppConfig

SCHEMA_PATH = Path(__file__).with_name("schema.sql")

ACTION_TO_CANONICAL = {
    "remind_in_5_minutes": "remind_5min",
    "remind_5min": "remind_5min",
    "ignore": "ignore",
    "confirm": "confirm",
}

ACTION_TO_API = {
    "remind_in_5_minutes": "remind_in_5_minutes",
    "remind_5min": "remind_in_5_minutes",
    "ignore": "ignore",
    "confirm": "confirm",
}

# « Je l'ai » (confirm) ferme l'alerte comme « ignorer », mais garde ce que l'utilisateur a dit.
STATUS_FOR_ACTION = {
    "remind_5min": "reminded",
    "ignore": "ignored",
    "confirm": "confirmed",
}

# Tables dont les contraintes ont changé avec l'ajout de « confirm » (16/12/2026).
MIGRATED_TABLES = ("alerts", "responses")


def utc_now() -> datetime:
    return datetime.now(timezone.utc)


def utc_iso(dt: datetime | None = None) -> str:
    target = dt or utc_now()
    return target.astimezone(timezone.utc).isoformat().replace("+00:00", "Z")


def parse_utc(value: str) -> datetime:
    normalized = value[:-1] + "+00:00" if value.endswith("Z") else value
    parsed = datetime.fromisoformat(normalized)
    if parsed.tzinfo is None:
        return parsed.replace(tzinfo=timezone.utc)
    return parsed.astimezone(timezone.utc)


class Database:
    """Gestionnaire SQLite pour événements, décisions, alertes, réponses, notifications et réglages."""

    def __init__(self, db_path: Path | str, config: AppConfig | None = None) -> None:
        self.db_path = Path(db_path)
        self.config = config or AppConfig.from_env()
        self.init_db()

    def _migrate_confirm(self, schema_sql: str) -> None:
        """Reconstruit les tables créées avant l'ajout de « confirm » : SQLite ne modifie pas une contrainte CHECK."""
        if str(self.db_path) == ":memory:" or not self.db_path.exists():
            return
        conn = sqlite3.connect(str(self.db_path), timeout=10.0)
        try:
            row = conn.execute(
                "SELECT sql FROM sqlite_master WHERE type = 'table' AND name = 'responses'"
            ).fetchone()
            if row is None or "'confirm'" in row[0]:
                return
            conn.execute("PRAGMA foreign_keys = OFF")
            conn.execute("PRAGMA legacy_alter_table = ON")
            conn.execute("BEGIN IMMEDIATE")
            for table in MIGRATED_TABLES:
                start = schema_sql.index(f"CREATE TABLE IF NOT EXISTS {table} (")
                ddl = schema_sql[start : schema_sql.index(");", start) + 2]
                conn.execute(ddl.replace(f"IF NOT EXISTS {table} (", f"{table}__migration ("))
                conn.execute(f"INSERT INTO {table}__migration SELECT * FROM {table}")
                conn.execute(f"DROP TABLE {table}")
                conn.execute(f"ALTER TABLE {table}__migration RENAME TO {table}")
            conn.execute("COMMIT")
        except Exception:
            if conn.in_transaction:
                conn.execute("ROLLBACK")
            raise
        finally:
            conn.close()

    @contextmanager
    def connect(self) -> Iterator[sqlite3.Connection]:
        if str(self.db_path) != ":memory:":
            self.db_path.parent.mkdir(parents=True, exist_ok=True)
        conn = sqlite3.connect(str(self.db_path), timeout=10.0)
        conn.row_factory = sqlite3.Row
        conn.execute("PRAGMA foreign_keys = ON;")
        try:
            yield conn
            conn.commit()
        except Exception:
            conn.rollback()
            raise
        finally:
            conn.close()

    def init_db(self) -> None:
        schema_sql = SCHEMA_PATH.read_text(encoding="utf-8")
        self._migrate_confirm(schema_sql)
        with self.connect() as conn:
            conn.executescript(schema_sql)
            defaults = {
                "collection_enabled": True,
                "consent_granted": True,
                "frequency": "normal",
                "alert_min_interval_seconds": 0,
                "active_start": "06:00",
                "active_end": "23:00",
                "timezone": "Africa/Casablanca",
                "expected_items": ["keys", "wallet", "phone"],
                "notification_channel": self.config.notification_channel,
                "ntfy_server_url": self.config.ntfy_server_url,
                "ntfy_topic": self.config.ntfy_topic,
                "webhook_url": self.config.webhook_url,
            }
            for key, value in defaults.items():
                conn.execute(
                    "INSERT OR IGNORE INTO settings (key, value_json) VALUES (?, ?)",
                    (key, json.dumps(value, ensure_ascii=False)),
                )

    # ------------------------------------------------------------------
    # Settings
    # ------------------------------------------------------------------

    def get_settings(self) -> dict[str, Any]:
        with self.connect() as conn:
            rows = conn.execute("SELECT key, value_json FROM settings").fetchall()
        data = {row["key"]: json.loads(row["value_json"]) for row in rows}
        # Alias aligné avec le schéma Data (collection_active)
        data["collection_active"] = bool(data.get("collection_enabled", True))
        return data

    def update_settings(self, patch: dict[str, Any]) -> dict[str, Any]:
        normalized = dict(patch)
        if "collection_active" in normalized and "collection_enabled" not in normalized:
            normalized["collection_enabled"] = bool(normalized.pop("collection_active"))
        else:
            normalized.pop("collection_active", None)

        with self.connect() as conn:
            for key, value in normalized.items():
                if value is None and key not in ("webhook_url", "alert_min_interval_seconds"):
                    continue
                conn.execute(
                    """INSERT INTO settings (key, value_json) VALUES (?, ?)
                       ON CONFLICT(key) DO UPDATE SET value_json = excluded.value_json""",
                    (key, json.dumps(value, ensure_ascii=False)),
                )
        return self.get_settings()

    # ------------------------------------------------------------------
    # Decisions & Alerts
    # ------------------------------------------------------------------

    def record_decision_event(
        self,
        *,
        event_id: str,
        source: str,
        context_payload: dict[str, Any],
        vision_payload: dict[str, Any],
        pipeline_result: dict[str, Any],
        suppress_alert: bool = False,
        suppression_reason: str | None = None,
        suppression_justification: str | None = None,
        request_digest: str | None = None,
        created_at: str | None = None,
    ) -> dict[str, Any]:
        now_iso = created_at or utc_iso()
        supplied_context_id = context_payload.get("context_id")
        supplied_vision_id = vision_payload.get("vision_id")
        context_id = supplied_context_id or f"ctx_{uuid.uuid4().hex[:12]}"
        vision_id = vision_payload.get("vision_id") or f"vis_{uuid.uuid4().hex[:12]}"
        decision_id = f"dec_{uuid.uuid4().hex[:12]}"

        dec_block = dict(pipeline_result["decision"])
        if suppress_alert and dec_block["decision"] == "verification_recommended":
            dec_block = {
                "decision": "no_alert",
                "item": None,
                "message": None,
                "justification": suppression_justification or "Alerte suspendue par les réglages utilisateur.",
                "reason_code": suppression_reason or "SUPPRESSED_BY_SETTINGS",
            }

        decision_name = dec_block["decision"]
        is_alert = decision_name == "verification_recommended"
        contract_status = "insufficient_data" if decision_name == "insufficient_evidence" else "evaluated"
        missing_objects = [dec_block["item"]] if is_alert and dec_block.get("item") else []

        alert_id: str | None = None
        with self.connect() as conn:
            conn.execute("BEGIN IMMEDIATE")
            if supplied_context_id:
                existing = conn.execute(
                    """SELECT d.*, a.id AS alert_id, v.status AS vision_status, i.digest
                       FROM decisions d
                       JOIN vision_results v ON v.id = d.vision_id
                       LEFT JOIN alerts a ON a.decision_id = d.id
                       LEFT JOIN decision_inputs i ON i.decision_id = d.id
                       WHERE d.context_id = ?""",
                    (supplied_context_id,),
                ).fetchone()
                if existing is not None:
                    if (
                        existing["event_id"] != event_id
                        or (supplied_vision_id and existing["vision_id"] != supplied_vision_id)
                        or (not supplied_vision_id and existing["vision_status"] != "unavailable")
                        or (existing["digest"] is not None and existing["digest"] != request_digest)
                    ):
                        raise ValueError("Cet identifiant de contexte est déjà associé à une autre décision.")
                    notification = conn.execute(
                        """SELECT id, alert_id, event_id, channel, target, kind,
                                  status, http_status, error, sent_at
                           FROM notifications WHERE alert_id = ? AND kind = 'initial'
                           ORDER BY sent_at LIMIT 1""",
                        (existing["alert_id"],),
                    ).fetchone()
                    return {
                        **dict(existing),
                        "decision_id": existing["id"],
                        "alert": bool(existing["alert"]),
                        "missing_objects": json.loads(existing["missing_objects_json"]),
                        "notification": dict(notification) if notification else None,
                        "idempotent_replay": True,
                    }
            if supplied_vision_id and conn.execute(
                "SELECT 1 FROM vision_results WHERE id = ?", (supplied_vision_id,)
            ).fetchone():
                raise ValueError("Cet identifiant de résultat Vision est déjà associé à une décision.")

            conn.execute(
                "INSERT OR IGNORE INTO events (id, source, created_at) VALUES (?, ?, ?)",
                (event_id, source, now_iso),
            )
            conn.execute(
                """INSERT INTO contexts (
                       id, event_id, collection_enabled, departure_detected, image_usable,
                       selected_image_id, expected_items_json, calendar_event_soon, context_json, created_at
                   ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
                (
                    context_id,
                    event_id,
                    1 if context_payload.get("collection_enabled", True) else 0,
                    None if context_payload.get("departure_detected") is None else (1 if context_payload["departure_detected"] else 0),
                    1 if context_payload.get("image_usable", True) else 0,
                    context_payload.get("selected_image_id"),
                    json.dumps(context_payload.get("expected_items", []), ensure_ascii=False),
                    1 if context_payload.get("calendar_event_soon", False) else 0,
                    json.dumps(context_payload, ensure_ascii=False),
                    now_iso,
                ),
            )
            conn.execute(
                """INSERT INTO vision_results (
                       id, event_id, image_id, status, evaluated_labels_json, error_json, created_at
                   ) VALUES (?, ?, ?, ?, ?, ?, ?)""",
                (
                    vision_id,
                    event_id,
                    vision_payload.get("image_id") or context_payload.get("selected_image_id"),
                    vision_payload.get("status", "success"),
                    json.dumps(vision_payload.get("evaluated_labels", []), ensure_ascii=False),
                    json.dumps(vision_payload.get("error"), ensure_ascii=False)
                    if vision_payload.get("error") is not None
                    else None,
                    now_iso,
                ),
            )
            for obj in vision_payload.get("objects") or []:
                conn.execute(
                    """INSERT OR REPLACE INTO observations (vision_id, label, confidence)
                       VALUES (?, ?, ?)""",
                    (vision_id, obj["label"], float(obj["confidence"])),
                )

            conn.execute(
                """INSERT INTO decisions (
                       id, event_id, context_id, vision_id, decision, status, alert,
                       item, missing_objects_json, message, justification, reason_code,
                       mode, slm_model, slm_called, slm_accepted, slm_error, slm_wall_ms, created_at
                   ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
                (
                    decision_id,
                    event_id,
                    context_id,
                    vision_id,
                    decision_name,
                    contract_status,
                    1 if is_alert else 0,
                    dec_block.get("item"),
                    json.dumps(missing_objects, ensure_ascii=False),
                    dec_block.get("message"),
                    dec_block.get("justification"),
                    dec_block.get("reason_code", "UNKNOWN"),
                    pipeline_result.get("mode", "rule_only"),
                    pipeline_result.get("slm_model"),
                    1 if pipeline_result.get("slm_called") else 0,
                    1 if pipeline_result.get("slm_accepted") else 0,
                    pipeline_result.get("slm_error"),
                    pipeline_result.get("slm_wall_ms"),
                    now_iso,
                ),
            )

            if request_digest is not None:
                conn.execute(
                    "INSERT INTO decision_inputs (decision_id, digest) VALUES (?, ?)",
                    (decision_id, request_digest),
                )

            if is_alert:
                alert_id = f"alt_{uuid.uuid4().hex[:12]}"
                conn.execute(
                    """INSERT INTO alerts (
                           id, decision_id, event_id, item, message, justification,
                           status, remind_at, reminder_sent, created_at, updated_at
                       ) VALUES (?, ?, ?, ?, ?, ?, 'pending', NULL, 0, ?, ?)""",
                    (
                        alert_id,
                        decision_id,
                        event_id,
                        dec_block.get("item"),
                        dec_block["message"],
                        dec_block.get("justification") or "",
                        now_iso,
                        now_iso,
                    ),
                )

        return {
            "event_id": event_id,
            "context_id": context_id,
            "vision_id": vision_id,
            "decision_id": decision_id,
            "alert_id": alert_id,
            "decision": decision_name,
            "status": contract_status,
            "alert": is_alert,
            "item": dec_block.get("item"),
            "missing_objects": missing_objects,
            "message": dec_block.get("message"),
            "justification": dec_block.get("justification"),
            "reason_code": dec_block.get("reason_code"),
            "mode": pipeline_result.get("mode", "rule_only"),
            "slm_model": pipeline_result.get("slm_model"),
            "slm_called": bool(pipeline_result.get("slm_called")),
            "slm_accepted": bool(pipeline_result.get("slm_accepted")),
            "created_at": now_iso,
        }

    def get_last_alert_time(self) -> datetime | None:
        with self.connect() as conn:
            row = conn.execute(
                "SELECT created_at FROM alerts ORDER BY created_at DESC LIMIT 1"
            ).fetchone()
        if row is None:
            return None
        return parse_utc(row["created_at"])

    def list_alerts(
        self,
        *,
        status: str | None = None,
        limit: int = 50,
        offset: int = 0,
    ) -> list[dict[str, Any]]:
        query = """
            SELECT a.*, d.reason_code,
                   (SELECT r.action FROM responses r WHERE r.alert_id = a.id ORDER BY r.responded_at DESC LIMIT 1) AS last_action,
                   (SELECT r.responded_at FROM responses r WHERE r.alert_id = a.id ORDER BY r.responded_at DESC LIMIT 1) AS responded_at
            FROM alerts a
            JOIN decisions d ON d.id = a.decision_id
        """
        params: list[Any] = []
        if status is not None:
            query += " WHERE a.status = ?"
            params.append(status)
        query += " ORDER BY a.created_at DESC LIMIT ? OFFSET ?"
        params.extend([limit, offset])

        with self.connect() as conn:
            rows = conn.execute(query, params).fetchall()
        return [self._row_to_alert(row) for row in rows]

    def get_alert(self, alert_id: str) -> dict[str, Any] | None:
        with self.connect() as conn:
            row = conn.execute(
                """SELECT a.*, d.reason_code,
                          (SELECT r.action FROM responses r WHERE r.alert_id = a.id ORDER BY r.responded_at DESC LIMIT 1) AS last_action,
                          (SELECT r.responded_at FROM responses r WHERE r.alert_id = a.id ORDER BY r.responded_at DESC LIMIT 1) AS responded_at
                   FROM alerts a
                   JOIN decisions d ON d.id = a.decision_id
                   WHERE a.id = ?""",
                (alert_id,),
            ).fetchone()
        return self._row_to_alert(row) if row else None

    def find_alert_id(self, event_id: str, decision_id: str) -> str | None:
        with self.connect() as conn:
            row = conn.execute(
                "SELECT id FROM alerts WHERE event_id = ? AND decision_id = ?",
                (event_id, decision_id),
            ).fetchone()
        return row["id"] if row else None

    @staticmethod
    def _row_to_alert(row: sqlite3.Row) -> dict[str, Any]:
        return {
            "id": row["id"],
            "decision_id": row["decision_id"],
            "event_id": row["event_id"],
            "item": row["item"],
            "message": row["message"],
            "justification": row["justification"],
            "reason_code": row["reason_code"],
            "status": row["status"],
            "remind_at": row["remind_at"],
            "reminder_sent": bool(row["reminder_sent"]),
            "last_action": row["last_action"],
            "responded_at": row["responded_at"],
            "created_at": row["created_at"],
            "updated_at": row["updated_at"],
        }

    # ------------------------------------------------------------------
    # Responses & Reminders
    # ------------------------------------------------------------------

    def record_response(
        self,
        *,
        alert_id: str,
        action: str,
        response_id: str | None = None,
        remind_delay_seconds: int = 300,
        responded_at: str | None = None,
    ) -> dict[str, Any]:
        if action not in ACTION_TO_CANONICAL:
            raise ValueError(f"Action inconnue: {action}")
        canonical_action = ACTION_TO_CANONICAL[action]
        api_action = ACTION_TO_API[action]
        now = parse_utc(responded_at) if responded_at else utc_now()
        now_iso = utc_iso(now)
        remind_at_iso = (
            utc_iso(now + timedelta(seconds=remind_delay_seconds))
            if canonical_action == "remind_5min"
            else None
        )
        new_status = STATUS_FOR_ACTION[canonical_action]
        resp_id = response_id or f"rsp_{uuid.uuid4().hex[:12]}"

        with self.connect() as conn:
            conn.execute("BEGIN IMMEDIATE")
            if response_id:
                existing = conn.execute(
                    "SELECT * FROM responses WHERE id = ?", (response_id,)
                ).fetchone()
                if existing is not None:
                    if existing["alert_id"] != alert_id or existing["action"] != api_action:
                        raise ValueError("Identifiant de réponse déjà utilisé pour une autre action.")
                    return {
                        "id": existing["id"],
                        "alert_id": existing["alert_id"],
                        "decision_id": existing["decision_id"],
                        "event_id": existing["event_id"],
                        "action": existing["action"],
                        "canonical_action": existing["canonical_action"],
                        "remind_at": existing["remind_at"],
                        "responded_at": existing["responded_at"],
                        "status": STATUS_FOR_ACTION[existing["canonical_action"]],
                        "idempotent_replay": True,
                    }

            alert_row = conn.execute(
                "SELECT id, decision_id, event_id FROM alerts WHERE id = ?", (alert_id,)
            ).fetchone()
            if alert_row is None:
                raise KeyError(alert_id)

            conn.execute(
                """INSERT INTO responses (
                       id, alert_id, decision_id, event_id, action, canonical_action, remind_at, responded_at
                   ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)""",
                (
                    resp_id,
                    alert_id,
                    alert_row["decision_id"],
                    alert_row["event_id"],
                    api_action,
                    canonical_action,
                    remind_at_iso,
                    now_iso,
                ),
            )
            conn.execute(
                """UPDATE alerts
                   SET status = ?, remind_at = ?, reminder_sent = 0, updated_at = ?
                   WHERE id = ?""",
                (new_status, remind_at_iso, now_iso, alert_id),
            )

        return {
            "id": resp_id,
            "alert_id": alert_id,
            "decision_id": alert_row["decision_id"],
            "event_id": alert_row["event_id"],
            "action": api_action,
            "canonical_action": canonical_action,
            "remind_at": remind_at_iso,
            "responded_at": now_iso,
            "status": new_status,
            "idempotent_replay": False,
        }

    def get_due_reminders(self, now_iso: str | None = None) -> list[dict[str, Any]]:
        cutoff = now_iso or utc_iso()
        with self.connect() as conn:
            rows = conn.execute(
                """SELECT a.*, d.reason_code,
                          NULL AS last_action, NULL AS responded_at
                   FROM alerts a
                   JOIN decisions d ON d.id = a.decision_id
                   WHERE a.status = 'reminded'
                     AND a.reminder_sent = 0
                     AND a.remind_at IS NOT NULL
                     AND a.remind_at <= ?
                   ORDER BY a.remind_at ASC""",
                (cutoff,),
            ).fetchall()
        return [self._row_to_alert(row) for row in rows]

    def mark_reminder_sent(self, alert_id: str) -> None:
        with self.connect() as conn:
            conn.execute(
                "UPDATE alerts SET reminder_sent = 1, updated_at = ? WHERE id = ?",
                (utc_iso(), alert_id),
            )

    # ------------------------------------------------------------------
    # Notifications log
    # ------------------------------------------------------------------

    def record_notification(
        self,
        *,
        alert_id: str | None,
        event_id: str | None,
        channel: str,
        target: str,
        kind: str,
        status: str,
        http_status: int | None,
        error: str | None,
        payload: dict[str, Any],
    ) -> dict[str, Any]:
        notif_id = f"ntf_{uuid.uuid4().hex[:12]}"
        sent_at = utc_iso()
        with self.connect() as conn:
            conn.execute(
                """INSERT INTO notifications (
                       id, alert_id, event_id, channel, target, kind,
                       status, http_status, error, payload_json, sent_at
                   ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
                (
                    notif_id,
                    alert_id,
                    event_id,
                    channel,
                    target,
                    kind,
                    status,
                    http_status,
                    error,
                    json.dumps(payload, ensure_ascii=False),
                    sent_at,
                ),
            )
        return {
            "id": notif_id,
            "alert_id": alert_id,
            "event_id": event_id,
            "channel": channel,
            "target": target,
            "kind": kind,
            "status": status,
            "http_status": http_status,
            "error": error,
            "sent_at": sent_at,
        }

    # ------------------------------------------------------------------
    # History & Corrections
    # ------------------------------------------------------------------

    def get_history(
        self,
        *,
        only_alerts: bool = False,
        event_id: str | None = None,
        limit: int = 50,
        offset: int = 0,
    ) -> list[dict[str, Any]]:
        query = """
            SELECT d.id AS decision_id, d.event_id, d.context_id, d.vision_id,
                   d.decision, d.status, d.alert, d.item, d.missing_objects_json,
                   d.message, d.justification, d.reason_code, d.mode, d.slm_model,
                   d.created_at,
                   e.source,
                   c.collection_enabled, c.departure_detected, c.image_usable,
                   c.expected_items_json, c.calendar_event_soon,
                   v.status AS vision_status,
                   a.id AS alert_id, a.status AS alert_status, a.remind_at, a.reminder_sent
            FROM decisions d
            JOIN events e ON e.id = d.event_id
            JOIN contexts c ON c.id = d.context_id
            JOIN vision_results v ON v.id = d.vision_id
            LEFT JOIN alerts a ON a.decision_id = d.id
        """
        clauses: list[str] = []
        params: list[Any] = []
        if only_alerts:
            clauses.append("d.alert = 1")
        if event_id is not None:
            clauses.append("d.event_id = ?")
            params.append(event_id)
        if clauses:
            query += " WHERE " + " AND ".join(clauses)
        query += " ORDER BY d.created_at DESC LIMIT ? OFFSET ?"
        params.extend([limit, offset])

        with self.connect() as conn:
            rows = conn.execute(query, params).fetchall()
            items: list[dict[str, Any]] = []
            for row in rows:
                obs_rows = conn.execute(
                    """SELECT label, confidence, corrected, corrected_label, corrected_at
                       FROM observations WHERE vision_id = ? ORDER BY label""",
                    (row["vision_id"],),
                ).fetchall()
                resp_rows = conn.execute(
                    """SELECT id, action, canonical_action, remind_at, responded_at
                       FROM responses WHERE decision_id = ? ORDER BY responded_at DESC""",
                    (row["decision_id"],),
                ).fetchall()
                notif_rows = conn.execute(
                    """SELECT id, channel, target, kind, status, http_status, error, sent_at
                       FROM notifications WHERE alert_id = ? ORDER BY sent_at DESC""",
                    (row["alert_id"],),
                ).fetchall() if row["alert_id"] else []

                items.append(
                    {
                        "event_id": row["event_id"],
                        "decision_id": row["decision_id"],
                        "source": row["source"],
                        "created_at": row["created_at"],
                        "context": {
                            "collection_enabled": bool(row["collection_enabled"]),
                            "departure_detected": (
                                None
                                if row["departure_detected"] is None
                                else bool(row["departure_detected"])
                            ),
                            "image_usable": bool(row["image_usable"]),
                            "expected_items": json.loads(row["expected_items_json"]),
                            "calendar_event_soon": bool(row["calendar_event_soon"]),
                        },
                        "vision_status": row["vision_status"],
                        "observations": [
                            {
                                "label": o["label"],
                                "confidence": o["confidence"],
                                "corrected": bool(o["corrected"]),
                                "corrected_label": o["corrected_label"],
                                "corrected_at": o["corrected_at"],
                            }
                            for o in obs_rows
                        ],
                        "decision": row["decision"],
                        "status": row["status"],
                        "alert": bool(row["alert"]),
                        "item": row["item"],
                        "missing_objects": json.loads(row["missing_objects_json"]),
                        "message": row["message"],
                        "justification": row["justification"],
                        "reason_code": row["reason_code"],
                        "mode": row["mode"],
                        "slm_model": row["slm_model"],
                        "alert_detail": (
                            {
                                "id": row["alert_id"],
                                "status": row["alert_status"],
                                "remind_at": row["remind_at"],
                                "reminder_sent": bool(row["reminder_sent"]),
                            }
                            if row["alert_id"]
                            else None
                        ),
                        "responses": [
                            {
                                "id": r["id"],
                                "action": r["action"],
                                "canonical_action": r["canonical_action"],
                                "remind_at": r["remind_at"],
                                "responded_at": r["responded_at"],
                            }
                            for r in resp_rows
                        ],
                        "notifications": [
                            {
                                "id": n["id"],
                                "channel": n["channel"],
                                "target": n["target"],
                                "kind": n["kind"],
                                "status": n["status"],
                                "http_status": n["http_status"],
                                "error": n["error"],
                                "sent_at": n["sent_at"],
                            }
                            for n in notif_rows
                        ],
                    }
                )
        return items

    def correct_observation(
        self,
        *,
        event_id: str,
        label: str,
        corrected_label: str | None,
    ) -> dict[str, Any]:
        now_iso = utc_iso()
        with self.connect() as conn:
            row = conn.execute(
                """SELECT o.vision_id, o.label
                   FROM observations o
                   JOIN vision_results v ON v.id = o.vision_id
                   WHERE v.event_id = ? AND o.label = ?
                   ORDER BY v.created_at DESC LIMIT 1""",
                (event_id, label),
            ).fetchone()
            if row is None:
                raise KeyError(f"{event_id}:{label}")
            conn.execute(
                """UPDATE observations
                   SET corrected = 1, corrected_label = ?, corrected_at = ?
                   WHERE vision_id = ? AND label = ?""",
                (corrected_label, now_iso, row["vision_id"], label),
            )
        return {
            "event_id": event_id,
            "vision_id": row["vision_id"],
            "label": label,
            "corrected": True,
            "corrected_label": corrected_label,
            "corrected_at": now_iso,
        }

    def delete_history(self) -> int:
        with self.connect() as conn:
            count_row = conn.execute("SELECT COUNT(*) AS n FROM events").fetchone()
            deleted = int(count_row["n"]) if count_row else 0
            conn.execute("DELETE FROM notifications")
            conn.execute("DELETE FROM events")
        return deleted

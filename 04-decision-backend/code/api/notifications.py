"""Service d'envoi de notifications mobiles (ntfy / Webhook HTTP) — Sprint S3, Tâche 4.6."""
from __future__ import annotations

import json
import logging
from typing import Any, Callable

import httpx

from .config import AppConfig
from .database import Database, utc_iso

logger = logging.getLogger("lifewise.notifications")

HttpSender = Callable[[str, dict[str, Any], float], tuple[int, str]]


def _default_http_sender(url: str, payload: dict[str, Any], timeout: float) -> tuple[int, str]:
    with httpx.Client(timeout=timeout) as client:
        response = client.post(url, json=payload)
        return response.status_code, response.text


class NotificationService:
    """Envoie les alertes vers le téléphone (ntfy, Webhook HTTP ou console) et trace chaque envoi en SQLite."""

    def __init__(
        self,
        db: Database,
        config: AppConfig,
        sender: HttpSender | None = None,
        timeout: float = 8.0,
    ) -> None:
        self.db = db
        self.config = config
        self.sender = sender or _default_http_sender
        self.timeout = timeout

    def send_alert(
        self,
        *,
        alert_id: str | None,
        event_id: str | None,
        item: str | None,
        message: str,
        justification: str,
        kind: str = "initial",
    ) -> dict[str, Any]:
        settings = self.db.get_settings()
        channel = str(settings.get("notification_channel") or self.config.notification_channel)

        if channel == "disabled":
            return self.db.record_notification(
                alert_id=alert_id,
                event_id=event_id,
                channel=channel,
                target="disabled",
                kind=kind,
                status="skipped",
                http_status=None,
                error=None,
                payload={"message": message, "kind": kind},
            )

        if channel == "console":
            payload = {
                "alert_id": alert_id,
                "event_id": event_id,
                "item": item,
                "message": message,
                "justification": justification,
                "kind": kind,
                "sent_at": utc_iso(),
            }
            logger.info("[LIFEWISE NOTIFICATION - %s] %s", kind.upper(), json.dumps(payload, ensure_ascii=False))
            return self.db.record_notification(
                alert_id=alert_id,
                event_id=event_id,
                channel=channel,
                target="console",
                kind=kind,
                status="sent",
                http_status=200,
                error=None,
                payload=payload,
            )

        if channel == "webhook":
            webhook_url = settings.get("webhook_url") or self.config.webhook_url
            if not webhook_url:
                return self.db.record_notification(
                    alert_id=alert_id,
                    event_id=event_id,
                    channel="webhook",
                    target="unconfigured",
                    kind=kind,
                    status="failed",
                    http_status=None,
                    error="LIFEWISE_WEBHOOK_URL / webhook_url non configuré.",
                    payload={"message": message, "kind": kind},
                )
            payload = self._build_webhook_payload(
                alert_id=alert_id,
                event_id=event_id,
                item=item,
                message=message,
                justification=justification,
                kind=kind,
            )
            return self._dispatch_http(
                url=webhook_url,
                channel="webhook",
                target=webhook_url,
                alert_id=alert_id,
                event_id=event_id,
                kind=kind,
                payload=payload,
            )

        # Canal par défaut : ntfy
        server_url = str(settings.get("ntfy_server_url") or self.config.ntfy_server_url).rstrip("/")
        topic = str(settings.get("ntfy_topic") or self.config.ntfy_topic).strip("/")
        target = f"{server_url}/{topic}"
        payload = self._build_ntfy_payload(
            topic=topic,
            alert_id=alert_id,
            item=item,
            message=message,
            justification=justification,
            kind=kind,
        )
        return self._dispatch_http(
            url=server_url,
            channel="ntfy",
            target=target,
            alert_id=alert_id,
            event_id=event_id,
            kind=kind,
            payload=payload,
        )

    def _build_ntfy_payload(
        self,
        *,
        topic: str,
        alert_id: str | None,
        item: str | None,
        message: str,
        justification: str,
        kind: str,
    ) -> dict[str, Any]:
        title_prefix = "LIFEWISE — Rappel (5 min)" if kind == "reminder" else "LIFEWISE — Vérification suggérée"
        if kind == "test":
            title_prefix = "LIFEWISE — Test notification"
        body = f"{message}\n\n{justification}".strip() if justification else message
        payload: dict[str, Any] = {
            "topic": topic,
            "title": title_prefix,
            "message": body,
            "priority": 4 if kind != "test" else 3,
            "tags": ["bell", "warning"] if kind != "test" else ["white_check_mark"],
        }
        if self.config.public_url and alert_id:
            response_url = f"{self.config.public_url}/api/v1/alerts/{alert_id}/responses"
            payload["actions"] = [
                {
                    "action": "http",
                    "label": "Rappeler dans 5 min",
                    "url": response_url,
                    "method": "POST",
                    "headers": {"Content-Type": "application/json"},
                    "body": json.dumps({"action": "remind_in_5_minutes"}),
                    "clear": True,
                },
                {
                    "action": "http",
                    "label": "Ignorer",
                    "url": response_url,
                    "method": "POST",
                    "headers": {"Content-Type": "application/json"},
                    "body": json.dumps({"action": "ignore"}),
                    "clear": True,
                },
            ]
        return payload

    def _build_webhook_payload(
        self,
        *,
        alert_id: str | None,
        event_id: str | None,
        item: str | None,
        message: str,
        justification: str,
        kind: str,
    ) -> dict[str, Any]:
        actions = []
        if alert_id:
            base = self.config.public_url or ""
            actions = [
                {
                    "id": "remind_in_5_minutes",
                    "label": "Rappeler dans 5 min",
                    "endpoint": f"{base}/api/v1/alerts/{alert_id}/responses",
                    "body": {"action": "remind_in_5_minutes"},
                },
                {
                    "id": "ignore",
                    "label": "Ignorer",
                    "endpoint": f"{base}/api/v1/alerts/{alert_id}/responses",
                    "body": {"action": "ignore"},
                },
            ]
        return {
            "event": f"lifewise.notification.{kind}",
            "alert_id": alert_id,
            "event_id": event_id,
            "item": item,
            "message": message,
            "justification": justification,
            "actions": actions,
            "timestamp": utc_iso(),
        }

    def _dispatch_http(
        self,
        *,
        url: str,
        channel: str,
        target: str,
        alert_id: str | None,
        event_id: str | None,
        kind: str,
        payload: dict[str, Any],
    ) -> dict[str, Any]:
        try:
            status_code, body = self.sender(url, payload, self.timeout)
            ok = 200 <= status_code < 300
            error = None if ok else f"HTTP {status_code}: {body[:200]}"
            return self.db.record_notification(
                alert_id=alert_id,
                event_id=event_id,
                channel=channel,
                target=target,
                kind=kind,
                status="sent" if ok else "failed",
                http_status=status_code,
                error=error,
                payload=payload,
            )
        except Exception as exc:
            error = f"{type(exc).__name__}: {str(exc)[:200]}"
            logger.warning("Échec notification (%s -> %s): %s", channel, target, error)
            return self.db.record_notification(
                alert_id=alert_id,
                event_id=event_id,
                channel=channel,
                target=target,
                kind=kind,
                status="failed",
                http_status=None,
                error=error,
                payload=payload,
            )

"""Modèles Pydantic v2 et exemples OpenAPI pour l'API commune LIFEWISE (S3 — Tâche 4.5)."""
from __future__ import annotations

import re
from typing import Any, Literal
from zoneinfo import ZoneInfo

from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator

HHMM_RE = re.compile(r"^([01]\d|2[0-3]):[0-5]\d$")


class VisionObjectIn(BaseModel):
    label: str = Field(..., min_length=1, examples=["keys"])
    confidence: float = Field(..., ge=0.0, le=1.0, examples=[0.92])


class DecisionContextIn(BaseModel):
    model_config = ConfigDict(extra="allow")

    collection_enabled: bool = Field(default=True, examples=[True])
    departure_detected: bool | None = Field(default=True, examples=[True])
    image_usable: bool = Field(default=True, examples=[True])
    expected_items: list[str] = Field(default_factory=lambda: ["keys", "wallet"])
    calendar_event_soon: bool = Field(default=False, examples=[True])


class DecisionVisionIn(BaseModel):
    model_config = ConfigDict(extra="allow")

    status: str = Field(default="success", examples=["success"])
    evaluated_labels: list[str] = Field(default_factory=list, examples=[["keys", "wallet"]])
    objects: list[VisionObjectIn] | None = Field(default=None)
    objects_seen: list[VisionObjectIn] | None = Field(default=None)
    error: dict[str, Any] | None = Field(default=None)


class DecisionCreateRequest(BaseModel):
    model_config = ConfigDict(
        json_schema_extra={
            "examples": [
                {
                    "event_id": "evt-004",
                    "source": "phone",
                    "use_slm": False,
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
            ]
        }
    )

    event_id: str = Field(..., min_length=1, examples=["evt-004"])
    source: str = Field(default="api", min_length=1, examples=["phone"])
    use_slm: bool = Field(default=False, description="Activer la rédaction par SLM (Ollama) avec repli déterministe.")
    context: DecisionContextIn
    vision: DecisionVisionIn


class NotificationRecordOut(BaseModel):
    id: str
    alert_id: str | None = None
    event_id: str | None = None
    channel: str
    target: str
    kind: str
    status: str
    http_status: int | None = None
    error: str | None = None
    sent_at: str


class DecisionCreateResponse(BaseModel):
    model_config = ConfigDict(
        json_schema_extra={
            "examples": [
                {
                    "event_id": "evt-004",
                    "decision_id": "dec_9f2a1c3b4d5e",
                    "alert_id": "alt_1a2b3c4d5e6f",
                    "decision": "verification_recommended",
                    "status": "evaluated",
                    "alert": True,
                    "item": "wallet",
                    "missing_objects": ["wallet"],
                    "message": "Pensez à vérifier votre portefeuille avant de partir.",
                    "justification": "Un départ a été détecté et le portefeuille n'a pas été reconnu dans l'image analysée.",
                    "reason_code": "NOT_RECOGNIZED",
                    "mode": "rule_only",
                    "slm_model": None,
                    "slm_called": False,
                    "slm_accepted": False,
                    "notification": {
                        "id": "ntf_7a8b9c0d1e2f",
                        "alert_id": "alt_1a2b3c4d5e6f",
                        "event_id": "evt-004",
                        "channel": "ntfy",
                        "target": "https://ntfy.sh/lifewise-alertes-demo",
                        "kind": "initial",
                        "status": "sent",
                        "http_status": 200,
                        "error": None,
                        "sent_at": "2026-12-09T21:30:00Z",
                    },
                    "created_at": "2026-12-09T21:30:00Z",
                }
            ]
        }
    )

    event_id: str
    decision_id: str
    alert_id: str | None = None
    decision: Literal["no_alert", "verification_recommended", "insufficient_evidence"]
    status: Literal["evaluated", "insufficient_data"]
    alert: bool
    item: str | None = None
    missing_objects: list[str] = Field(default_factory=list)
    message: str | None = None
    justification: str | None = None
    reason_code: str
    mode: str
    slm_model: str | None = None
    slm_called: bool
    slm_accepted: bool
    notification: NotificationRecordOut | None = None
    created_at: str


class AlertOut(BaseModel):
    id: str
    decision_id: str
    event_id: str
    item: str | None = None
    message: str
    justification: str
    reason_code: str
    status: Literal["pending", "reminded", "ignored"]
    remind_at: str | None = None
    reminder_sent: bool
    last_action: str | None = None
    responded_at: str | None = None
    created_at: str
    updated_at: str


class AlertListResponse(BaseModel):
    count: int
    items: list[AlertOut]


class AlertResponseRequest(BaseModel):
    model_config = ConfigDict(
        json_schema_extra={
            "examples": [
                {"action": "remind_in_5_minutes"},
                {"action": "ignore"},
            ]
        }
    )

    action: Literal["remind_in_5_minutes", "remind_5min", "ignore"]
    response_id: str | None = Field(default=None, min_length=1)
    remind_delay_seconds: int | None = Field(default=None, ge=1, le=3600)


class AlertResponseOut(BaseModel):
    id: str
    alert_id: str
    decision_id: str
    event_id: str
    action: Literal["remind_in_5_minutes", "ignore"]
    canonical_action: Literal["remind_5min", "ignore"]
    remind_at: str | None = None
    responded_at: str
    status: Literal["reminded", "ignored"]
    idempotent_replay: bool


class ObservationCorrectionRequest(BaseModel):
    model_config = ConfigDict(
        json_schema_extra={
            "examples": [
                {"label": "wallet", "corrected_label": "wallet"},
                {"label": "keys", "state": "not_seen"},
            ]
        }
    )

    label: str = Field(..., min_length=1)
    corrected_label: str | None = None
    state: Literal["seen", "not_seen", "unknown"] | None = None

    @model_validator(mode="after")
    def resolve_correction(self) -> "ObservationCorrectionRequest":
        if self.state is not None and self.corrected_label is None:
            self.corrected_label = self.label if self.state == "seen" else None
        return self


class SettingsOut(BaseModel):
    collection_enabled: bool
    collection_active: bool
    consent_granted: bool
    frequency: Literal["normal", "reduced"]
    alert_min_interval_seconds: int | None = None
    active_start: str
    active_end: str
    timezone: str
    expected_items: list[str]
    notification_channel: Literal["ntfy", "webhook", "console", "disabled"]
    ntfy_server_url: str
    ntfy_topic: str
    webhook_url: str | None = None


class SettingsUpdateRequest(BaseModel):
    model_config = ConfigDict(
        json_schema_extra={
            "examples": [
                {
                    "collection_enabled": True,
                    "frequency": "normal",
                    "active_start": "07:00",
                    "active_end": "22:30",
                    "notification_channel": "ntfy",
                    "ntfy_topic": "lifewise-alertes-demo",
                }
            ]
        }
    )

    collection_enabled: bool | None = None
    collection_active: bool | None = None
    consent_granted: bool | None = None
    frequency: Literal["normal", "reduced"] | None = None
    alert_min_interval_seconds: int | None = Field(default=None, ge=0, le=86400)
    active_start: str | None = None
    active_end: str | None = None
    timezone: str | None = None
    expected_items: list[str] | None = None
    notification_channel: Literal["ntfy", "webhook", "console", "disabled"] | None = None
    ntfy_server_url: str | None = Field(default=None, min_length=1)
    ntfy_topic: str | None = Field(default=None, min_length=1)
    webhook_url: str | None = None

    @field_validator("active_start", "active_end")
    @classmethod
    def check_hhmm(cls, value: str | None) -> str | None:
        if value is not None and not HHMM_RE.match(value):
            raise ValueError("Format d'heure invalide (attendu HH:MM).")
        return value

    @field_validator("timezone")
    @classmethod
    def check_timezone(cls, value: str | None) -> str | None:
        if value is not None:
            try:
                ZoneInfo(value)
            except Exception as exc:
                raise ValueError(f"Fuseau horaire inconnu: {value}") from exc
        return value


class TestNotificationRequest(BaseModel):
    model_config = ConfigDict(
        json_schema_extra={
            "examples": [
                {
                    "message": "Test LIFEWISE : pensez à vérifier votre portefeuille.",
                    "justification": "Notification de test envoyée depuis l'API S3.",
                }
            ]
        }
    )

    message: str = Field(
        default="Test LIFEWISE : la réception des notifications sur téléphone fonctionne.",
        min_length=1,
    )
    justification: str = Field(default="Test manuel depuis l'API S3.")

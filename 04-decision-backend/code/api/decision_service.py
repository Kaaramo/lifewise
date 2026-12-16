"""Pont entre le moteur décisionnel S2 (règles + SLM hybride) et l'API S3."""
from __future__ import annotations

import sys
from datetime import datetime, timezone
from pathlib import Path
from typing import Any
from zoneinfo import ZoneInfo

SLM_BENCHMARK_DIR = Path(__file__).resolve().parents[1] / "slm_benchmark"
if str(SLM_BENCHMARK_DIR) not in sys.path:
    sys.path.insert(0, str(SLM_BENCHMARK_DIR))

from run_pipeline_hybrid import execute as run_hybrid_pipeline  # noqa: E402

from .config import AppConfig
from .database import Database, utc_now


def _within_operating_hours(settings: dict[str, Any], now_utc: datetime) -> bool:
    tz_name = settings.get("timezone", "Africa/Casablanca")
    try:
        local_now = now_utc.astimezone(ZoneInfo(tz_name))
    except Exception:
        local_now = now_utc
    active_start = settings.get("active_start", "00:00")
    active_end = settings.get("active_end", "23:59")
    current_hhmm = local_now.strftime("%H:%M")
    return active_start <= current_hhmm <= active_end


def normalize_case_input(payload: dict[str, Any], default_expected_items: list[str]) -> dict[str, Any]:
    """
    Normalise l'entrée vers le format attendu par le pipeline S2.

    Accepte :
    1) Le format S2 (`contrat_api_proposition.md`) : context + vision.
    2) Le format contrat 0.1.0 Data/Vision (`quality`, `measurements`, `objects_seen`).
    """
    raw_context = dict(payload.get("context") or {})
    raw_vision = dict(payload.get("vision") or {})

    # Compatibilité avec le format contrat 0.1.0 (Data context.updated)
    if "quality" in raw_context and "image_usable" not in raw_context:
        quality = raw_context["quality"] or {}
        raw_context["image_usable"] = bool(quality.get("image_usable", False))
        raw_context["selected_image_id"] = quality.get("selected_image_id")
    if "measurements" in raw_context and "departure_detected" not in raw_context:
        door_open = any(
            m.get("sensor") == "door" and m.get("value") == "open"
            for m in raw_context["measurements"]
        )
        motion = any(
            m.get("sensor") == "motion" and m.get("value") is True
            for m in raw_context["measurements"]
        )
        raw_context["departure_detected"] = door_open or motion
    if "agenda" in raw_context and "calendar_event_soon" not in raw_context:
        raw_context["calendar_event_soon"] = len(raw_context["agenda"]) > 0

    if "expected_items" not in raw_context:
        raw_context["expected_items"] = list(default_expected_items)

    # Compatibilité avec le format contrat 0.1.0 (Vision vision.objects)
    if raw_vision.get("objects_seen") is not None and raw_vision.get("objects") is None:
        raw_vision["objects"] = raw_vision["objects_seen"]
        raw_vision.setdefault("status", "success")
        if not raw_vision.get("evaluated_labels"):
            raw_vision["evaluated_labels"] = list(raw_context.get("expected_items", []))
    if raw_vision.get("objects") is None:
        raw_vision["objects"] = []

    return {
        "id": payload["event_id"],
        "context": raw_context,
        "vision": raw_vision,
    }


def evaluate_and_persist(
    *,
    payload: dict[str, Any],
    db: Database,
    config: AppConfig,
    use_slm: bool = False,
) -> tuple[dict[str, Any], bool]:
    """
    Exécute les règles S2 (+ SLM optionnel), applique les réglages persistés,
    enregistre l'événement dans SQLite et indique s'il faut notifier.
    """
    settings = db.get_settings()
    case = normalize_case_input(payload, settings.get("expected_items", ["keys", "wallet", "phone"]))

    # Si la collecte ou le consentement est désactivé dans les réglages globaux,
    # le backend force collection_enabled=False (exigence 6.4 Mobile / RGPD).
    if not settings.get("collection_enabled", True) or not settings.get("consent_granted", True):
        case["context"]["collection_enabled"] = False

    model = config.slm_model if use_slm else None
    pipeline_result = run_hybrid_pipeline(case, model=model, host=config.ollama_host)

    suppress_alert = False
    suppression_reason: str | None = None
    now = utc_now()

    if pipeline_result["decision"]["decision"] == "verification_recommended":
        if not _within_operating_hours(settings, now):
            suppress_alert = True
            suppression_reason = "OUTSIDE_OPERATING_HOURS"
        else:
            min_interval = settings.get("alert_min_interval_seconds") or 0
            if settings.get("frequency") == "reduced" and min_interval < 300:
                min_interval = 300
            if min_interval > 0:
                last_alert = db.get_last_alert_time()
                if last_alert is not None and (now - last_alert).total_seconds() < min_interval:
                    suppress_alert = True
                    suppression_reason = "ALERT_COOLDOWN_ACTIVE"

    stored = db.record_decision_event(
        event_id=payload["event_id"],
        source=payload.get("source", "api"),
        context_payload=case["context"],
        vision_payload=case["vision"],
        pipeline_result=pipeline_result,
        suppress_alert=suppress_alert,
        suppression_reason=suppression_reason,
    )
    should_notify = stored["alert"]
    return stored, should_notify

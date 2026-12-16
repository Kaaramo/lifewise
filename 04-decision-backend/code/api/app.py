"""API REST FastAPI commune LIFEWISE — Sprint S3 (Tâches 4.5, 4.6, 4.7)."""
from __future__ import annotations

import asyncio
import contextlib
import logging
from contextlib import asynccontextmanager
from typing import Any

from fastapi import FastAPI, HTTPException, Query, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.encoders import jsonable_encoder
from fastapi.responses import JSONResponse

from .config import AppConfig
from .database import Database
from .decision_service import contract_decision, evaluate_and_persist
from .models import (
    AlertListResponse,
    AlertOut,
    AlertResponseOut,
    AlertResponseRequest,
    DecisionCreateRequest,
    DecisionCreateResponse,
    NotificationRecordOut,
    ObservationCorrectionRequest,
    SettingsOut,
    SettingsUpdateRequest,
    TestNotificationRequest,
    UserResponseMessage,
)
from .notifications import HttpSender, NotificationService

logger = logging.getLogger("lifewise.api")


def dispatch_due_reminders(db: Database, notifier: NotificationService) -> list[dict[str, Any]]:
    """Envoie les rappels programmés dont l'échéance (remind_at) est atteinte."""
    sent_records: list[dict[str, Any]] = []
    for alert in db.get_due_reminders():
        record = notifier.send_alert(
            alert_id=alert["id"],
            event_id=alert["event_id"],
            item=alert["item"],
            message=alert["message"],
            justification=f"Rappel programmé (5 min) : {alert['justification']}",
            kind="reminder",
        )
        db.mark_reminder_sent(alert["id"])
        sent_records.append(record)
    return sent_records


def create_app(
    config: AppConfig | None = None,
    *,
    db: Database | None = None,
    notification_sender: HttpSender | None = None,
    enable_reminder_worker: bool = True,
) -> FastAPI:
    cfg = config or AppConfig.from_env()
    database = db or Database(cfg.db_path, cfg)
    notifier = NotificationService(database, cfg, sender=notification_sender)

    @asynccontextmanager
    async def lifespan(application: FastAPI):
        worker_task: asyncio.Task[None] | None = None
        if enable_reminder_worker:
            async def _reminder_loop() -> None:
                while True:
                    try:
                        dispatch_due_reminders(database, notifier)
                    except Exception as exc:
                        logger.warning("Erreur boucle rappels: %s", exc)
                    await asyncio.sleep(cfg.reminder_poll_interval_seconds)

            worker_task = asyncio.create_task(_reminder_loop())
        try:
            yield
        finally:
            if worker_task is not None:
                worker_task.cancel()
                with contextlib.suppress(asyncio.CancelledError):
                    await worker_task

    app = FastAPI(
        title="LIFEWISE — API Commune Backend (S3)",
        description=(
            "API REST commune aux applications Mobile et Web, aux services Data et Vision.\n\n"
            "Fonctionnalités S3 :\n"
            "- **Décisions (`POST /api/v1/decisions`)** : exécution du pipeline S2 (règles + SLM optionnel) "
            "et journalisation SQLite.\n"
            "- **Alertes & Réponses (`GET /api/v1/alerts`, `POST /api/v1/alerts/{id}/responses`)** : "
            "gestion des réponses utilisateur (`remind_in_5_minutes` / `remind_5min`, `confirm`, `ignore`).\n"
            "- **Notifications Mobiles (`ntfy` / Webhook HTTP)** : envoi réel sur téléphone + rappels programmés.\n"
            "- **Historique & Corrections (`GET /api/v1/history`, `POST /api/v1/history/{event_id}/corrections`)**.\n"
            "- **Réglages (`GET/PATCH /api/v1/settings`)** : activation/arrêt collecte, plages horaires, canal mobile."
        ),
        version="1.0.0",
        lifespan=lifespan,
    )

    app.state.config = cfg
    app.state.db = database
    app.state.notifier = notifier

    app.add_middleware(
        CORSMiddleware,
        allow_origins=["*"],
        allow_credentials=False,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    @app.exception_handler(RequestValidationError)
    async def validation_exception_handler(_: Request, exc: RequestValidationError) -> JSONResponse:
        errors = jsonable_encoder(exc.errors(), exclude={"ctx"})
        # Si le JSON brut est invalide (json_invalid), retourner 400 conformément au contrat API.
        for err in exc.errors():
            if err.get("type") == "json_invalid":
                return JSONResponse(
                    status_code=400,
                    content={"detail": "JSON invalide.", "errors": errors},
                )
        return JSONResponse(status_code=422, content={"detail": errors})

    # ------------------------------------------------------------------
    # Santé
    # ------------------------------------------------------------------

    def _health_payload() -> dict[str, Any]:
        settings = database.get_settings()
        return {
            "status": "ok",
            "service": "lifewise-backend-s3",
            "sqlite_path": str(database.db_path),
            "notification_channel": settings.get("notification_channel"),
            "collection_enabled": settings.get("collection_enabled"),
            "slm_model": cfg.slm_model,
        }

    @app.get("/health", tags=["Santé"], summary="Vérifier l'état du backend")
    def health() -> dict[str, Any]:
        return _health_payload()

    @app.get("/api/v1/health", tags=["Santé"], summary="Vérifier l'état du backend (v1)")
    def health_v1() -> dict[str, Any]:
        return _health_payload()

    # ------------------------------------------------------------------
    # Décisions (4.5 + 4.6 + 4.7)
    # ------------------------------------------------------------------

    @app.post(
        "/api/v1/decisions",
        response_model=DecisionCreateResponse,
        status_code=201,
        tags=["Décisions"],
        summary="Exécuter le pipeline décisionnel et notifier si autorisé",
    )
    def create_decision(body: DecisionCreateRequest) -> dict[str, Any]:
        payload = body.model_dump(mode="json", exclude_unset=True)
        try:
            stored, should_notify = evaluate_and_persist(
                payload=payload,
                db=database,
                config=cfg,
                use_slm=body.use_slm,
            )
        except ValueError as exc:
            raise HTTPException(status_code=409, detail=str(exc)) from exc
        notification_record = stored.pop("notification", None)
        if should_notify and stored["alert_id"] and stored["message"]:
            notification_record = notifier.send_alert(
                alert_id=stored["alert_id"],
                event_id=stored["event_id"],
                item=stored["item"],
                message=stored["message"],
                justification=stored["justification"] or "",
                kind="initial",
            )
        return {
            **stored,
            "notification": notification_record,
            "decision_created": contract_decision(stored, payload),
        }

    # ------------------------------------------------------------------
    # Alertes & Réponses (4.5 + 4.6 + 4.7)
    # ------------------------------------------------------------------

    @app.get(
        "/api/v1/alerts",
        response_model=AlertListResponse,
        tags=["Alertes & Réponses"],
        summary="Lister les alertes enregistrées",
    )
    def list_alerts(
        status: str | None = Query(default=None, pattern="^(pending|reminded|ignored|confirmed)$"),
        limit: int = Query(default=50, ge=1, le=200),
        offset: int = Query(default=0, ge=0),
    ) -> dict[str, Any]:
        items = database.list_alerts(status=status, limit=limit, offset=offset)
        return {"count": len(items), "items": items}

    @app.get(
        "/api/v1/alerts/{alert_id}",
        response_model=AlertOut,
        tags=["Alertes & Réponses"],
        summary="Consulter le détail d'une alerte",
    )
    def get_alert(alert_id: str) -> dict[str, Any]:
        alert = database.get_alert(alert_id)
        if alert is None:
            raise HTTPException(status_code=404, detail=f"Alerte introuvable: {alert_id}")
        return alert

    @app.post(
        "/api/v1/alerts/{alert_id}/responses",
        response_model=AlertResponseOut,
        tags=["Alertes & Réponses"],
        summary="Enregistrer la réponse utilisateur (rappeler dans 5 min, je l'ai ou ignorer)",
    )
    def respond_to_alert(alert_id: str, body: AlertResponseRequest) -> dict[str, Any]:
        delay = (
            body.remind_delay_seconds
            if body.remind_delay_seconds is not None
            else cfg.reminder_delay_seconds
        )
        try:
            return database.record_response(
                alert_id=alert_id,
                action=body.action,
                response_id=body.response_id,
                remind_delay_seconds=delay,
            )
        except KeyError as exc:
            raise HTTPException(status_code=404, detail=f"Alerte introuvable: {alert_id}") from exc
        except ValueError as exc:
            raise HTTPException(status_code=400, detail=str(exc)) from exc

    @app.post("/api/v1/responses", response_model=AlertResponseOut, tags=["Alertes & Réponses"])
    def receive_mobile_response(body: UserResponseMessage) -> dict[str, Any]:
        alert_id = database.find_alert_id(body.event_id, body.decision_id)
        if alert_id is None:
            raise HTTPException(status_code=404, detail="Alerte introuvable pour cette décision.")
        try:
            return database.record_response(
                alert_id=alert_id,
                action=body.action,
                response_id=body.id,
                remind_delay_seconds=cfg.reminder_delay_seconds,
                responded_at=body.timestamp.isoformat(),
            )
        except KeyError as exc:
            raise HTTPException(status_code=404, detail="Alerte introuvable.") from exc
        except ValueError as exc:
            raise HTTPException(status_code=409, detail=str(exc)) from exc

    # ------------------------------------------------------------------
    # Historique & Corrections (4.5 + 4.7)
    # ------------------------------------------------------------------

    @app.get(
        "/api/v1/history",
        tags=["Historique"],
        summary="Consulter l'historique complet depuis SQLite",
    )
    def get_history(
        only_alerts: bool = Query(default=False),
        event_id: str | None = Query(default=None),
        limit: int = Query(default=50, ge=1, le=200),
        offset: int = Query(default=0, ge=0),
    ) -> dict[str, Any]:
        items = database.get_history(
            only_alerts=only_alerts,
            event_id=event_id,
            limit=limit,
            offset=offset,
        )
        return {"count": len(items), "items": items}

    @app.post(
        "/api/v1/history/{event_id}/corrections",
        tags=["Historique"],
        summary="Corriger une observation Vision dans SQLite",
    )
    def correct_observation(event_id: str, body: ObservationCorrectionRequest) -> dict[str, Any]:
        try:
            return database.correct_observation(
                event_id=event_id,
                label=body.label,
                corrected_label=body.corrected_label,
            )
        except KeyError as exc:
            raise HTTPException(
                status_code=404,
                detail=f"Observation introuvable pour {event_id} ({body.label}).",
            ) from exc

    @app.delete(
        "/api/v1/history",
        tags=["Historique"],
        summary="Effacer l'historique (usage démonstration / réinitialisation)",
    )
    def delete_history() -> dict[str, Any]:
        deleted = database.delete_history()
        return {"deleted_events": deleted}

    # ------------------------------------------------------------------
    # Réglages (4.5 + 4.7)
    # ------------------------------------------------------------------

    @app.get(
        "/api/v1/settings",
        response_model=SettingsOut,
        tags=["Réglages"],
        summary="Lire les réglages courants",
    )
    def get_settings() -> dict[str, Any]:
        return database.get_settings()

    def _apply_settings_update(body: SettingsUpdateRequest) -> dict[str, Any]:
        patch = body.model_dump(exclude_unset=True)
        current = database.get_settings()
        new_start = patch.get("active_start", current.get("active_start", "06:00"))
        new_end = patch.get("active_end", current.get("active_end", "23:00"))
        if new_start >= new_end:
            raise HTTPException(
                status_code=422,
                detail="Plage invalide : active_start doit précéder active_end.",
            )
        return database.update_settings(patch)

    @app.patch(
        "/api/v1/settings",
        response_model=SettingsOut,
        tags=["Réglages"],
        summary="Modifier partiellement les réglages",
    )
    def patch_settings(body: SettingsUpdateRequest) -> dict[str, Any]:
        return _apply_settings_update(body)

    @app.put(
        "/api/v1/settings",
        response_model=SettingsOut,
        tags=["Réglages"],
        summary="Mettre à jour les réglages",
    )
    def put_settings(body: SettingsUpdateRequest) -> dict[str, Any]:
        return _apply_settings_update(body)

    # ------------------------------------------------------------------
    # Notifications & Rappels (4.6)
    # ------------------------------------------------------------------

    @app.post(
        "/api/v1/notifications/test",
        response_model=NotificationRecordOut,
        tags=["Notifications"],
        summary="Envoyer une notification de test vers le téléphone configuré",
    )
    def send_test_notification(body: TestNotificationRequest) -> dict[str, Any]:
        return notifier.send_alert(
            alert_id=None,
            event_id=None,
            item=None,
            message=body.message,
            justification=body.justification,
            kind="test",
        )

    @app.post(
        "/api/v1/reminders/dispatch",
        tags=["Notifications"],
        summary="Déclencher immédiatement les rappels arrivés à échéance",
    )
    def trigger_due_reminders() -> dict[str, Any]:
        dispatched = dispatch_due_reminders(database, notifier)
        return {"dispatched_count": len(dispatched), "notifications": dispatched}

    return app


app = create_app()

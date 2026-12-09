"""Configuration du service Backend LIFEWISE (Sprint S3)."""
from __future__ import annotations

import os
from dataclasses import dataclass
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
DEFAULT_DB_PATH = BASE_DIR / "data" / "lifewise.db"


@dataclass(frozen=True)
class AppConfig:
    """Paramètres runtime chargés depuis les variables d'environnement."""

    db_path: Path
    ollama_host: str
    slm_model: str | None
    notification_channel: str
    ntfy_server_url: str
    ntfy_topic: str
    webhook_url: str | None
    public_url: str | None
    reminder_delay_seconds: int
    reminder_poll_interval_seconds: float

    @classmethod
    def from_env(cls) -> "AppConfig":
        raw_db = os.getenv("LIFEWISE_DB_PATH")
        db_path = Path(raw_db) if raw_db else DEFAULT_DB_PATH
        raw_model = os.getenv("LIFEWISE_SLM_MODEL", "").strip()
        return cls(
            db_path=db_path,
            ollama_host=os.getenv("LIFEWISE_OLLAMA_HOST", "http://localhost:11434"),
            slm_model=raw_model or None,
            notification_channel=os.getenv("LIFEWISE_NOTIFICATION_CHANNEL", "ntfy"),
            ntfy_server_url=os.getenv("LIFEWISE_NTFY_SERVER", "https://ntfy.sh").rstrip("/"),
            ntfy_topic=os.getenv("LIFEWISE_NTFY_TOPIC", "lifewise-alertes-demo"),
            webhook_url=os.getenv("LIFEWISE_WEBHOOK_URL", "").strip() or None,
            public_url=os.getenv("LIFEWISE_PUBLIC_URL", "").strip().rstrip("/") or None,
            reminder_delay_seconds=int(os.getenv("LIFEWISE_REMINDER_DELAY_SECONDS", "300")),
            reminder_poll_interval_seconds=float(
                os.getenv("LIFEWISE_REMINDER_POLL_SECONDS", "5.0")
            ),
        )

"""Script CLI pour tester l'envoi d'une vraie notification sur téléphone (ntfy / Webhook)."""
from __future__ import annotations

import argparse
import json
import os
import sys
from pathlib import Path

API_DIR = Path(__file__).resolve().parent
CODE_DIR = API_DIR.parent
if str(CODE_DIR) not in sys.path:
    sys.path.insert(0, str(CODE_DIR))

from api.config import AppConfig  # noqa: E402
from api.database import Database  # noqa: E402
from api.notifications import NotificationService  # noqa: E402


def main() -> None:
    parser = argparse.ArgumentParser(description="Tester l'envoi de notification mobile LIFEWISE (S3).")
    parser.add_argument("--topic", default=None, help="Topic ntfy cible (ex: lifewise-aymane-test)")
    parser.add_argument("--channel", default="ntfy", choices=["ntfy", "webhook", "console"])
    parser.add_argument("--webhook-url", default=None, help="URL webhook si --channel webhook")
    parser.add_argument(
        "--message",
        default="Pensez à vérifier votre portefeuille avant de partir.",
        help="Message de test envoyé sur le téléphone.",
    )
    args = parser.parse_args()

    if args.topic:
        os.environ["LIFEWISE_NTFY_TOPIC"] = args.topic
    if args.channel:
        os.environ["LIFEWISE_NOTIFICATION_CHANNEL"] = args.channel
    if args.webhook_url:
        os.environ["LIFEWISE_WEBHOOK_URL"] = args.webhook_url

    config = AppConfig.from_env()
    db = Database(config.db_path, config)
    if args.topic or args.channel or args.webhook_url:
        db.update_settings(
            {
                "notification_channel": config.notification_channel,
                "ntfy_topic": config.ntfy_topic,
                "webhook_url": config.webhook_url,
            }
        )

    notifier = NotificationService(db, config)
    result = notifier.send_alert(
        alert_id=None,
        event_id="evt-test-mobile",
        item="wallet",
        message=args.message,
        justification="Test de réception mobile S3 (tâche 4.6).",
        kind="test",
    )
    print(json.dumps(result, ensure_ascii=False, indent=2))
    if result["status"] != "sent":
        raise SystemExit(1)


if __name__ == "__main__":
    main()

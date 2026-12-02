"""Génère un contexte, crée la base ou rejoue la trace d'exemple."""

import argparse
from contextlib import closing
import json
from pathlib import Path

from alert_history import connect_history, record_trace
from backend_context import DATA_DIR, build_context

TRACE_PATH = DATA_DIR / "documents/exemples/chaine-complete.json"


def read_json(path):
    return json.loads(path.read_text(encoding="utf-8"))


def render(value):
    return json.dumps(value, ensure_ascii=False, indent=2) + "\n"


def demo_messages():
    original = read_json(TRACE_PATH)
    context = next(message for message in original if message["type"] == "context.updated")
    selected = next(message for message in original if message["type"] == "image.selected")
    measurements = [message for message in original if message["type"] == "sensor.measurement"]
    generated = build_context(
        context["event_id"], context["timestamp"], measurements, selected,
        context["quality"]["rejected_images"], context["agenda"],
        scenario_id=context.get("scenario_id"),
        measurement_max_age_seconds=context["quality"]["measurement_max_age_seconds"],
    )
    return [
        {**generated, "id": context["id"]} if message["id"] == context["id"] else message
        for message in original
    ]


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    commands = parser.add_subparsers(dest="command", required=True)
    context = commands.add_parser("context", help="Construire le message context.updated.")
    context.add_argument("input", type=Path)
    context.add_argument("--output", type=Path)
    init_db = commands.add_parser("init-db", help="Créer la base de l'historique.")
    init_db.add_argument("database", type=Path)
    demo = commands.add_parser("demo", help="Rejouer la trace d'exemple et afficher les alertes.")
    demo.add_argument("--database", type=Path, required=True)
    args = parser.parse_args()

    if args.command == "context":
        result = render(build_context(**read_json(args.input)))
        if args.output is None:
            print(result, end="")
        else:
            args.output.write_text(result, encoding="utf-8")
        return

    with closing(connect_history(args.database)) as connection:
        if args.command == "init-db":
            print(args.database)
            return
        record_trace(connection, demo_messages())
        rows = connection.execute(
            """SELECT event_id, observed_label, confidence, missing_objects_json, action
               FROM alert_history ORDER BY decision_at, observed_label, response_at"""
        )
        print(render([dict(row) for row in rows]), end="")


if __name__ == "__main__":
    main()

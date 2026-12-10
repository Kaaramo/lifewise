"""Mesure les décisions et latences du pilote à partir de scénarios annotés."""
from __future__ import annotations

import argparse
import csv
import json
from datetime import datetime
from pathlib import Path
from statistics import median, quantiles
from uuid import uuid4

import httpx

from pilot import add_image_options, build_image_request, image_components, read_json, submit_decision

SIMULATED_SCENARIOS = Path(__file__).with_name("slm_benchmark") / "scenarios.json"
ALERT = "verification_recommended"
DECISIONS = {"no_alert", ALERT, "insufficient_evidence"}
FIELDS = (
    "scenario_id", "event_id", "source", "mode", "expected_decision", "expected_item",
    "actual_decision", "actual_item", "reason_code", "correct", "false_alert",
    "wrong_item_alert", "preprocessing_ms", "vision_ms", "api_ms",
    "notification_channel", "notification_status", "captured_at", "phone_received_at", "end_to_end_ms",
)


def score(expected, decision):
    expected_alert = expected["decision"] == ALERT
    actual_alert = decision["decision"] == ALERT
    item_matches = decision["item"] == expected.get("item")
    return {
        "correct": decision["decision"] == expected["decision"] and (not expected_alert or item_matches),
        "false_alert": actual_alert and not expected_alert,
        "wrong_item_alert": actual_alert and expected_alert and not item_matches,
    }


def elapsed_ms(start: str, end: str) -> float:
    first, last = (datetime.fromisoformat(value.replace("Z", "+00:00")) for value in (start, end))
    if first.utcoffset() is None or last.utcoffset() is None or last < first:
        raise ValueError("Les horodatages doivent inclure leur fuseau et être dans l'ordre capture/réception.")
    return (last - first).total_seconds() * 1000


def summarize(rows):
    total = len(rows)
    correct = sum(row["correct"] for row in rows)
    false_alerts = sum(row["false_alert"] for row in rows)
    negatives = sum(row["expected_decision"] != ALERT for row in rows)
    latencies = [row["end_to_end_ms"] for row in rows if row["end_to_end_ms"] is not None]
    p95 = quantiles(latencies, n=100, method="inclusive")[94] if len(latencies) > 1 else None
    return {
        "mode": rows[0]["mode"],
        "scenario_count": total,
        "correct_decisions": correct,
        "accuracy": correct / total,
        "false_alerts": false_alerts,
        "false_alert_rate": false_alerts / negatives if negatives else None,
        "wrong_item_alerts": sum(row["wrong_item_alert"] for row in rows),
        "alerts_sent": sum(
            row["notification_status"] == "sent" and row["notification_channel"] in ("ntfy", "webhook")
            for row in rows
        ),
        "phone_receipt_count": len(latencies),
        "end_to_end_p50_ms": median(latencies) if latencies else None,
        "end_to_end_p95_ms": p95,
    }


def add_receipts(rows, receipts):
    if rows[0]["mode"] != "image_live":
        raise ValueError("La mesure jusqu'au téléphone exige une exécution image avec Vision réelle.")
    by_event = {row["event_id"]: row for row in rows}
    for event_id, received_at in receipts.items():
        row = by_event.get(event_id)
        if (
            not row or row["notification_status"] != "sent"
            or row["notification_channel"] not in ("ntfy", "webhook") or not row["captured_at"]
        ):
            raise ValueError(f"Réception sans envoi et capture correspondants : {event_id}")
        row["end_to_end_ms"] = elapsed_ms(row["captured_at"], received_at)
        row["phone_received_at"] = received_at


def write_report(rows, directory):
    directory.mkdir(parents=True, exist_ok=True)
    with (directory / "details.csv").open("w", newline="", encoding="utf-8") as output:
        writer = csv.DictWriter(output, fieldnames=FIELDS)
        writer.writeheader()
        writer.writerows(rows)
    (directory / "details.json").write_text(json.dumps(rows, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    summary = json.dumps(summarize(rows), ensure_ascii=False, indent=2)
    (directory / "summary.json").write_text(summary + "\n", encoding="utf-8")
    print(summary)


def run_cases(args, cases, parser):
    if not cases or len({case["id"] for case in cases}) != len(cases):
        parser.error("Fournir une liste non vide de scénarios aux identifiants uniques.")
    for case in cases:
        expected = case["expected"]
        if expected["decision"] not in DECISIONS or (expected["decision"] == ALERT and not expected.get("item")):
            parser.error(f"Décision attendue invalide pour {case['id']}.")
        if args.manifest and not Path(args.manifest.parent, case["image"]).is_file():
            parser.error(f"Image introuvable pour {case['id']} : {case['image']}")
    if args.manifest:
        preprocessor, detect = image_components(args, parser)
        mode = "image_fixture" if args.vision_fixture else "image_live"
    else:
        mode = "api_simulation"
    run_id = uuid4().hex[:10]
    rows = []
    with httpx.Client(base_url=args.api_url, timeout=150) as client:
        health = client.get("/api/v1/health")
        health.raise_for_status()
        if mode != "image_live" and health.json()["notification_channel"] != "disabled":
            parser.error("Pour une simulation, sélectionner le canal disabled sur l'API.")
        for index, case in enumerate(cases):
            event_id = f"s4-{run_id}-{index + 1}"
            if args.manifest:
                image = args.manifest.parent / case["image"]
                payload, timings = build_image_request(case, image, preprocessor, detect, event_id)
            else:
                payload = {
                    "event_id": event_id, "source": "simulator",
                    "context": case["context"], "vision": case["vision"],
                }
                timings = {"preprocessing_ms": None, "vision_ms": None}
            decision, api_ms = submit_decision(client, payload, args.use_slm)
            expected = case["expected"]
            notification = decision.get("notification") or {}
            rows.append({
                "scenario_id": case["id"], "event_id": event_id, "source": payload["source"], "mode": mode,
                "expected_decision": expected["decision"], "expected_item": expected.get("item"),
                "actual_decision": decision["decision"], "actual_item": decision["item"],
                "reason_code": decision["reason_code"], **score(expected, decision), **timings,
                "api_ms": api_ms, "notification_channel": notification.get("channel"),
                "notification_status": notification.get("status"),
                "captured_at": case.get("captured_at"), "phone_received_at": None, "end_to_end_ms": None,
            })
    return rows


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    commands = parser.add_subparsers(dest="command", required=True)
    run = commands.add_parser("run", help="Exécuter les scénarios et écrire le tableau")
    source = run.add_mutually_exclusive_group(required=True)
    source.add_argument("--simulated", action="store_true", help="Utiliser les 18 scénarios S2")
    source.add_argument("--manifest", type=Path, help="Scénarios annotés avec image et résultat attendu")
    run.add_argument("--api-url", default="http://127.0.0.1:8000")
    run.add_argument("--use-slm", action="store_true")
    run.add_argument("--output", type=Path, required=True)
    add_image_options(run)
    report = commands.add_parser("report", help="Intégrer les horaires de réception observés sur le téléphone")
    report.add_argument("--results", type=Path, required=True, help="details.json de la même exécution")
    report.add_argument("--receipts", type=Path, required=True, help="Objet JSON indexé par event_id")
    report.add_argument("--output", type=Path, required=True)
    args = parser.parse_args()
    if args.command == "run":
        cases = read_json(args.manifest or SIMULATED_SCENARIOS)
        rows = run_cases(args, cases, parser)
    else:
        rows = read_json(args.results)
        add_receipts(rows, read_json(args.receipts))
    write_report(rows, args.output)


if __name__ == "__main__":
    main()

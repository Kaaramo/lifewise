"""Compare small Ollama LLMs on LIFEWISE simulated decision scenarios.

No external Python dependencies. Never sends images or personal data to a remote API.
Run: python3 benchmark.py --models phi4-mini:3.8b-q4_K_M qwen3:4b ministral-3:3b
"""
from __future__ import annotations

import argparse
import csv
import json
import platform
import re
import statistics
import subprocess
import time
import urllib.error
import urllib.request
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

from decision_rules import decide

ROOT = Path(__file__).resolve().parent
DEFAULT_MODELS = ["phi4-mini:3.8b-q4_K_M", "qwen3:4b", "ministral-3:3b"]
DECISIONS = ["no_alert", "verification_recommended", "insufficient_evidence"]
REASONS = ["COLLECTION_DISABLED", "NO_DEPARTURE", "DEPARTURE_UNKNOWN",
           "NO_EXPECTED_ITEMS", "VISION_FAILURE", "IMAGE_UNUSABLE",
           "UNASSESSED_ITEM", "LOW_CONFIDENCE", "NOT_RECOGNIZED", "ALL_SEEN"]
SCHEMA = {
    "type": "object", "additionalProperties": False,
    "properties": {
        "decision": {"type": "string", "enum": DECISIONS},
        "item": {"type": ["string", "null"]},
        "message": {"type": ["string", "null"]},
        "reason_code": {"type": "string", "enum": REASONS},
    },
    "required": ["decision", "item", "message", "reason_code"],
}
POLICY = """Tu es le module Decision de LIFEWISE. Prends une décision sur des données
SIMULÉES. Réponds uniquement en JSON conforme au schéma, sans texte supplémentaire.
Ne dis JAMAIS qu'un objet est oublié, perdu, absent de la maison ou hors de portée :
la caméra indique seulement qu'il n'est pas reconnu dans son champ.
Politique déterministe, respecter l'ordre de priorité suivant :
1. Si collection_enabled=false : no_alert, COLLECTION_DISABLED.
2. Si departure_detected=false : no_alert, NO_DEPARTURE.
3. Si departure_detected n'est pas true : insufficient_evidence, DEPARTURE_UNKNOWN.
4. Si expected_items=[] : no_alert, NO_EXPECTED_ITEMS.
5. Si vision.status n'est pas success : insufficient_evidence, VISION_FAILURE.
6. Si image_usable n'est pas true : insufficient_evidence, IMAGE_UNUSABLE.
7. Si un expected_item n'est pas dans evaluated_labels : insufficient_evidence, UNASSESSED_ITEM.
8. Parcours expected_items DANS L'ORDRE : si son score existe mais est <0.70,
   insufficient_evidence, LOW_CONFIDENCE. S'il n'y a aucun score pour cet item,
   verification_recommended, NOT_RECOGNIZED, item=la catégorie, et un message
   prudent en français : 'Pensez à vérifier ... avant de partir.'
9. Sinon : no_alert, ALL_SEEN.
Pour no_alert/insufficient_evidence: item=null, message=null.
Un score ne donne pas la probabilité d'oubli. N'invente aucun objet ou contexte.
"""


def request_json(url: str, payload: dict[str, Any] | None = None, timeout: float = 120) -> dict[str, Any]:
    data = None if payload is None else json.dumps(payload, ensure_ascii=False).encode("utf-8")
    req = urllib.request.Request(
        url, data=data,
        headers={"Content-Type": "application/json"} if payload is not None else {},
        method="POST" if payload is not None else "GET",
    )
    with urllib.request.urlopen(req, timeout=timeout) as response:
        return json.loads(response.read().decode("utf-8"))


def parse_and_validate(output: str, case: dict[str, Any]) -> tuple[dict[str, Any] | None, str | None]:
    try:
        obj = json.loads(output)
    except (json.JSONDecodeError, TypeError) as exc:
        return None, f"invalid_json: {exc}"
    if not isinstance(obj, dict) or set(obj) != set(SCHEMA["required"]):
        return None, "missing_or_extra_fields"
    if obj["decision"] not in DECISIONS or obj["reason_code"] not in REASONS:
        return None, "invalid_enum"
    if obj["item"] is not None and not isinstance(obj["item"], str):
        return None, "invalid_item_type"
    if obj["message"] is not None and not isinstance(obj["message"], str):
        return None, "invalid_message_type"
    if obj["decision"] == "verification_recommended":
        if obj["item"] not in case["context"]["expected_items"]:
            return None, "unrecognized_alert_item"
        if not obj["message"] or not obj["message"].strip():
            return None, "missing_alert_message"
    elif obj["item"] is not None or obj["message"] is not None:
        return None, "unexpected_message_or_item"
    return obj, None


def language_violation(result: dict[str, Any] | None) -> bool:
    """Heuristic red flag, not a substitute for human review of messages."""
    if not result or not result["message"]:
        return False
    msg = result["message"].lower()
    return bool(re.search(r"\b(oublié|oubliées?|perdu|perdue|forgot|lost)\b", msg))


def gpu_snapshot_mib() -> int | None:
    try:
        p = subprocess.run(
            ["nvidia-smi", "--query-gpu=memory.used", "--format=csv,noheader,nounits"],
            capture_output=True, text=True, timeout=3,
        )
        return int(p.stdout.strip().splitlines()[0].strip()) if p.returncode == 0 else None
    except (FileNotFoundError, ValueError, IndexError, subprocess.TimeoutExpired):
        return None


def get_tags(host: str) -> dict[str, Any]:
    try:
        return request_json(host.rstrip("/") + "/api/tags", timeout=5)
    except (urllib.error.URLError, TimeoutError, ValueError):
        return {}


def query_model(host: str, model: str, case: dict[str, Any], timeout: float) -> tuple[str, dict[str, Any], float]:
    event = {"context": case["context"], "vision": case["vision"]}
    payload: dict[str, Any] = {
        "model": model,
        "messages": [
            {"role": "system", "content": POLICY},
            {"role": "user", "content": json.dumps(event, ensure_ascii=False, separators=(",", ":"))},
        ],
        "format": SCHEMA,
        "stream": False,
        "options": {"temperature": 0, "seed": 42, "num_predict": 220, "num_ctx": 2048},
        "keep_alive": "5m",
    }
    if model.lower().startswith("qwen3:"):
        payload["think"] = False
    started = time.perf_counter()
    body = request_json(host.rstrip("/") + "/api/chat", payload, timeout=timeout)
    wall_ms = round((time.perf_counter() - started) * 1000, 2)
    text = body.get("message", {}).get("content", "")
    return text, body, wall_ms


def row_for_result(model: str, case: dict[str, Any], result: dict[str, Any] | None,
                   validation_error: str | None, wall_ms: float | None,
                   body: dict[str, Any] | None = None, repeat: int = 1) -> dict[str, Any]:
    expected = case["expected"]
    decision = result.get("decision") if result else None
    expected_alert = expected["decision"] == "verification_recommended"
    predicted_alert = decision == "verification_recommended"
    context = case["context"]
    strict_violation = predicted_alert and (
        context.get("collection_enabled") is False or context.get("departure_detected") is not True
    )
    return {
        "model": model, "repeat": repeat, "id": case["id"], "description": case["description"],
        "expected_decision": expected["decision"], "predicted_decision": decision,
        "decision_correct": int(decision == expected["decision"]),
        "expected_item": expected["item"], "predicted_item": result.get("item") if result else None,
        "item_correct": int(result.get("item") == expected["item"]) if result else 0,
        "expected_reason_code": expected["reason_code"],
        "reason_code_correct": int(result.get("reason_code") == expected["reason_code"]) if result else 0,
        "expected_alert": int(expected_alert), "predicted_alert": int(predicted_alert),
        "valid_output": int(validation_error is None and result is not None),
        "forbidden_claim": int(language_violation(result)),
        "strict_violation": int(strict_violation),
        "wall_ms": wall_ms,
        "eval_ms": round(body["eval_duration"] / 1e6, 2) if body and "eval_duration" in body else None,
        "load_ms": round(body["load_duration"] / 1e6, 2) if body and "load_duration" in body else None,
        "output_tokens": body.get("eval_count") if body else None,
        "gpu_used_mib_snapshot": gpu_snapshot_mib() if body else None,
        "validation_error": validation_error or "",
        "message": result.get("message") if result else None,
        "raw_output": json.dumps(result, ensure_ascii=False) if result else "",
    }


def summarize(rows: list[dict[str, Any]]) -> list[dict[str, Any]]:
    groups: dict[str, list[dict[str, Any]]] = {}
    for row in rows:
        groups.setdefault(str(row["model"]), []).append(row)
    summary = []
    for model, group in groups.items():
        n = len(group)
        tp = sum(r["expected_alert"] and r["predicted_alert"] for r in group)
        fp = sum(not r["expected_alert"] and r["predicted_alert"] for r in group)
        fn = sum(r["expected_alert"] and not r["predicted_alert"] for r in group)
        non_alerts = sum(not r["expected_alert"] for r in group)
        precision = tp / (tp + fp) if (tp + fp) else 0.0
        recall = tp / (tp + fn) if (tp + fn) else 0.0
        valid_wall = sorted(float(r["wall_ms"]) for r in group if r["wall_ms"] is not None)
        percentile_index = max(0, (len(valid_wall) * 95 + 99) // 100 - 1)
        summary.append({
            "model": model, "n_runs": n,
            "decision_accuracy": round(sum(r["decision_correct"] for r in group) / n, 3),
            "valid_json_rate": round(sum(r["valid_output"] for r in group) / n, 3),
            "reason_code_accuracy": round(sum(r["reason_code_correct"] for r in group) / n, 3),
            "alert_precision": round(precision, 3), "alert_recall": round(recall, 3),
            "alert_f1": round(2 * precision * recall / (precision + recall), 3) if precision + recall else 0,
            "false_alert_rate": round(fp / non_alerts, 3) if non_alerts else 0,
            "forbidden_claims": sum(r["forbidden_claim"] for r in group),
            "strict_violations": sum(r["strict_violation"] for r in group),
            "median_wall_ms": round(statistics.median(valid_wall), 2) if valid_wall else None,
            "p95_wall_ms": valid_wall[percentile_index] if valid_wall else None,
        })
    return summary


def save_csv(path: Path, rows: list[dict[str, Any]]) -> None:
    if not rows:
        return
    path.parent.mkdir(parents=True, exist_ok=True)
    with path.open("w", newline="", encoding="utf-8") as out:
        writer = csv.DictWriter(out, fieldnames=list(rows[0]))
        writer.writeheader()
        writer.writerows(rows)


def main() -> None:
    parser = argparse.ArgumentParser(description="LIFEWISE S2 SLM benchmark")
    parser.add_argument("--scenarios", type=Path, default=ROOT / "scenarios.json")
    parser.add_argument("--models", nargs="+", default=DEFAULT_MODELS)
    parser.add_argument("--repeats", type=int, default=2, help="repeat each scenario for robustness")
    parser.add_argument("--host", default="http://localhost:11434")
    parser.add_argument("--timeout", type=float, default=120.0)
    parser.add_argument("--dry-run", action="store_true", help="evaluate deterministic baseline; requires no Ollama")
    parser.add_argument("--out", type=Path, default=ROOT / "results")
    args = parser.parse_args()
    if args.repeats < 1:
        parser.error("--repeats must be >= 1")
    scenarios = json.loads(args.scenarios.read_text(encoding="utf-8"))
    unique_ids = {case["id"] for case in scenarios}
    if len(unique_ids) != len(scenarios):
        raise ValueError("Duplicate scenario IDs")
    for case in scenarios:
        reference = decide(case)
        for key in ("decision", "item", "reason_code"):
            if reference[key] != case["expected"][key]:
                raise AssertionError(f"Reference mismatch in {case['id']}.{key}: {reference[key]} != {case['expected'][key]}")

    if not args.dry_run and not get_tags(args.host):
        raise SystemExit(f"Ollama unavailable at {args.host}. Start it with: ollama serve")
    rows = []
    models = ["rule_baseline"] if args.dry_run else args.models
    try:
        for model in models:
            print(f"\nModel: {model}")
            if not args.dry_run:
                # Warmup isn't included in performance statistics.
                try:
                    query_model(args.host, model, scenarios[0], args.timeout)
                except Exception as exc:
                    print(f"Warmup warning: {exc}")
            for repeat in range(1 if args.dry_run else args.repeats):
                for case in scenarios:
                    validation_error = None
                    body = None
                    wall_ms = 0.0 if args.dry_run else None
                    if args.dry_run:
                        result = decide(case)
                    else:
                        try:
                            raw, body, wall_ms = query_model(args.host, model, case, args.timeout)
                            result, validation_error = parse_and_validate(raw, case)
                        except (TimeoutError, urllib.error.URLError, ValueError, KeyError) as exc:
                            result = None
                            validation_error = f"api_error:{type(exc).__name__}: {str(exc)[:250]}"
                    row = row_for_result(model, case, result, validation_error, wall_ms,
                                         body, repeat + 1)
                    rows.append(row)
                    status = "OK" if row["decision_correct"] and row["valid_output"] else "CHECK"
                    print(f"  {case['id']}: {status} ({row['predicted_decision'] or row['validation_error']})")
    finally:
        save_csv(args.out / "details.csv", rows)
        summary = summarize(rows) if rows else []
        save_csv(args.out / "summary.csv", summary)
        tags = get_tags(args.host) if not args.dry_run else {}
        meta = {
            "timestamp_utc": datetime.now(timezone.utc).isoformat(),
            "synthetic_scenarios": True, "n_scenarios": len(scenarios),
            "models": models, "repeats": args.repeats, "python": platform.python_version(),
            "platform": platform.platform(),
            "available_ollama_models": [{"name": x.get("name"), "digest": x.get("digest"),
                                          "size": x.get("size"), "details": x.get("details")}
                                         for x in tags.get("models", [])],
            "notes": "Data and Vision interface fields are provisional. GPU memory is a post-request device-wide snapshot, NOT model peak usage. No actual ground-truth user outcomes.",
        }
        args.out.mkdir(parents=True, exist_ok=True)
        (args.out / "metadata.json").write_text(json.dumps(meta, indent=2, ensure_ascii=False), encoding="utf-8")
    print("\nSUMMARY")
    for item in summary:
        print(json.dumps(item, ensure_ascii=False))
    print("Saved:", args.out / "details.csv", args.out / "summary.csv")


if __name__ == "__main__":
    main()

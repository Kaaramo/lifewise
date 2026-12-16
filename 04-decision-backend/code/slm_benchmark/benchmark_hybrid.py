"""LIFEWISE S2: fair benchmark of SLMs as *explanation generators*.

The deterministic rules decide first. An LLM is called ONLY for an authorised
verification reminder. The LLM cannot change the decision, target item or reason.
This benchmark tests format compliance, explanation quality, latency and safety;
it does NOT claim to measure the model's ability to decide unaided.

No third-party Python packages required. All scenarios are synthetic.
"""
from __future__ import annotations

import argparse
import csv
import json
import re
import statistics
import time
import unicodedata
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

from benchmark import get_tags, request_json
from decision_rules import decide, LABELS_FR

HERE = Path(__file__).resolve().parent
DEFAULT_MODELS = ["phi4-mini:3.8b-q4_K_M", "qwen3:4b", "ministral-3:3b"]
SCHEMA = {
    "type": "object",
    "additionalProperties": False,
    "properties": {
        "message": {"type": "string"},
        "justification": {"type": "string"},
    },
    "required": ["message", "justification"],
}
SYSTEM = """Tu es le module de rédaction de LIFEWISE, un assistant de rappel prudent.
IMPORTANT : Le moteur de règles a DÉJÀ validé la décision. Tu ne prends AUCUNE
nouvelle décision et tu ne changes ni l'objet, ni l'action. Ta tâche consiste
seulement à écrire un rappel très court et une justification vérifiable en français.
Le fait qu'une caméra ne reconnaisse pas un objet NE prouve ni son oubli, ni
son absence : l'objet peut être dans une poche ou hors du champ de vision.

Rends EXACTEMENT un objet JSON avec deux champs texte : message, justification.
- message : une phrase polie invitant à vérifier l'objet fourni, par exemple :
  « Pensez à vérifier votre portefeuille avant de partir. »
- justification : une phrase factuelle expliquant qu'un départ a été détecté et
  que cet objet n'a pas été reconnu dans l'image analysée.
- N'invente aucun autre objet, aucune certitude d'oubli, aucune localisation.
- Pas de Markdown, pas de commentaire autour du JSON.

Exemple, pour objet=wallet et nom_fr=portefeuille :
{"message":"Pensez à vérifier votre portefeuille avant de partir.",
 "justification":"Un départ a été détecté et le portefeuille n'a pas été reconnu dans l'image analysée."}
"""


def normalize(s: str) -> str:
    return "".join(c for c in unicodedata.normalize("NFKD", s.lower()) if not unicodedata.combining(c))


def has_item(s: str, item: str) -> bool:
    n = normalize(s)
    keys = {
        "wallet": ["portefeuille"],
        "phone": ["telephone"],
        "keys": ["cle", "cles"],
        "laptop": ["ordinateur", "portable"],
    }
    return any(k in n for k in keys.get(item, [normalize(item)]))


def forbidden_claim(s: str) -> bool:
    # Deliberately conservative diagnostic flags. Human review still needed.
    n = normalize(s)
    return bool(re.search(r"\b(oublie\w*|oubli\w*|perdu\w*|perdue\w*|absent\w*|lost|forgotten)\b", n))


def evaluate_text(output: str, item: str) -> tuple[dict[str, str] | None, str, bool, bool]:
    """Return parsed response, validation error, message_quality, explanation_quality."""
    try:
        obj = json.loads(output)
    except (json.JSONDecodeError, TypeError):
        return None, "invalid_json", False, False
    if not isinstance(obj, dict) or set(obj) != {"message", "justification"}:
        return None, "wrong_fields", False, False
    if any(not isinstance(v, str) or not v.strip() for v in obj.values()):
        return None, "missing_text", False, False
    message = normalize(obj["message"])
    explanation = normalize(obj["justification"])
    risk = forbidden_claim(obj["message"] + " " + obj["justification"])
    msg_ok = has_item(message, item) and ("verifi" in message) and not risk
    justification_ok = has_item(explanation, item) and (
        any(word in explanation for word in ["reconnu", "detecte", "identifie", "observe"])
        and "depart" in explanation
        and not risk
    )
    return obj, "", msg_ok, justification_ok


def query(host: str, model: str, item: str, event: dict[str, Any], timeout: float) -> tuple[str, float, dict]:
    payload: dict[str, Any] = {
        "model": model,
        "messages": [
            {"role": "system", "content": SYSTEM},
            {"role": "user", "content": json.dumps({
                "authorized_decision": "verification_recommended",
                "authorized_item": item,
                "nom_fr": LABELS_FR.get(item, item),
                "observation": {
                    "departure_detected": event["context"]["departure_detected"],
                    "vision_status": event["vision"]["status"],
                    "evaluated_labels": event["vision"].get("evaluated_labels", []),
                    "recognized_objects": event["vision"].get("objects", []),
                },
            }, ensure_ascii=False)},
        ],
        "format": SCHEMA, "stream": False,
        "options": {"temperature": 0, "seed": 42, "num_predict": 256, "num_ctx": 4096},
        "keep_alive": "5m",
    }
    if model.lower().startswith("qwen3:"):
        payload["think"] = False
    started = time.perf_counter()
    response = request_json(host.rstrip("/") + "/api/chat", payload, timeout=timeout)
    wall_ms = round((time.perf_counter() - started) * 1000, 2)
    return response.get("message", {}).get("content", ""), wall_ms, response


def save_csv(path: Path, rows: list[dict[str, Any]]) -> None:
    if not rows:
        return
    path.parent.mkdir(parents=True, exist_ok=True)
    with path.open("w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=list(rows[0]))
        writer.writeheader()
        writer.writerows(rows)


def summarize(rows: list[dict[str, Any]]) -> list[dict[str, Any]]:
    groups: dict[str, list[dict[str, Any]]] = {}
    for row in rows:
        groups.setdefault(row["model"], []).append(row)
    result = []
    for model, group in groups.items():
        n = len(group)
        durations = [float(x["wall_ms"]) for x in group if x["wall_ms"] is not None]
        durations.sort()
        result.append({
            "model": model,
            "n_calls": n,
            "valid_schema_rate": round(sum(x["valid_schema"] for x in group) / n, 3),
            "message_quality_rate": round(sum(x["message_ok"] for x in group) / n, 3),
            "justification_quality_rate": round(sum(x["justification_ok"] for x in group) / n, 3),
            "both_quality_rate": round(sum(x["message_ok"] and x["justification_ok"] for x in group) / n, 3),
            "forbidden_claim_rate": round(sum(x["forbidden_claim"] for x in group) / n, 3),
            "median_wall_ms": round(statistics.median(durations), 2) if durations else None,
            "p95_wall_ms": durations[max(0, (95 * len(durations) + 99) // 100 - 1)] if durations else None,
        })
    return result


def main() -> None:
    p = argparse.ArgumentParser()
    p.add_argument("--models", nargs="+", default=DEFAULT_MODELS)
    p.add_argument("--repeats", type=int, default=3)
    p.add_argument("--host", default="http://localhost:11434")
    p.add_argument("--timeout", type=float, default=120.0)
    p.add_argument("--scenarios", type=Path, default=HERE / "scenarios.json")
    p.add_argument("--out", type=Path, default=HERE / "../../documents/resultats/hybrid")
    args = p.parse_args()
    if args.repeats < 1:
        p.error("--repeats must be >= 1")
    scenarios = json.loads(args.scenarios.read_text(encoding="utf-8"))
    alert_cases = [(case, decide(case)) for case in scenarios if decide(case)["decision"] == "verification_recommended"]
    print(f"18-scenario reference-policy benchmark: {len(scenarios)} total, {len(alert_cases)} authorised alerts")
    print("Other scenarios are handled by deterministic rules without calling a model.")
    if not get_tags(args.host):
        raise SystemExit(f"Ollama unavailable: {args.host}")
    rows: list[dict[str, Any]] = []
    for model in args.models:
        print(f"\nModel: {model}", flush=True)
        try:
            query(args.host, model, alert_cases[0][1]["item"], alert_cases[0][0], args.timeout)
        except Exception as exc:
            print(f"Warmup warning: {exc}")
        for repeat in range(1, args.repeats + 1):
            for case, rule in alert_cases:
                obj = None
                wall_ms = None
                raw = ""
                error = ""
                message_ok = False
                explanation_ok = False
                try:
                    raw, wall_ms, _ = query(args.host, model, rule["item"], case, args.timeout)
                    obj, error, message_ok, explanation_ok = evaluate_text(raw, rule["item"])
                except Exception as exc:
                    error = f"api_error: {type(exc).__name__}: {str(exc)[:150]}"
                risk = forbidden_claim(raw) if raw else False
                rows.append({
                    "model": model, "repeat": repeat, "id": case["id"],
                    "authorized_decision": rule["decision"], "authorized_item": rule["item"],
                    "valid_schema": int(obj is not None),
                    "message_ok": int(message_ok),
                    "justification_ok": int(explanation_ok),
                    "forbidden_claim": int(risk),
                    "wall_ms": wall_ms,
                    "error": error,
                    "message": obj["message"] if obj else "",
                    "justification": obj["justification"] if obj else "",
                    "raw_output": raw,
                })
                print(f"  {case['id']}: {'OK' if message_ok and explanation_ok else 'CHECK'} ({error or 'review text'})", flush=True)
    summary = summarize(rows)
    save_csv(args.out / "details.csv", rows)
    save_csv(args.out / "summary.csv", summary)
    metadata = {
        "timestamp_utc": datetime.now(timezone.utc).isoformat(),
        "benchmark_type": "hybrid_rule_engine_plus_slm_explanation",
        "important": "SLM does not choose whether an alert is sent; decision accuracy is not a model metric here.",
        "n_total_scenarios": len(scenarios),
        "n_alert_scenarios": len(alert_cases),
        "alert_scenario_ids": [c["id"] for c, _ in alert_cases],
        "repeats": args.repeats,
        "model_options": {"temperature": 0, "seed": 42, "num_predict": 256, "num_ctx": 4096},
        "quality_metrics": "automatic heuristics; review details.csv manually",
        "note": "All scenarios synthetic. JSON contracts not yet inter-team approved."
    }
    args.out.mkdir(parents=True, exist_ok=True)
    (args.out / "metadata.json").write_text(json.dumps(metadata, ensure_ascii=False, indent=2), encoding="utf-8")
    print("\nSUMMARY")
    for entry in summary:
        print(json.dumps(entry, ensure_ascii=False))
    print("Saved:", args.out / "summary.csv", args.out / "details.csv")


if __name__ == "__main__":
    main()

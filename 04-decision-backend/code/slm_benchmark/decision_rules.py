"""Reference deterministic policy for the LIFEWISE S2 simulated benchmark.

This is a proposed policy, not a formally approved inter-team JSON contract.
Observations come from Vision, while event context comes from Data.
"""
from __future__ import annotations

from typing import Any

LABELS_FR = {
    "keys": "clés",
    "wallet": "portefeuille",
    "phone": "téléphone",
    "laptop": "ordinateur portable",
}


def decide(case: dict[str, Any]) -> dict[str, Any]:
    context = case["context"]
    vision = case["vision"]
    no_alert = lambda code: {"decision": "no_alert", "item": None, "message": None, "reason_code": code}
    unknown = lambda code: {"decision": "insufficient_evidence", "item": None, "message": None, "reason_code": code}

    # First-level policy takes precedence over visual inference.
    if not context.get("collection_enabled", True):
        return no_alert("COLLECTION_DISABLED")
    if context.get("departure_detected") is False:
        return no_alert("NO_DEPARTURE")
    if context.get("departure_detected") is not True:
        return unknown("DEPARTURE_UNKNOWN")

    expected_items = context.get("expected_items", [])
    if not expected_items:
        return no_alert("NO_EXPECTED_ITEMS")
    if vision.get("status") != "success":
        return unknown("VISION_FAILURE")
    if context.get("image_usable") is not True:
        return unknown("IMAGE_UNUSABLE")

    # Not part of the approved Vision proposal: simulated field to be negotiated.
    evaluated = set(vision.get("evaluated_labels") or [])
    if not set(expected_items).issubset(evaluated):
        return unknown("UNASSESSED_ITEM")

    scores = {obj["label"]: float(obj["confidence"]) for obj in vision.get("objects", [])}
    for item in expected_items:  # explicit priority order supplied by Data
        score = scores.get(item)
        if score is not None and score < 0.7:
            return unknown("LOW_CONFIDENCE")
        if score is None:
            name = LABELS_FR.get(item, item)
            return {
                "decision": "verification_recommended",
                "item": item,
                "message": f"Pensez à vérifier votre {name} avant de partir." if item not in {"keys"} else "Pensez à vérifier vos clés avant de partir.",
                "reason_code": "NOT_RECOGNIZED",
            }
    return no_alert("ALL_SEEN")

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

REASON_TEXT = {
    "COLLECTION_DISABLED": "La collecte est désactivée.",
    "NO_DEPARTURE": "Aucun indice de départ n'a été détecté.",
    "DEPARTURE_UNKNOWN": "Les mesures disponibles ne permettent pas d'établir un départ.",
    "NO_EXPECTED_ITEMS": "Aucun objet habituel n'est configuré.",
    "VISION_FAILURE": "Aucun résultat d'analyse visuelle exploitable n'est disponible.",
    "IMAGE_UNUSABLE": "Aucune image exploitable n'est disponible.",
    "UNASSESSED_ITEM": "L'analyse ne couvre pas tous les objets habituels.",
    "LOW_CONFIDENCE": "La confiance de l'analyse est insuffisante pour un objet habituel.",
    "ALL_SEEN": "Tous les objets habituels ont été reconnus.",
    "OUTSIDE_OPERATING_HOURS": "La plage de fonctionnement est terminée ou n'a pas commencé.",
    "ALERT_COOLDOWN_ACTIVE": "L'intervalle minimum depuis la dernière alerte n'est pas écoulé.",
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
    if context.get("image_usable") is not True:
        return unknown("IMAGE_UNUSABLE")
    if vision.get("status") != "success":
        return unknown("VISION_FAILURE")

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

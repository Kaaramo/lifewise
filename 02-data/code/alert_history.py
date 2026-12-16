"""Crée la base SQLite et y enregistre les messages de l'historique."""

from hashlib import sha256
from pathlib import Path
import sqlite3

from backend_context import SENSORS, canonical, measurement_snapshot, utc_time, validate_message

SQL_PATH = Path(__file__).with_name("alert_history_schema.sql")
MESSAGE_ORDER = (
    "sensor.measurement", "image.captured", "image.selected", "context.updated",
    "vision.objects", "decision.created", "user.response",
)


def connect_history(path):
    schema = SQL_PATH.read_text(encoding="utf-8")
    connection = sqlite3.connect(path, isolation_level="IMMEDIATE")
    connection.row_factory = sqlite3.Row
    try:
        connection.executescript(schema)
    except sqlite3.Error:
        connection.close()
        raise
    return connection


def _remember(connection, message):
    message_id = message["id"]
    digest = sha256(canonical(message).encode("utf-8")).hexdigest()
    existing = connection.execute("SELECT digest FROM receipts WHERE id = ?", (message_id,)).fetchone()
    if existing is not None:
        if existing["digest"] != digest:
            raise ValueError(f"L'identifiant {message_id} correspond déjà à un autre message.")
        return False
    connection.execute("INSERT INTO receipts (id, digest) VALUES (?, ?)", (message_id, digest))
    return True


def _reference(index, key, message, expected_type):
    reference = index.get(key)
    if (
        reference is None
        or reference["type"] != expected_type
        or reference.get("event_id", message["event_id"]) != message["event_id"]
        or utc_time(reference["timestamp"]) > utc_time(message["timestamp"])
    ):
        raise ValueError(f"Référence {key} invalide pour {message['id']}.")
    return reference


def _insert_response(connection, message):
    decision = connection.execute(
        "SELECT event_id, timestamp, alert FROM decisions WHERE id = ?", (message["decision_id"],)
    ).fetchone()
    if (
        decision is None
        or decision["event_id"] != message["event_id"]
        or not decision["alert"]
        or utc_time(message["timestamp"]) < utc_time(decision["timestamp"])
    ):
        raise ValueError("La réponse doit suivre une alerte du même événement.")
    if _remember(connection, message):
        connection.execute(
            "INSERT INTO responses (id, decision_id, timestamp, action) VALUES (?, ?, ?, ?)",
            (message["id"], message["decision_id"], message["timestamp"], message["action"]),
        )


def record_response(connection, message):
    """Enregistre une réponse reçue après l'import de son alerte."""
    validate_message(message)
    if message["type"] != "user.response":
        raise ValueError("Un message user.response est attendu.")
    with connection:
        connection.execute("BEGIN IMMEDIATE")
        _insert_response(connection, message)


def record_trace(connection, messages):
    """Importe atomiquement une trace complète, dans n'importe quel ordre."""
    by_id = {}
    images = {}
    for message in messages:
        validate_message(message)
        known = by_id.setdefault(message["id"], message)
        if canonical(known) != canonical(message):
            raise ValueError("Un identifiant désigne deux messages différents.")
        if message["type"] in ("image.captured", "image.selected"):
            previous = images.setdefault(message["image_id"], message)
            if previous["id"] != message["id"]:
                raise ValueError("Un identifiant d'image désigne deux messages différents.")

    with connection:
        connection.execute("BEGIN IMMEDIATE")
        for message in sorted(by_id.values(), key=lambda item: MESSAGE_ORDER.index(item["type"])):
            kind = message["type"]
            if kind == "user.response":
                _insert_response(connection, message)
                continue
            if not _remember(connection, message) or kind in ("sensor.measurement", "image.captured"):
                continue
            connection.execute("INSERT OR IGNORE INTO events (id) VALUES (?)", (message["event_id"],))
            if kind == "image.selected":
                _insert_selection(connection, message, images)
            elif kind == "context.updated":
                _insert_context(connection, message, by_id, images)
            elif kind == "vision.objects":
                _insert_vision(connection, message, images)
            else:
                _insert_decision(connection, message, by_id)


def _insert_selection(connection, message, images):
    original = _reference(images, message["original_image_id"], message, "image.captured")
    if (
        original["source"] != message["source"]
        or utc_time(original["captured_at"]) != utc_time(message["captured_at"])
    ):
        raise ValueError("La sélection doit conserver la source et la date de capture.")
    connection.execute(
        "INSERT INTO selections (event_id, image_id, image_path) VALUES (?, ?, ?)",
        (message["event_id"], message["image_id"], message["image_path"]),
    )


def _insert_context(connection, message, by_id, images):
    quality = message["quality"]
    image_id = quality["selected_image_id"]
    if image_id is not None:
        _reference(images, image_id, message, "image.selected")
    available = set()
    now = utc_time(message["timestamp"])
    for snapshot in message["measurements"]:
        raw = _reference(by_id, snapshot["measurement_id"], message, "sensor.measurement")
        measured_at = utc_time(snapshot["measured_at"])
        age = (now - measured_at).total_seconds()
        if (
            canonical(measurement_snapshot(raw)) != canonical(snapshot)
            or snapshot["sensor"] in available
            or not 0 <= age <= quality["measurement_max_age_seconds"]
            or measured_at > utc_time(raw["timestamp"])
        ):
            raise ValueError("Le contexte doit référencer une mesure récente par capteur.")
        available.add(snapshot["sensor"])
    if quality["sensors_available"] != {sensor: sensor in available for sensor in SENSORS}:
        raise ValueError("Les indicateurs de disponibilité doivent correspondre aux mesures.")
    connection.execute(
        "INSERT INTO contexts (id, event_id, image_id, context_json) VALUES (?, ?, ?, ?)",
        (message["id"], message["event_id"], image_id, canonical(message)),
    )


def _insert_vision(connection, message, images):
    image = _reference(images, message["image_id"], message, "image.selected")
    if image["source"] != message["source"]:
        raise ValueError("Le résultat Vision doit conserver la source de l'image.")
    objects = message["objects_seen"]
    if len({item["label"] for item in objects}) != len(objects):
        raise ValueError("Un résultat Vision doit contenir au plus une détection par objet.")
    connection.execute(
        "INSERT INTO vision_results (id, event_id, image_id) VALUES (?, ?, ?)",
        (message["id"], message["event_id"], message["image_id"]),
    )
    connection.executemany(
        "INSERT INTO observations (vision_id, label, confidence) VALUES (?, ?, ?)",
        [(message["id"], item["label"], item["confidence"]) for item in objects],
    )


def _insert_decision(connection, message, by_id):
    context = _reference(by_id, message["context_id"], message, "context.updated")
    image_id = context["quality"]["selected_image_id"]
    if message["alert"] and image_id is None:
        raise ValueError("Une alerte nécessite une image exploitable.")
    for vision_id in message["observation_ids"]:
        vision = _reference(by_id, vision_id, message, "vision.objects")
        if vision["image_id"] != image_id:
            raise ValueError("La décision doit utiliser les observations de l'image du contexte.")
    connection.execute(
        """INSERT INTO decisions
           (id, event_id, context_id, timestamp, status, alert, missing_objects_json, message, justification)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)""",
        (message["id"], message["event_id"], message["context_id"], message["timestamp"],
         message["status"], message["alert"], canonical(message["missing_objects"]),
         message["message"], message["justification"]),
    )
    connection.executemany(
        "INSERT INTO decision_vision (decision_id, vision_id, event_id) VALUES (?, ?, ?)",
        [(message["id"], vision_id, message["event_id"]) for vision_id in message["observation_ids"]],
    )


def correct_observation(connection, vision_id, label, corrected_label):
    """Conserve la détection initiale, avec None pour une fausse détection."""
    with connection:
        cursor = connection.execute(
            """UPDATE observations SET corrected = 1, corrected_label = ?
               WHERE vision_id = ? AND label = ?""",
            (corrected_label, vision_id, label),
        )
        if cursor.rowcount != 1:
            raise ValueError("Détection introuvable.")

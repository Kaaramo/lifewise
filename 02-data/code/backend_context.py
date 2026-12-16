"""Assemble le message Data context.updated à partir du contrat commun."""

from datetime import datetime, timezone
from hashlib import sha256
import json
from pathlib import Path

from jsonschema import Draft202012Validator, FormatChecker

DATA_DIR = Path(__file__).resolve().parents[1]
SCHEMA_PATH = DATA_DIR / "documents/schemas/contrat-interface.schema.json"
SCHEMA = json.loads(SCHEMA_PATH.read_text(encoding="utf-8"))
CONTRACT_VERSION = SCHEMA["$defs"]["base"]["properties"]["schema_version"]["const"]
SENSORS = ("door", "motion", "luminosity")
MEASUREMENT_FIELDS = ("source", "sensor", "value", "unit", "measured_at")


def canonical(value):
    return json.dumps(value, ensure_ascii=False, allow_nan=False, sort_keys=True)


def utc_time(value):
    parsed = datetime.fromisoformat(value.removesuffix("Z") + "+00:00" if value.endswith("Z") else value)
    if parsed.tzinfo is None:
        raise ValueError("L'horodatage doit préciser un fuseau horaire.")
    return parsed.astimezone(timezone.utc)


formats = FormatChecker()


@formats.checks("date-time", raises=(ValueError, TypeError, AttributeError))
def valid_timestamp(value):
    utc_time(value)
    return True


validator = Draft202012Validator(SCHEMA, format_checker=formats)


def validate_message(message):
    canonical(message)
    validator.validate(message)


def utc_string(value):
    return utc_time(value).isoformat().replace("+00:00", "Z")


def measurement_snapshot(message):
    return {"measurement_id": message["id"], **{field: message[field] for field in MEASUREMENT_FIELDS}}


def build_context(
    event_id, timestamp, sensor_messages, selected_image=None, rejected_images=(),
    agenda=(), *, scenario_id=None, measurement_max_age_seconds=30, agenda_horizon_minutes=120,
):
    """Construit et valide un contexte, avec ou sans image sélectionnée."""
    now = utc_time(timestamp)
    if type(measurement_max_age_seconds) is not int or measurement_max_age_seconds < 1:
        raise ValueError("L'âge maximal doit être un nombre entier positif de secondes.")
    if type(agenda_horizon_minutes) is not int or agenda_horizon_minutes < 0:
        raise ValueError("La fenêtre d'agenda doit être un nombre entier positif ou nul de minutes.")

    if selected_image is not None:
        validate_message(selected_image)
        if selected_image["type"] != "image.selected" or selected_image["event_id"] != event_id:
            raise ValueError("L'image sélectionnée doit appartenir au même événement.")
        if max(utc_time(selected_image[key]) for key in ("timestamp", "captured_at")) > now:
            raise ValueError("La sélection est postérieure au contexte.")

    recent = {}
    by_id = {}
    for message in sensor_messages:
        validate_message(message)
        if message["type"] != "sensor.measurement" or message.get("event_id", event_id) != event_id:
            raise ValueError("Mesure de mauvais type ou d'un autre événement.")
        known = by_id.setdefault(message["id"], message)
        if canonical(known) != canonical(message):
            raise ValueError("Un identifiant de mesure désigne deux messages différents.")
        measured_at = utc_time(message["measured_at"])
        age = (now - measured_at).total_seconds()
        if not 0 <= age <= measurement_max_age_seconds:
            continue
        if not measured_at <= utc_time(message["timestamp"]) <= now:
            continue
        sensor = message["sensor"]
        rank = (measured_at, utc_time(message["timestamp"]), message["id"])
        if sensor not in recent or rank > recent[sensor][0]:
            recent[sensor] = (rank, measurement_snapshot(message))

    meetings = []
    for meeting in agenda or ():
        start = utc_time(meeting["start"])
        if 0 <= (start - now).total_seconds() <= agenda_horizon_minutes * 60:
            meetings.append({**meeting, "start": utc_string(meeting["start"])})
    meetings.sort(key=lambda meeting: (utc_time(meeting["start"]), meeting["id"]))

    message = {
        "schema_version": CONTRACT_VERSION, "type": "context.updated", "timestamp": utc_string(timestamp),
        "source": "data", "event_id": event_id,
        "measurements": [recent[sensor][1] for sensor in SENSORS if sensor in recent],
        "quality": {
            "sensors_available": {sensor: sensor in recent for sensor in SENSORS},
            "measurement_max_age_seconds": measurement_max_age_seconds,
            "image_usable": selected_image is not None,
            "selected_image_id": selected_image["image_id"] if selected_image is not None else None,
            "rejected_images": list(rejected_images),
        },
        "agenda": meetings,
    }
    if scenario_id is None and selected_image is not None:
        scenario_id = selected_image.get("scenario_id")
    if scenario_id is not None:
        message["scenario_id"] = scenario_id
    message["id"] = "ctx_" + sha256(canonical(message).encode("utf-8")).hexdigest()
    validate_message(message)
    return message

"""Exécute le scénario pilote sur une image et transmet son résultat au backend."""
from __future__ import annotations

import argparse
import importlib.util
import json
import shlex
import subprocess
import sys
from pathlib import Path
from tempfile import TemporaryDirectory
from time import perf_counter
from uuid import uuid4

import httpx
from api.database import utc_iso
from api.models import DecisionVisionIn

DATA_PREPROCESSOR = Path(__file__).resolve().parents[2] / "02-data" / "code" / "pretraitement.py"
CAMERAS = ("phone", "raspberry", "webcam")
YOLO_CLASSES = {"keys": "keys", "wallet": "wallet", "cell phone": "phone"}
REJECTION_REASONS = {"blurry": "blurred", "too_dark": "too_dark"}


def read_json(path: Path):
    return json.loads(path.read_text(encoding="utf-8"))


def load_preprocessor(path: Path):
    if not path.is_file():
        raise FileNotFoundError(f"Module Data introuvable : {path}")
    spec = importlib.util.spec_from_file_location("lifewise_pretraitement", path)
    module = importlib.util.module_from_spec(spec)
    sys.modules[spec.name] = module
    spec.loader.exec_module(module)
    return module


def load_vision(args):
    if args.vision_fixture:
        fixture = read_json(args.vision_fixture)
        return lambda image: fixture
    if args.vision_command:
        command = shlex.split(args.vision_command)
        if not command:
            raise ValueError("La commande Vision est vide.")

        def infer(image):
            result = subprocess.run(
                [*command, str(image)], capture_output=True, check=True, timeout=60
            )
            return json.loads(result.stdout)

        return infer

    if not args.yolo_weights.is_file():
        raise FileNotFoundError(f"Poids YOLO-World introuvables : {args.yolo_weights}")
    from ultralytics import YOLOWorld

    model = YOLOWorld(str(args.yolo_weights))
    model.set_classes(list(YOLO_CLASSES))

    def infer(image):
        result = model.predict(str(image), conf=args.yolo_confidence, agnostic_nms=True, verbose=False)[0]
        scores = {}
        for index, confidence in zip(result.boxes.cls.tolist(), result.boxes.conf.tolist()):
            label = YOLO_CLASSES[result.names[int(index)]]
            scores[label] = max(scores.get(label, 0.0), confidence)
        return {"status": "success", "objects_seen": [
            {"label": label, "confidence": score} for label, score in scores.items()
        ]}

    return infer


def build_image_request(case, image, preprocessor, detect, event_id):
    """Relie la sélection Data et les observations Vision au même événement."""
    context = dict(case["context"])
    source = case["source"]
    if source not in CAMERAS:
        raise ValueError(f"Source d'image inconnue : {source}")
    image_id = f"{event_id}-image"
    captured_at = case.get("captured_at")
    vision = None
    started = perf_counter()
    with TemporaryDirectory(prefix="lifewise-image-") as scratch:
        selection = preprocessor.pretraiter(
            "image",
            [preprocessor.Candidat(str(image.resolve()), captured_at)],
            instant_depart=case.get("departure_at"),
            racine=scratch,
            image_source=source,
        )
        preprocessing_ms = (perf_counter() - started) * 1000
        vision_ms = None
        if selection.image_usable:
            prepared_image = Path(scratch) / selection.selectionnee["image_path"]
            vision_started = perf_counter()
            try:
                result = DecisionVisionIn.model_validate(detect(prepared_image))
                vision = result.model_dump(mode="json", exclude_unset=True)
                if result.status == "success" and result.objects_seen is None and result.objects is None:
                    raise ValueError("Il manque la liste d'objets évalués par Vision.")
            except (OSError, RuntimeError, ValueError, subprocess.SubprocessError) as exc:
                vision = {
                    "status": "error",
                    "error": {"code": "inference_failed", "message": type(exc).__name__},
                }
            vision_ms = (perf_counter() - vision_started) * 1000
            vision.update(
                schema_version="0.1.0", type="vision.objects", id=f"{event_id}-vision",
                event_id=event_id, image_id=image_id, source=source, timestamp=utc_iso(),
            )

    context.update(
        schema_version="0.1.0", type="context.updated", id=f"{event_id}-context",
        event_id=event_id, source="data",
        timestamp=context.get("timestamp") or captured_at or utc_iso(),
    )
    if case.get("id"):
        context["scenario_id"] = case["id"]
    quality = dict(context.get("quality") or {})
    quality.update(
        image_usable=selection.image_usable,
        selected_image_id=image_id if selection.image_usable else None,
        rejected_images=[
            {"image_id": image_id, "source": source, "reasons": [
                REJECTION_REASONS.get(rejected["reason"], "invalid_image")
            ]}
            for rejected in selection.rejetees
        ],
    )
    context["quality"] = quality
    return (
        {"event_id": event_id, "source": source, "context": context, "vision": vision},
        {"preprocessing_ms": preprocessing_ms, "vision_ms": vision_ms},
    )


def submit_decision(client: httpx.Client, payload, use_slm: bool):
    started = perf_counter()
    response = client.post("/api/v1/decisions", json={**payload, "use_slm": use_slm})
    response.raise_for_status()
    return response.json(), (perf_counter() - started) * 1000


def add_image_options(parser):
    parser.add_argument("--data-preprocessor", type=Path, default=DATA_PREPROCESSOR)
    vision = parser.add_mutually_exclusive_group()
    vision.add_argument("--vision-command", help="Commande qui reçoit le chemin JPEG et écrit la réponse JSON")
    vision.add_argument("--vision-fixture", type=Path, help="Réponse Vision JSON pour une simulation")
    vision.add_argument("--yolo-weights", type=Path, help="Poids locaux YOLO-World, par exemple yolov8s-worldv2.pt")
    parser.add_argument("--yolo-confidence", type=float, default=0.7)


def image_components(args, parser):
    if not (args.vision_command or args.vision_fixture or args.yolo_weights):
        parser.error("Choisir une source Vision avec --vision-command, --vision-fixture ou --yolo-weights.")
    if not 0 < args.yolo_confidence <= 1:
        parser.error("--yolo-confidence doit être dans ]0, 1].")
    return load_preprocessor(args.data_preprocessor), load_vision(args)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("image", type=Path)
    parser.add_argument("--context", type=Path, required=True)
    parser.add_argument("--source", choices=CAMERAS, required=True)
    parser.add_argument("--captured-at", help="Horodatage de capture UTC")
    parser.add_argument("--departure-at", help="Horodatage de départ UTC")
    parser.add_argument("--event-id", default=None)
    parser.add_argument("--api-url", default="http://127.0.0.1:8000")
    parser.add_argument("--use-slm", action="store_true")
    add_image_options(parser)
    args = parser.parse_args()
    preprocessor, detect = image_components(args, parser)
    case = {
        "context": read_json(args.context), "source": args.source,
        "captured_at": args.captured_at, "departure_at": args.departure_at,
    }
    event_id = args.event_id or case["context"].get("event_id") or f"pilot-{uuid4().hex}"
    payload, timings = build_image_request(case, args.image, preprocessor, detect, event_id)
    with httpx.Client(base_url=args.api_url, timeout=150) as client:
        if args.vision_fixture:
            health = client.get("/api/v1/health")
            health.raise_for_status()
            if health.json()["notification_channel"] != "disabled":
                parser.error("Pour une simulation Vision, sélectionner le canal disabled sur l'API.")
        decision, api_ms = submit_decision(client, payload, args.use_slm)
    print(json.dumps({
        "decision": decision, "timing": {**timings, "api_ms": api_ms},
        "vision_mode": "fixture" if args.vision_fixture else "live",
    }, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()

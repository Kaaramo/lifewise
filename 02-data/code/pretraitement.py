#!/usr/bin/env python3
"""LIFEWISE - Module de prétraitement (sous-équipe 2, tâche 2.4).

Reçoit les images brutes d'un départ (messages `image_captured`), écarte celles qui sont
inutilisables en disant pourquoi, normalise l'image retenue et produit le message
`image_selected` défini dans docs/contrat-interface.md (§5.4).

Étapes, dans l'ordre :
  1. Horodatage   : tout est converti en ISO 8601 UTC (ex. 2026-11-27T08:31:05Z).
  2. Fenêtre      : seules les images proches de l'instant de départ sont considérées.
  3. Normalisation: redimensionnement à largeur fixe (640 px par défaut), JPEG.
  4. Filtrage     : too_dark / too_bright / empty / blurry (motifs du contrat, §4.6).
  5. Sélection    : parmi les images valides, la plus nette ; à égalité, la plus proche du départ.

Dépendances : opencv-python (ou opencv-python-headless sur le Raspberry Pi), numpy.

Usage en ligne de commande :
  python pretraitement.py traiter --racine ../donnees --event evt_0042 \
         --depart 2026-11-27T08:31:02Z --source raspberry \
         --images raw/evt_0042_001.jpg raw/evt_0042_002.jpg
  python pretraitement.py calibrer ../donnees/images --csv scores.csv
"""
from __future__ import annotations

import argparse
import csv
import json
import logging
import os
import sys
from dataclasses import dataclass, field
from datetime import datetime, timedelta, timezone
from typing import Optional

import cv2
import numpy as np

log = logging.getLogger("pretraitement")

UTC = timezone.utc
# Le Maroc est en UTC+1. Sert uniquement aux horodatages SANS fuseau (ex. EXIF du téléphone).
TZ_MAROC = timezone(timedelta(hours=1))

# Motifs de rejet : vocabulaire fermé du contrat (§4.6).
EMPTY, TOO_DARK, TOO_BRIGHT, BLURRY = "empty", "too_dark", "too_bright", "blurry"


@dataclass
class Seuils:
    """Seuils de filtrage. Valeurs de départ À CALIBRER sur le jeu de scénarios
    (voir la commande `calibrer`) : on place chaque seuil entre bonnes et mauvaises images."""
    flou: float = 100.0         # variance du Laplacien, sous ce seuil -> blurry
    sombre: float = 40.0        # luminosité moyenne (0-255), sous ce seuil -> too_dark
    clair: float = 215.0        # luminosité moyenne, au-dessus -> too_bright
    ecart_type_min: float = 6.0  # écart-type des pixels, sous ce seuil -> empty (image uniforme)


@dataclass
class Candidat:
    """Une image brute reçue (message `image_captured`)."""
    chemin: str                        # relatif à la racine des données
    horodatage: Optional[str] = None   # None -> date de modification du fichier


@dataclass
class Resultat:
    event_id: str
    image_source: str
    selectionnee: Optional[dict] = None          # image retenue (chemin, taille, qualité)
    rejetees: list = field(default_factory=list)  # [{"image_path", "reason"}] -> contrat
    hors_fenetre: list = field(default_factory=list)       # ignorées : trop loin du départ
    valides_non_retenues: list = field(default_factory=list)  # valides mais moins nettes
    scores: dict = field(default_factory=dict)   # chemin -> {blur_score, brightness, ...}

    @property
    def image_usable(self) -> bool:
        """Valeur du champ data_quality.image_usable du message `context`."""
        return self.selectionnee is not None


# ----------------------------------------------------------------------------------------
# 1. Horodatage
# ----------------------------------------------------------------------------------------
def vers_datetime(valeur, tz_naif=TZ_MAROC) -> datetime:
    """Convertit str ISO 8601 / format EXIF / datetime / epoch en datetime UTC."""
    if isinstance(valeur, (int, float)):
        return datetime.fromtimestamp(valeur, UTC)
    if isinstance(valeur, datetime):
        dt = valeur
    elif isinstance(valeur, str):
        s = valeur.strip()
        if s.endswith(("Z", "z")):
            s = s[:-1] + "+00:00"
        try:
            dt = datetime.fromisoformat(s)
        except ValueError:
            dt = datetime.strptime(s, "%Y:%m:%d %H:%M:%S")  # format EXIF
    else:
        raise TypeError(f"Horodatage non pris en charge : {type(valeur)!r}")
    if dt.tzinfo is None:
        dt = dt.replace(tzinfo=tz_naif)
    return dt.astimezone(UTC)


def normaliser_horodatage(valeur, tz_naif=TZ_MAROC) -> str:
    """Retourne l'horodatage au format du contrat : 2026-11-27T08:31:05Z."""
    return vers_datetime(valeur, tz_naif).strftime("%Y-%m-%dT%H:%M:%SZ")


# ----------------------------------------------------------------------------------------
# 3 et 4. Normalisation et filtrage
# ----------------------------------------------------------------------------------------
def normaliser_image(img: np.ndarray, largeur: int = 640) -> np.ndarray:
    """Redimensionne à largeur fixe en gardant les proportions (image BGR 8 bits)."""
    h, w = img.shape[:2]
    hauteur = max(1, round(h * largeur / w))
    interp = cv2.INTER_AREA if w > largeur else cv2.INTER_LINEAR
    return cv2.resize(img, (largeur, hauteur), interpolation=interp)


def mesurer(img: np.ndarray) -> dict:
    """Scores de qualité d'une image déjà normalisée."""
    gris = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    return {
        "blur_score": float(cv2.Laplacian(gris, cv2.CV_64F).var()),
        "brightness": float(gris.mean()),
        "std": float(gris.std()),
    }


def motif_de_rejet(scores: dict, seuils: Seuils) -> Optional[str]:
    """Retourne le motif de rejet, ou None si l'image est utilisable.
    L'ordre compte : une image sombre est aussi peu contrastée et « floue », on veut le vrai
    motif. On teste donc la luminosité d'abord, puis l'uniformité, puis la netteté."""
    if scores["brightness"] < seuils.sombre:
        return TOO_DARK
    if scores["brightness"] > seuils.clair:
        return TOO_BRIGHT
    if scores["std"] < seuils.ecart_type_min:
        return EMPTY
    if scores["blur_score"] < seuils.flou:
        return BLURRY
    return None


# ----------------------------------------------------------------------------------------
# Pipeline complet
# ----------------------------------------------------------------------------------------
def pretraiter(
    event_id: str,
    candidats: list,
    instant_depart=None,
    racine: str = ".",
    image_source: str = "raspberry",
    seuils: Seuils = Seuils(),
    largeur: int = 640,
    fenetre_s: float = 10.0,
    dossier_sortie: str = "clean",
    tz_naif=TZ_MAROC,
) -> Resultat:
    """Traite les images brutes d'un départ.

    instant_depart : horodatage de l'ouverture de la porte (None -> pas de filtre de fenêtre).
    fenetre_s      : on ne garde que les images prises à ± fenetre_s secondes du départ.
    """
    res = Resultat(event_id=event_id, image_source=image_source)
    depart = vers_datetime(instant_depart, tz_naif) if instant_depart else None
    valides = []  # (blur, ecart_au_depart_s, chemin, image normalisée, scores, horodatage)

    for c in candidats:
        chemin_abs = os.path.join(racine, c.chemin)
        # -- horodatage de l'image
        if c.horodatage is not None:
            ts = vers_datetime(c.horodatage, tz_naif)
        elif os.path.exists(chemin_abs):
            ts = datetime.fromtimestamp(os.path.getmtime(chemin_abs), UTC)
        else:
            ts = None
        ecart = abs((ts - depart).total_seconds()) if (ts and depart) else 0.0

        # -- fenêtre autour du départ
        if depart is not None and ts is not None and ecart > fenetre_s:
            log.info("%s ignorée : à %.1f s du départ (fenêtre %.1f s)", c.chemin, ecart, fenetre_s)
            res.hors_fenetre.append(c.chemin)
            continue

        # -- lecture (cv2.imread applique l'orientation EXIF des photos de téléphone)
        img = cv2.imread(chemin_abs, cv2.IMREAD_COLOR) if os.path.exists(chemin_abs) else None
        if img is None or img.size == 0:
            log.warning("%s illisible ou absente -> rejet (empty)", c.chemin)
            res.rejetees.append({"image_path": c.chemin, "reason": EMPTY})
            continue

        # -- normalisation puis filtrage (les scores sont comparables entre caméras)
        img_n = normaliser_image(img, largeur)
        scores = mesurer(img_n)
        res.scores[c.chemin] = {k: round(v, 1) for k, v in scores.items()}
        motif = motif_de_rejet(scores, seuils)
        if motif:
            log.info("%s rejetée : %s (%s)", c.chemin, motif, res.scores[c.chemin])
            res.rejetees.append({"image_path": c.chemin, "reason": motif})
        else:
            valides.append((scores["blur_score"], ecart, c.chemin, img_n, scores,
                            ts.strftime("%Y-%m-%dT%H:%M:%SZ") if ts else None))

    # -- sélection : la plus nette ; à égalité, la plus proche du départ
    if valides:
        valides.sort(key=lambda v: (-v[0], v[1]))
        _, _, chemin, img_n, scores, ts = valides[0]
        sortie_rel = os.path.join(dossier_sortie, f"{event_id}.jpg")
        os.makedirs(os.path.join(racine, dossier_sortie), exist_ok=True)
        cv2.imwrite(os.path.join(racine, sortie_rel), img_n, [cv2.IMWRITE_JPEG_QUALITY, 90])
        h, w = img_n.shape[:2]
        res.selectionnee = {
            "image_path": sortie_rel.replace(os.sep, "/"),
            "source_path": chemin,
            "width": w, "height": h,
            "quality": {"blur_score": round(scores["blur_score"], 1),
                        "brightness": round(scores["brightness"], 1)},
            "timestamp": ts,
        }
        res.valides_non_retenues = [v[2] for v in valides[1:]]
    else:
        log.warning("%s : aucune image utilisable", event_id)
    return res


def vers_message_image_selected(res: Resultat, message_id: str, horodatage=None) -> Optional[dict]:
    """Construit le message `image_selected` du contrat (§5.4).
    Retourne None si aucune image n'est utilisable : dans ce cas on n'envoie PAS ce message,
    on envoie un `context` avec data_quality.image_usable = false (voir res.image_usable)."""
    if not res.image_usable:
        return None
    s = res.selectionnee
    return {
        "schema_version": "1.0",
        "type": "image_selected",
        "message_id": message_id,
        "event_id": res.event_id,
        "timestamp": normaliser_horodatage(horodatage or datetime.now(UTC)),
        "source": "data",
        "image_source": res.image_source,
        "image_path": s["image_path"],
        "width": s["width"],
        "height": s["height"],
        "quality": s["quality"],
        "rejected_candidates": res.rejetees,
    }


# ----------------------------------------------------------------------------------------
# Calibration des seuils
# ----------------------------------------------------------------------------------------
def calibrer(dossier: str, largeur: int = 640) -> list:
    """Calcule les scores de toutes les images d'un dossier, pour choisir les seuils.
    Méthode : lancer sur des images bonnes ET sur des images volontairement floues/sombres,
    puis placer chaque seuil entre les deux groupes."""
    lignes = []
    for nom in sorted(os.listdir(dossier)):
        if not nom.lower().endswith((".jpg", ".jpeg", ".png")):
            continue
        img = cv2.imread(os.path.join(dossier, nom), cv2.IMREAD_COLOR)
        if img is None:
            lignes.append({"image": nom, "blur_score": "", "brightness": "", "std": ""})
            continue
        s = mesurer(normaliser_image(img, largeur))
        lignes.append({"image": nom, **{k: round(v, 1) for k, v in s.items()}})
    return lignes


# ----------------------------------------------------------------------------------------
# Ligne de commande
# ----------------------------------------------------------------------------------------
def _main(argv=None) -> int:
    p = argparse.ArgumentParser(description="Prétraitement LIFEWISE")
    sp = p.add_subparsers(dest="cmd", required=True)

    t = sp.add_parser("traiter", help="traiter les images d'un départ")
    t.add_argument("--racine", default=".", help="dossier des données (contient raw/ et clean/)")
    t.add_argument("--event", required=True, help="identifiant du départ, ex. evt_0042")
    t.add_argument("--depart", help="instant d'ouverture de la porte (ISO 8601)")
    t.add_argument("--source", default="raspberry", choices=["raspberry", "phone", "webcam"])
    t.add_argument("--images", nargs="+", required=True, help="chemins relatifs à --racine")
    t.add_argument("--fenetre", type=float, default=10.0, help="± secondes autour du départ")
    t.add_argument("--largeur", type=int, default=640)
    t.add_argument("--flou", type=float, default=Seuils.flou)
    t.add_argument("--sombre", type=float, default=Seuils.sombre)
    t.add_argument("--clair", type=float, default=Seuils.clair)
    t.add_argument("--message-id", default="msg_000000")
    t.add_argument("--sortie", help="écrire le message JSON dans ce fichier")

    c = sp.add_parser("calibrer", help="afficher les scores d'un dossier d'images")
    c.add_argument("dossier")
    c.add_argument("--csv", help="enregistrer aussi les scores dans un CSV")

    a = p.parse_args(argv)
    logging.basicConfig(level=logging.INFO, format="%(levelname)s %(message)s", stream=sys.stderr)

    if a.cmd == "calibrer":
        lignes = calibrer(a.dossier)
        print(f"{'image':40s} {'flou':>9s} {'lumin.':>8s} {'ecart':>7s}")
        for l in lignes:
            print(f"{l['image']:40s} {l['blur_score']:>9} {l['brightness']:>8} {l['std']:>7}")
        if a.csv:
            with open(a.csv, "w", newline="", encoding="utf-8") as f:
                w = csv.DictWriter(f, fieldnames=["image", "blur_score", "brightness", "std"])
                w.writeheader(); w.writerows(lignes)
        return 0

    seuils = Seuils(flou=a.flou, sombre=a.sombre, clair=a.clair)
    res = pretraiter(a.event, [Candidat(i) for i in a.images], instant_depart=a.depart,
                     racine=a.racine, image_source=a.source, seuils=seuils,
                     largeur=a.largeur, fenetre_s=a.fenetre)
    msg = vers_message_image_selected(res, a.message_id)
    if msg is None:
        print(json.dumps({"image_usable": False, "rejected_candidates": res.rejetees,
                          "hors_fenetre": res.hors_fenetre}, ensure_ascii=False, indent=2))
        return 2  # aucune image utilisable
    texte = json.dumps(msg, ensure_ascii=False, indent=2)
    if a.sortie:
        with open(a.sortie, "w", encoding="utf-8") as f:
            f.write(texte + "\n")
    print(texte)
    return 0


if __name__ == "__main__":
    sys.exit(_main())

"""Tests du module de prétraitement sur des images synthétiques.
Lancer :  python -m unittest test_pretraitement -v
"""
import os
import tempfile
import unittest

import cv2
import numpy as np

import pretraitement as pt


def scene_nette(graine=0, taille=(480, 640)):
    """Image avec beaucoup de contours (objets simulés sur fond texturé)."""
    rng = np.random.default_rng(graine)
    img = rng.integers(90, 170, (*taille, 3), dtype=np.uint8)
    for _ in range(40):
        x, y = int(rng.integers(0, taille[1] - 60)), int(rng.integers(0, taille[0] - 60))
        w, h = int(rng.integers(15, 60)), int(rng.integers(15, 60))
        couleur = tuple(int(c) for c in rng.integers(0, 255, 3))
        cv2.rectangle(img, (x, y), (x + w, y + h), couleur, -1)
    cv2.putText(img, "LIFEWISE", (40, 240), cv2.FONT_HERSHEY_SIMPLEX, 2, (255, 255, 255), 3)
    return img


class TestHorodatage(unittest.TestCase):
    def test_formats(self):
        n = pt.normaliser_horodatage
        self.assertEqual(n("2026-11-27T08:31:05Z"), "2026-11-27T08:31:05Z")
        self.assertEqual(n("2026-11-27T09:31:05+01:00"), "2026-11-27T08:31:05Z")
        self.assertEqual(n("2026-11-27 09:31:05"), "2026-11-27T08:31:05Z")   # naïf = heure du Maroc
        self.assertEqual(n("2026:11:27 09:31:05"), "2026-11-27T08:31:05Z")   # format EXIF
        self.assertEqual(n(1795768265), "2026-11-27T08:31:05Z")              # epoch


class TestFiltrage(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.racine = self.tmp.name
        os.makedirs(os.path.join(self.racine, "raw"))
        nette = scene_nette()
        ecrire = lambda nom, img: cv2.imwrite(os.path.join(self.racine, "raw", nom), img)
        ecrire("nette.jpg", nette)
        ecrire("nette_2.jpg", scene_nette(graine=1))
        ecrire("floue.jpg", cv2.GaussianBlur(nette, (41, 41), 0))
        ecrire("sombre.jpg", (nette * 0.12).astype(np.uint8))
        ecrire("claire.jpg", np.clip(nette.astype(int) + 140, 0, 255).astype(np.uint8))
        ecrire("vide.jpg", np.full((480, 640, 3), 128, np.uint8))
        with open(os.path.join(self.racine, "raw", "corrompue.jpg"), "wb") as f:
            f.write(b"pas une image")

    def tearDown(self):
        self.tmp.cleanup()

    def traiter(self, noms, **kw):
        cands = [pt.Candidat(f"raw/{n}.jpg", kw.pop("ts", None)) for n in noms]
        return pt.pretraiter("evt_0042", cands, racine=self.racine, **kw)

    def test_motifs_de_rejet(self):
        r = self.traiter(["nette", "floue", "sombre", "claire", "vide", "corrompue"])
        motifs = {x["image_path"]: x["reason"] for x in r.rejetees}
        self.assertEqual(motifs["raw/floue.jpg"], pt.BLURRY)
        self.assertEqual(motifs["raw/sombre.jpg"], pt.TOO_DARK)
        self.assertEqual(motifs["raw/claire.jpg"], pt.TOO_BRIGHT)
        self.assertEqual(motifs["raw/vide.jpg"], pt.EMPTY)
        self.assertEqual(motifs["raw/corrompue.jpg"], pt.EMPTY)
        self.assertNotIn("raw/nette.jpg", motifs)
        self.assertTrue(r.image_usable)

    def test_selection_de_la_plus_nette(self):
        r = self.traiter(["floue", "nette", "nette_2"])
        self.assertIn(r.selectionnee["source_path"], ("raw/nette.jpg", "raw/nette_2.jpg"))
        scores = {k: v["blur_score"] for k, v in r.scores.items()}
        meilleur = max(("raw/nette.jpg", "raw/nette_2.jpg"), key=scores.get)
        self.assertEqual(r.selectionnee["source_path"], meilleur)

    def test_sortie_normalisee(self):
        r = self.traiter(["nette"])
        self.assertEqual(r.selectionnee["width"], 640)
        img = cv2.imread(os.path.join(self.racine, r.selectionnee["image_path"]))
        self.assertEqual(img.shape[1], 640)
        self.assertEqual(r.selectionnee["image_path"], "clean/evt_0042.jpg")

    def test_aucune_image_utilisable(self):
        r = self.traiter(["floue", "sombre"])
        self.assertFalse(r.image_usable)
        self.assertIsNone(pt.vers_message_image_selected(r, "msg_1"))
        self.assertEqual(len(r.rejetees), 2)

    def test_fenetre_autour_du_depart(self):
        cands = [pt.Candidat("raw/nette.jpg", "2026-11-27T08:31:04Z"),
                 pt.Candidat("raw/nette_2.jpg", "2026-11-27T08:35:00Z")]
        r = pt.pretraiter("evt_0042", cands, instant_depart="2026-11-27T08:31:02Z",
                          racine=self.racine, fenetre_s=10)
        self.assertEqual(r.hors_fenetre, ["raw/nette_2.jpg"])
        self.assertEqual(r.selectionnee["source_path"], "raw/nette.jpg")

    def test_message_conforme_au_contrat(self):
        r = self.traiter(["nette", "floue"], image_source="phone")
        m = pt.vers_message_image_selected(r, "msg_000190", "2026-11-27T08:31:05Z")
        for cle in ("schema_version", "type", "message_id", "event_id", "timestamp", "source",
                    "image_source", "image_path", "width", "height", "quality",
                    "rejected_candidates"):
            self.assertIn(cle, m)
        self.assertEqual(m["type"], "image_selected")
        self.assertEqual(m["source"], "data")
        self.assertEqual(m["image_source"], "phone")
        self.assertEqual(set(m["quality"]), {"blur_score", "brightness"})
        self.assertEqual(m["rejected_candidates"],
                         [{"image_path": "raw/floue.jpg", "reason": "blurry"}])
        self.assertTrue(m["timestamp"].endswith("Z"))


if __name__ == "__main__":
    unittest.main()

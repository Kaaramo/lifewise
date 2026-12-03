# Sous-équipe 3. Vision (VLM)

**Membres.** Bachirou Konate (référent), Yasser Nadi.

Missions, tâches, attentes et livrables : `docs/equipes/03 Vision (VLM).md`.

| Dossier | Contenu |
|---|---|
| `code/` | Notebooks d'exploration (protocoles 1 et 2) et d'évaluation chiffrée |
| `documents/` | Prompts système, tableaux d'exploration, annotations et métriques d'évaluation |
| `sample test/` | Les 20 images de test (`img01` à `img20`) |
| `correction-apportee/` | Nos retours sur le contrat d'interface commun |
| `archives/` | Anciens fichiers gardés pour mémoire |
| `rapport/` | Ses sections du rapport LaTeX, un fichier `.tex` par section |
| `guide/` | Ses diapositives du guide PowerPoint |

## Ce qu'on a fait

*Dernière mise à jour : 3 décembre 2026.*

1. **Exploration de 3 modèles** (Moondream2, LLaVA 7B, YOLO-World) sur les 20 images de `sample test/`,
   en local sur notre PC (processeur seul). Chaque modèle reçoit une question simple (« décris l'image ») et
   notre prompt système qui demande un JSON avec `keys`, `wallet`, `phone`.
   - Protocole 1 : [`code/01_exploration_modeles_protocole1.ipynb`](code/01_exploration_modeles_protocole1.ipynb), prompt dans [`documents/protocole1_prompt-systeme.md`](documents/protocole1_prompt-systeme.md).
   - Protocole 2 : même chose avec un prompt et un format revus, [`code/01_exploration_modeles_protocole2.ipynb`](code/01_exploration_modeles_protocole2.ipynb) et [`documents/protocole2_prompt-systeme.md`](documents/protocole2_prompt-systeme.md).
   - Tableaux de résultats : `documents/exploration/` (protocole 1) et `documents/exploration_protocole2/` (protocole 2).
2. **Évaluation chiffrée** : les 20 images sont annotées à la main ([`documents/evaluation/annotations.csv`](documents/evaluation/annotations.csv)).
   [`code/02_evaluation.ipynb`](code/02_evaluation.ipynb) compare les réponses à ces annotations (précision, rappel,
   objets inventés, temps) et produit les graphiques dans `documents/evaluation/figures/`.
3. **Contrat d'interface** : on a proposé l'ajout d'un champ `status` (`success` / `error`) pour signaler un échec
   du modèle, voir `correction-apportee/`.

## Ce qu'on en retient

- **LLaVA 7B et Moondream2** décrivent bien les images en texte libre, mais remplissent mal notre JSON (objets
  inventés, prompt recopié) et sont trop lents : environ 90 s et 9 s par image, pour une limite de 5 s.
- **YOLO-World** est le seul assez rapide (0,5 s par image, 1,4 Go de RAM), mais il rate souvent les clés et
  le portefeuille.
- **Piste retenue pour l'instant :** un détecteur de type YOLO-World, à améliorer sur les clés et le portefeuille.

**Prochaines étapes :** améliorer YOLO-World (vocabulaire, modèle plus grand ou réentraînement sur nos images),
fixer le seuil de confiance avec la courbe de l'évaluation, puis tester le modèle retenu sur un vrai Raspberry Pi.

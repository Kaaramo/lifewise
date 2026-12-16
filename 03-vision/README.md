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
| `rapport/` | Nos sections du rapport LaTeX (chapitres 2 à 5), figures, et `Yasser.md` (ce qu'il reste à rédiger) |
| `guide/` | Ses diapositives du guide PowerPoint |

## Ce qu'on a fait

*Dernière mise à jour : 11 décembre 2026.*

1. **Exploration de 3 modèles** (Moondream2, LLaVA 7B, YOLO-World) sur les 20 images de `sample test/`,
   en local sur notre PC (processeur seul). Chaque modèle reçoit une question simple (« décris l'image ») et
   notre prompt système qui demande un JSON avec `keys`, `wallet`, `phone`.
   - Protocole 1 : [`code/01_exploration_modeles_protocole1.ipynb`](code/01_exploration_modeles_protocole1.ipynb), prompt dans [`documents/protocole1_prompt-systeme.md`](documents/protocole1_prompt-systeme.md).
   - Protocole 2 : même chose avec un prompt et un format revus, [`code/01_exploration_modeles_protocole2.ipynb`](code/01_exploration_modeles_protocole2.ipynb) et [`documents/protocole2_prompt-systeme.md`](documents/protocole2_prompt-systeme.md).
   - Tableaux de résultats : `documents/exploration_protocole1/` (protocole 1) et `documents/exploration_protocole2/` (protocole 2).
2. **Évaluation chiffrée** : les 20 images sont annotées à la main ([`documents/evaluation/annotations.csv`](documents/evaluation/annotations.csv)).
   [`code/02_evaluation.ipynb`](code/02_evaluation.ipynb) compare les réponses à ces annotations (précision, rappel,
   objets inventés, temps) et produit les graphiques dans `documents/evaluation/figures/`.
3. **Contrat d'interface** : on a proposé l'ajout d'un champ `status` (`success` / `error`) pour signaler un échec
   du modèle, voir `correction-apportee/`.
4. **Rapport** : chapitres 2 (état de l'art) et 3 (conception) terminés, chapitres 4 et 5 terminés pour la partie
   processeur. La partie GPU est à rédiger par Yasser, voir [`rapport/Yasser.md`](rapport/Yasser.md).

## Ce qu'on en retient

- **Sur processeur, aucun modèle ne convient.** LLaVA 7B et Moondream2 sont trop lents (environ 80 s et 8 s par
  image, pour une limite de 5 s) et inventent des objets. YOLO-World est rapide (0,5 s) mais rate presque tous nos objets.
- **Décision (validée avec la coordination) :** le Raspberry Pi sert de relais et le modèle tourne sur un GPU dans
  le cloud. Le message `vision.objects` ne change pas pour les autres équipes.

**Prochaines étapes :** tester les modèles sur GPU avec les mêmes images et la même évaluation (Yasser), choisir le
modèle final et son seuil, mettre en place le relais et le cloud, puis compléter le rapport (partie GPU).

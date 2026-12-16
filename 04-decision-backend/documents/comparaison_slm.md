# LIFEWISE — Comparaison S2 des SLM

**Date de génération :** 2026-12-03
**Important :** résultats sur scénarios synthétiques uniquement; tests sur scénarios Data et validation humaine des messages encore nécessaires.

## Protocole

- Mêmes 18 scénarios simulés, mêmes consignes et mêmes contraintes JSON pour tous les modèles.
- Température 0, seed 42, longueur de contexte 2048, budget de génération 220 tokens.
- Échauffement par modèle avant la mesure.
- Mesures: décision exacte, JSON valide, fausses alertes, violations strictes, latence médiane.

## Résultats

| Modèle | N | Décision correcte | JSON valide | Fausses alertes | Violations strictes | Latence médiane (ms) |
|---|---:|---:|---:|---:|---:|---:|
| qwen3:4b | 54 | 38.9% | 100.0% | 0.0% | 0 | 563.05 |
| phi4-mini:3.8b-q4_K_M | 54 | 38.9% | 94.4% | 0.0% | 0 | 924.53 |
| ministral-3:3b | 54 | 22.2% | 61.1% | 0.0% | 0 | 646.79 |

## Interprétation provisoire

**Candidat à analyser en premier :** `qwen3:4b` (tri indicatif : violations strictes, allégations interdites, exactitude, fausses alertes, validité JSON, latence).
**Ne pas conclure définitivement** tant que les justifications et les cas d’échec n’ont pas été examinés à la main.

## Vérification manuelle à compléter

- [ ] Relire `details.csv`, notamment les `CHECK` et les alertes.
- [ ] Tester les vrais scénarios annotés fournis par Data.
- [ ] Vérifier les performances sur la machine cible et la licence du modèle.
- [ ] Noter les limites et raisons du choix dans le rapport.

## Conclusion

Le modèle définitif sera choisi après validation du contrat commun et réévaluation sur les scénarios annotés.

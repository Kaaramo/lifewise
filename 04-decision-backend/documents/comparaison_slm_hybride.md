# LIFEWISE — Benchmark hybride : SLM pour les justifications
**Date :** 2026-12-03

## Objet
La décision est produite par le moteur de règles. Le SLM ne rédige que le rappel et sa justification pour les alertes autorisées.
Ce protocole complète le benchmark direct initial ; il ne mesure pas les décisions prises par un SLM autonome.

## Protocole
- Scénarios synthétiques : 18 au total, dont 4 cas d’alertes autorisées.
- Répétitions par scénario et modèle : 3.
- Température 0, seed 42, même structure JSON et mêmes instructions.
- Contrôles automatiques heuristiques, à compléter par revue humaine.

## Résultats
| Modèle | Appels | Format valide | Message conforme | Justification conforme | Les deux | Allégations interdites | Latence médiane (ms) |
|---|---:|---:|---:|---:|---:|---:|---:|
| phi4-mini:3.8b-q4_K_M | 12 | 100.0% | 100.0% | 100.0% | 100.0% | 0.0% | 665.04 |
| qwen3:4b | 12 | 100.0% | 100.0% | 100.0% | 100.0% | 0.0% | 797.62 |
| ministral-3:3b | 12 | 100.0% | 75.0% | 50.0% | 50.0% | 25.0% | 841.39 |

## Limites
- Le taux de décision correcte de 100 % n’est PAS une performance du SLM : ce résultat est fixé par les règles.
- L’échantillon contient peu de cas d’alerte ; ces résultats sont exploratoires.
- Des instructions déterministes et un seed fixe peuvent produire les mêmes sorties aux répétitions.
- Les heuristiques de qualité ne remplacent pas la lecture des justifications et messages.
- Les champs JSON et les scénarios doivent être validés avec Data et Vision.

## Avant la sélection finale
- [ ] Lire les textes du fichier `details.csv` et noter les erreurs qualitatives.
- [ ] Faire confirmer le contrat JSON et utiliser les cas annotés Data.
- [ ] Choisir un modèle suivant validité, prudence et latence.

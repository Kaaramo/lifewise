# LIFEWISE — Bilan S2 : Décision & Backend

**Statut : résultats expérimentaux sur données synthétiques ; interfaces non encore validées avec Data, Vision, Web et Mobile.**

## Livrables réalisés

- Un moteur de règles qui autorise ou refuse une vérification et distingue les données insuffisantes.
- Un benchmark direct : mêmes 18 scénarios synthétiques pour les trois SLM, 3 répétitions.
- Un benchmark hybride : le moteur de règles décide, le SLM rédige uniquement les alertes autorisées.
- Une orchestration locale avec notifications **simulées** et gestion de l'échec Vision.
- Tests unitaires, sorties JSON, journaux et première proposition d'API (non implémentée à ce stade).

## Benchmark direct — scénario de décision autonome

| Modèle | Exactitude décisionnelle | JSON valide | Rappel des alertes | Latence médiane (ms) |
|---|---:|---:|---:|---:|
| `phi4-mini:3.8b-q4_K_M` | 38.9 % | 94.4 % | 0.0 % | 924.53 |
| `qwen3:4b` | 38.9 % | 100.0 % | 0.0 % | 563.05 |
| `ministral-3:3b` | 22.2 % | 61.1 % | 0.0 % | 646.79 |

**Interprétation :** ce protocole montre les limites des SLM laissés seuls pour décider. Un taux de fausses alertes nul, associé à un rappel nul, ne prouve pas une bonne performance.

## Benchmark hybride — rédaction des alertes autorisées

| Modèle | Appels | Message + justification conformes (heuristique) | Allégations interdites détectées | Latence médiane (ms) |
|---|---:|---:|---:|---:|
| `phi4-mini:3.8b-q4_K_M` | 12 | 100.0 % | 0.0 % | 665.04 |
| `qwen3:4b` | 12 | 100.0 % | 0.0 % | 797.62 |
| `ministral-3:3b` | 12 | 50.0 % | 25.0 % | 841.39 |

**Point méthodologique :** les scores du benchmark hybride évaluent la conformité automatique des textes, **pas l'exactitude décisionnelle du SLM**, car les règles déterminent l'action. L'échantillon couvre seulement 4 scénarios d'alerte, répétés trois fois, et les répétitions peuvent produire les mêmes sorties. Ne pas additionner ou comparer directement les deux benchmarks.

## Revue qualitative des sorties (un exemple par scénario et modèle)

- Phi-4 Mini : formulations prudentes et cohérentes dans les 4 exemples examinés.
- Qwen3 4B : formulations également prudentes et cohérentes dans les 4 exemples examinés.
- Ministral 3B : au moins une formulation problématique, « N’oubliez pas vos clés », affirmant implicitement un oubli non démontré.

**Candidat provisoire :** Phi-4 Mini pour la rédaction d'alertes, avec validation de sortie et message de repli déterministe. Ce choix reste conditionnel aux scénarios annotés de Data, à la validation des contrats et à un échantillon plus large.

## Validation locale de la chaîne

- S04 : `verification_recommended`, SLM appelé et accepté, notification simulée.
- S06 : `insufficient_evidence`, SLM non appelé, aucune notification simulée.
- L'utilisateur a obtenu **13/13 tests automatiques réussis** sur sa machine lors de la vérification S2.
- Ne pas présenter la simulation comme une notification réellement reçue sur téléphone.

## Points à terminer

- Validation du contrat d'entrée Vision et de l'objet contexte Data.
- Validation des endpoints API avec Web et Mobile ; FastAPI, SQLite et notifications réelles restent à développer/intégrer.
- Mesures sur le jeu de scénarios annotés Data et reprise de l'évaluation sur un jeu plus diversifié.
- Intégration des sections appropriées dans les chapitres LaTeX officiels après relecture de leur contenu.

## Exécution depuis `04-decision-backend/code/slm_benchmark/`

```bash
python3 -m unittest discover -s tests -v
python3 run_pipeline_hybrid.py --scenario S04 --model phi4-mini:3.8b-q4_K_M
python3 run_pipeline_hybrid.py --scenario S06 --model phi4-mini:3.8b-q4_K_M
```

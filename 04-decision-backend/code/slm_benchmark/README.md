# LIFEWISE — Équipe 4 / S2 — Decision & Backend

Ce dossier implémente une **expérimentation sur données simulées** : moteur de règles de référence, comparateur de SLM, orchestrateur et tests. **Aucun appel réseau extérieur** : le benchmark envoie des requêtes à l'API Ollama locale, `http://localhost:11434`.

> Contrats provisoires : les champs `evaluated_labels`, `expected_items`, `image_usable`, `collection_enabled` ne figurent pas tous dans la proposition Vision et ne doivent pas être présentés comme validés officiellement.

## Exécution rapide

```bash
python3 -m unittest discover -s tests -v
python3 benchmark.py --dry-run --out ../../documents/resultats/baseline
python3 run_pipeline.py --scenario S04
```

## Benchmark réel

```bash
ollama pull phi4-mini:3.8b-q4_K_M
ollama pull qwen3:4b
ollama pull ministral-3:3b
python3 benchmark.py --models phi4-mini:3.8b-q4_K_M qwen3:4b ministral-3:3b --repeats 3 --out ../../documents/resultats/comparison
python3 make_report.py
python3 run_pipeline.py --scenario S04 --model qwen3:4b
```

Les modèles Ollama doivent être téléchargés localement mais leurs poids ne sont **jamais** committés.

## Fichiers

- `scenarios.json`: 18 scénarios **synthétiques**, et labels attendus selon la politique proposée.
- `decision_rules.py`: règles S2 de référence; ne présume pas que non-reconnaissance = oubli.
- `benchmark.py`: protocole local, enregistrement métriques CSV et métadonnées.
- `run_pipeline.py`: chaîne simulée Data → Vision → règles → SLM facultatif → validateur → notification simulée.
- `make_report.py`: rapport de comparaison auto-rempli **uniquement après vraie exécution**.
- `tests/`: tests automatiques.

Les données doivent ensuite être remplacées/complétées par les scénarios annotés de l'équipe Data. Les captures doivent refléter **les résultats réellement obtenus**.

## Documentation associée

`../../documents/regles_decision.md`, `../../documents/contrat_api_proposition.md`, `../../documents/captures/`.

## Limites

- Ne traite qu'un résultat Vision synthétique par événement (fusion multi-images reportée).
- La qualité visuelle et les labels évalués sont simulés.
- `false_alert_rate` est ici calculé relativement aux décisions attendues du scénario, pas aux véritables oublis.
- Le modèle non conforme est rejeté au profit de la politique déterministe.
- L'API FastAPI réelle, SQLite et l'envoi d'une notification physique relèvent de S3.

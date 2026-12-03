# Captures de preuve S2

Placez uniquement des captures de **vos vraies exécutions**. Cachez les noms d'utilisateurs, adresses privées, tokens, chemins sensibles et données personnelles.

- `01_versions.png` : `python3 --version`, `git --version`, `ollama --version`.
- `02_ollama_models.png` : `ollama list` montrant Phi, Qwen, Ministral.
- `03_tests.png` : fin de `python3 -m unittest discover -s tests -v` avec `OK`.
- `04_baseline.png` : benchmark `--dry-run`, ligne `SUMMARY`.
- `05_benchmark.png` : exécution des trois modèles, fin `SUMMARY`.
- `06_resultats.png` : `column -s, -t < ../../documents/resultats/comparison/summary.csv` ou CSV ouvert dans un éditeur.
- `07_pipeline.png` : exécution de `run_pipeline.py --scenario S04 --model ...`.
- `08_github_pr.png` : Pull Request vers `main`, une fois réellement créée.

Facultatif : capture `09_api_contract.png` du Markdown ouvert sur GitHub.

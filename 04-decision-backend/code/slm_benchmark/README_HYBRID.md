# LIFEWISE S2 — complément du benchmark direct

Le premier benchmark a montré un **rappel des alertes de 0 %** pour les trois modèles : aucun des SLM n'a correctement initié les vérifications attendues selon les règles de référence. Le benchmark direct est conservé comme **mesure exploratoire V1** ; ne pas le supprimer.

## Nouvelle expérience

Dans une architecture hybride plus fiable, le moteur de règles décide si l'alerte est autorisée. Le SLM n'est appelé **que** pour produire un message et une justification prudents, jamais pour changer l'action. Pour cette raison, nous évaluons la qualité du texte et du format, **pas** un taux de décisions correctes du SLM.

À exécuter dans le dossier `04-decision-backend/code/slm_benchmark/` :

```bash
python3 diagnose_v1.py
python3 -m unittest discover -s tests -v
python3 benchmark_hybrid.py --models phi4-mini:3.8b-q4_K_M qwen3:4b ministral-3:3b --repeats 3
python3 make_hybrid_report.py
cat ../../documents/comparaison_slm_hybride.md
python3 run_pipeline_hybrid.py --scenario S04 --model qwen3:4b
python3 run_pipeline_hybrid.py --scenario S06 --model qwen3:4b
```

Résultats dans `../../documents/resultats/hybrid/` :
- `summary.csv` : conformité du JSON, de la formulation et des justifications, durée d'inférence ;
- `details.csv` : **messages complets** à contrôler manuellement ;
- `metadata.json` : configuration de l'expérience.

Note : le benchmark utilise actuellement **4 scénarios déclenchant une alerte** sur 18 ; chaque modèle est donc appelé 12 fois avec `--repeats 3`. Ce petit effectif suffit pour une exploration S2, **pas** pour une démonstration scientifique définitive. Les scores de texte sont produits par des heuristiques simples, donc vérifier manuellement les textes. Si les modèles obtiennent de faibles scores, examiner `details.csv` avant toute conclusion. Il faudra ensuite valider les scénarios et contrats avec Data/Vision et tester un jeu plus représentatif.

## Captures d'écran conseillées

1. `diagnose_v1.py` — différence entre décisions attendues et produites.
2. Fin de `benchmark_hybrid.py` — tableau comparatif.
3. `../../documents/comparaison_slm_hybride.md` — synthèse.
4. `run_pipeline_hybrid.py --scenario S04 --model qwen3:4b` — démonstration de la décision par règles et de la rédaction par SLM.

Ne jamais publier les modèles téléchargés ni des photos reconnaissables sur un dépôt public.

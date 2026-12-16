"""Generate a cautious Markdown report from hybrid benchmark results."""
from pathlib import Path
import csv
import json
from datetime import date

here = Path(__file__).resolve().parent
root = (here / '../../documents').resolve()
dir_ = root / 'resultats/hybrid'
path = dir_ / 'summary.csv'
if not path.exists():
    raise SystemExit(f'Fichier absent: {path}. Exécute benchmark_hybrid.py avant ce script.')
with path.open(newline='', encoding='utf-8') as f:
    rows = list(csv.DictReader(f))
meta = json.loads((dir_ / 'metadata.json').read_text(encoding='utf-8'))
fmt = lambda x: f'{float(x)*100:.1f}%'
lines = [
    '# LIFEWISE — Benchmark hybride : SLM pour les justifications',
    f'**Date :** {date.today().isoformat()}', '',
    '## Objet',
    'La décision est produite par le moteur de règles. Le SLM ne rédige que le rappel et sa justification pour les alertes autorisées.',
    'Ce protocole complète le benchmark direct initial ; il ne mesure pas les décisions prises par un SLM autonome.', '',
    '## Protocole',
    f'- Scénarios synthétiques : {meta["n_total_scenarios"]} au total, dont {meta["n_alert_scenarios"]} cas d’alertes autorisées.',
    f'- Répétitions par scénario et modèle : {meta["repeats"]}.',
    '- Température 0, seed 42, même structure JSON et mêmes instructions.',
    '- Contrôles automatiques heuristiques, à compléter par revue humaine.', '',
    '## Résultats',
    '| Modèle | Appels | Format valide | Message conforme | Justification conforme | Les deux | Allégations interdites | Latence médiane (ms) |',
    '|---|---:|---:|---:|---:|---:|---:|---:|',
]
for r in rows:
    lines.append(f'| {r["model"]} | {r["n_calls"]} | {fmt(r["valid_schema_rate"])} | '
                 f'{fmt(r["message_quality_rate"])} | {fmt(r["justification_quality_rate"])} | '
                 f'{fmt(r["both_quality_rate"])} | {fmt(r["forbidden_claim_rate"])} | {r["median_wall_ms"]} |')
lines += ['', '## Limites',
          '- Le taux de décision correcte de 100 % n’est PAS une performance du SLM : ce résultat est fixé par les règles.',
          '- L’échantillon contient peu de cas d’alerte ; ces résultats sont exploratoires.',
          '- Des instructions déterministes et un seed fixe peuvent produire les mêmes sorties aux répétitions.',
          '- Les heuristiques de qualité ne remplacent pas la lecture des justifications et messages.',
          '- Les champs JSON et les scénarios doivent être validés avec Data et Vision.', '',
          '## Avant la sélection finale',
          '- [ ] Lire les textes du fichier `details.csv` et noter les erreurs qualitatives.',
          '- [ ] Faire confirmer le contrat JSON et utiliser les cas annotés Data.',
          '- [ ] Choisir un modèle suivant validité, prudence et latence.', '']
out = root / 'comparaison_slm_hybride.md'
out.parent.mkdir(parents=True, exist_ok=True)
out.write_text('\n'.join(lines), encoding='utf-8')
print('Compte rendu écrit:', out)

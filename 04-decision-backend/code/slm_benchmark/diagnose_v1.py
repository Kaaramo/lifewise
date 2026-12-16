"""Print diagnostic counts from your already generated first benchmark details.csv."""
from pathlib import Path
import csv
from collections import Counter

p = Path(__file__).resolve().parent / '../../documents/resultats/comparison/details.csv'
if not p.exists():
    raise SystemExit(f'File not found: {p}')
with p.open(encoding='utf-8', newline='') as f:
    rows = list(csv.DictReader(f))
for model in sorted({r['model'] for r in rows}):
    group = [r for r in rows if r['model'] == model]
    print('\n', model, 'runs:', len(group))
    print('Predictions:', dict(Counter(r['predicted_decision'] or '<invalid>' for r in group)))
    print('Expected:', dict(Counter(r['expected_decision'] for r in group)))
    print('Errors:', dict(Counter(r['validation_error'] for r in group if r['validation_error'])))
    print('Sample S04:', next((r['raw_output'] for r in group if r['id'] == 'S04'), 'missing'))
    print('Sample S09:', next((r['raw_output'] for r in group if r['id'] == 'S09'), 'missing'))

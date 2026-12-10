"""Remplir le brouillon du compte rendu depuis de vrais CSV produits par Ollama."""
from pathlib import Path
import argparse,csv,datetime
HERE=Path(__file__).resolve().parent

def main():
    p=argparse.ArgumentParser()
    p.add_argument('--summary',type=Path,default=HERE/'../../documents/resultats/comparison/summary.csv')
    p.add_argument('--out',type=Path,default=HERE/'../../documents/comparaison_slm.md')
    a=p.parse_args()
    if not a.summary.exists():raise SystemExit(f'Fichier absent: {a.summary}. Exécute benchmark.py --out ../../documents/resultats/comparison')
    with a.summary.open(encoding='utf-8',newline='') as f: rows=list(csv.DictReader(f))
    if not rows:raise SystemExit('summary.csv vide')
    rows.sort(key=lambda r:(int(float(r['strict_violations'])),int(float(r['forbidden_claims'])),-float(r['decision_accuracy']),float(r['false_alert_rate']),-float(r['valid_json_rate']),float(r['median_wall_ms'] or '9999999')))
    result=['# LIFEWISE — Comparaison S2 des SLM','',f'**Date de génération :** {datetime.date.today().isoformat()}',
      '**Important :** résultats sur scénarios synthétiques uniquement; tests sur scénarios Data et validation humaine des messages encore nécessaires.','',
      '## Protocole','',
      '- Mêmes 18 scénarios simulés, mêmes consignes et mêmes contraintes JSON pour tous les modèles.',
      '- Température 0, seed 42, longueur de contexte 2048, budget de génération 220 tokens.',
      '- Échauffement par modèle avant la mesure.',
      '- Mesures: décision exacte, JSON valide, fausses alertes, violations strictes, latence médiane.',
      '', '## Résultats', '',
      '| Modèle | N | Décision correcte | JSON valide | Fausses alertes | Violations strictes | Latence médiane (ms) |',
      '|---|---:|---:|---:|---:|---:|---:|']
    for r in rows:
        result.append(f"| {r['model']} | {r['n_runs']} | {float(r['decision_accuracy'])*100:.1f}% | {float(r['valid_json_rate'])*100:.1f}% | {float(r['false_alert_rate'])*100:.1f}% | {r['strict_violations']} | {r['median_wall_ms']} |")
    result += ['', '## Interprétation provisoire', '',
         f"**Candidat à analyser en premier :** `{rows[0]['model']}` (tri indicatif : violations strictes, allégations interdites, exactitude, fausses alertes, validité JSON, latence).",
         '**Ne pas conclure définitivement** tant que les justifications et les cas d’échec n’ont pas été examinés à la main.',
         '', '## Vérification manuelle à compléter', '',
         '- [ ] Relire `details.csv`, notamment les `CHECK` et les alertes.',
         '- [ ] Tester les vrais scénarios annotés fournis par Data.',
         '- [ ] Vérifier les performances sur la machine cible et la licence du modèle.',
         '- [ ] Noter les limites et raisons du choix dans le rapport.',
         '', '## Conclusion', '',
         'Le modèle définitif sera choisi après validation du contrat commun et réévaluation sur les scénarios annotés.']
    a.out.parent.mkdir(parents=True,exist_ok=True)
    a.out.write_text('\n'.join(result)+'\n',encoding='utf-8')
    print('Compte rendu écrit:',a.out)
if __name__=='__main__':main()

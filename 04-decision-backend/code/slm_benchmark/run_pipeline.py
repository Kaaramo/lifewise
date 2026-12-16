"""LIFEWISE S2: orchestrateur local, simulation sans caméra réelle.
Usage:
  python3 run_pipeline.py --scenario S04
  python3 run_pipeline.py --scenario S04 --model qwen3:4b
"""
from __future__ import annotations
import argparse
import json
from pathlib import Path
from datetime import datetime, timezone
from decision_rules import decide
from benchmark import query_model, parse_and_validate, language_violation

HERE = Path(__file__).resolve().parent


def execute(case:dict, model:str|None=None, host:str='http://localhost:11434')->dict:
    """Conserve la décision déterministe si le SLM est incorrect ou indisponible."""
    ref = decide(case)
    response = dict(ref)
    result = {
        'schema_version':'1.0-prototype',
        'event_id':case['id'],
        'decision':response,
        'mode':'rule_only' if not model else 'hybrid',
        'slm_model':model,
        'slm_accepted':False,
        'slm_error':None,
        'notification_simulated':False,
        'processed_at':datetime.now(timezone.utc).isoformat()
    }
    if model:
        try:
            raw, meta, wall_ms = query_model(host,model,case,120.0)
            candidate,error=parse_and_validate(raw,case)
            result['slm_wall_ms']=wall_ms
            if error:
                result['slm_error']=error
            elif language_violation(candidate):
                result['slm_error']='unsafe_claim'
            elif any(candidate[k]!=ref[k] for k in ('decision','item','reason_code')):
                result['slm_error']='policy_disagreement'
            else:
                result['slm_accepted']=True
                if candidate['decision']=='verification_recommended':
                    response['message']=candidate['message']
        except Exception as exc:
            result['slm_error']=f'{type(exc).__name__}: {str(exc)[:120]}'
    result['decision']=response
    result['notification_simulated']=response['decision']=='verification_recommended'
    return result


def main():
    p=argparse.ArgumentParser()
    p.add_argument('--scenario',default='S04',help='Ex: S04')
    p.add_argument('--model',default=None,help='Ex: qwen3:4b; omit = rules only')
    p.add_argument('--out',default='../../documents/resultats/pipeline_result.json')
    a=p.parse_args()
    cases=json.loads((HERE/'scenarios.json').read_text(encoding='utf-8'))
    try: case=next(c for c in cases if c['id']==a.scenario)
    except StopIteration: raise SystemExit(f'Scénario inconnu {a.scenario}; disponibles: '+', '.join(c['id'] for c in cases))
    output=execute(case, a.model)
    print('[DATA] Contexte simulé chargé')
    print('[VISION] Observation simulée:',case['vision']['status'])
    print('[RULES] Décision de référence:',decide(case)['decision'])
    if a.model:print('[SLM]',a.model,'accepté:',output['slm_accepted'],'erreur:',output['slm_error'])
    print('[NOTIFICATION]','Simulation OK' if output['notification_simulated'] else 'Aucune notification')
    print(json.dumps(output,indent=2,ensure_ascii=False))
    dest=Path(a.out); dest=dest if dest.is_absolute() else HERE/dest
    dest.parent.mkdir(parents=True,exist_ok=True)
    dest.write_text(json.dumps(output,indent=2,ensure_ascii=False)+'\n',encoding='utf-8')
    print('[OUTPUT]',dest.resolve())

if __name__=='__main__':main()

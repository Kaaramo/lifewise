"""Execute the LIFEWISE S2 hybrid pipeline on simulated cases.

Rule engine decides; SLM generates cautious French copy only for authorised alerts.
Any invalid SLM copy falls back to a deterministic message.
"""
from __future__ import annotations

import argparse
import json
from datetime import datetime, timezone
from pathlib import Path

from benchmark_hybrid import evaluate_text, query
from decision_rules import LABELS_FR, REASON_TEXT, decide

HERE = Path(__file__).resolve().parent


def fallback_justification(item: str) -> str:
    article = "les" if item == "keys" else "le" if item in {"wallet", "phone"} else "l'"
    name = LABELS_FR.get(item, item)
    if article == "l'":
        return f"Un départ a été détecté et {article}{name} n'a pas été reconnu dans l'image analysée."
    participle = "reconnues" if item == "keys" else "reconnu"
    auxiliary = "n'ont" if item == "keys" else "n'a"
    return f"Un départ a été détecté et {article} {name} {auxiliary} pas été {participle} dans l'image analysée."


def execute(case: dict, model: str | None = None, host: str = 'http://localhost:11434') -> dict:
    rule = decide(case)
    answer = dict(rule)
    accepted = False
    error = None
    wall_ms = None
    # A model is never consulted if the rule engine has not authorised a reminder.
    if model is not None and rule['decision'] == 'verification_recommended':
        try:
            raw, wall_ms, _ = query(host, model, rule['item'], case, 120)
            text, validation_error, msg_ok, explanation_ok = evaluate_text(raw, rule['item'])
            if validation_error:
                error = validation_error
            elif not (msg_ok and explanation_ok):
                error = 'message_or_justification_failed_checks'
            else:
                accepted = True
                answer['message'] = text['message']
                answer['justification'] = text['justification']
        except Exception as exc:
            error = f'{type(exc).__name__}: {str(exc)[:120]}'
    if rule['decision'] == 'verification_recommended':
        if 'justification' not in answer:
            answer['justification'] = fallback_justification(rule['item'])
        if case['context'].get('calendar_event_soon'):
            answer['justification'] += " Un rendez-vous est prévu dans l'heure."
    else:
        answer['justification'] = REASON_TEXT[rule['reason_code']]
    result = {
        'schema_version': '1.0-prototype',
        'event_id': case['id'],
        'decision': answer,
        'mode': 'hybrid' if model else 'rule_only',
        'slm_model': model,
        'slm_called': bool(model and rule['decision'] == 'verification_recommended'),
        'slm_accepted': accepted,
        'slm_error': error,
        'slm_wall_ms': wall_ms,
        'notification_simulated': rule['decision'] == 'verification_recommended',
        'processed_at': datetime.now(timezone.utc).isoformat(),
    }
    return result


def main() -> None:
    p = argparse.ArgumentParser()
    p.add_argument('--scenario', default='S04')
    p.add_argument('--model', default=None)
    p.add_argument('--out', default='../../documents/resultats/pipeline_hybrid_result.json')
    args = p.parse_args()
    cases = json.loads((HERE/'scenarios.json').read_text(encoding='utf-8'))
    try:
        case = next(c for c in cases if c['id'] == args.scenario)
    except StopIteration:
        raise SystemExit(f'Scénario inconnu: {args.scenario}')
    result = execute(case, args.model)
    print('[DATA] Contexte simulé chargé')
    print('[VISION] Observation simulée:', case['vision']['status'])
    print('[RULES] Décision:', result['decision']['decision'])
    print('[SLM] Appelé:', result['slm_called'], '| accepté:', result['slm_accepted'], '| erreur:', result['slm_error'])
    print('[NOTIFICATION] Simulation:', result['notification_simulated'])
    print(json.dumps(result, ensure_ascii=False, indent=2))
    destination = Path(args.out)
    destination = destination if destination.is_absolute() else HERE/destination
    destination.parent.mkdir(parents=True, exist_ok=True)
    destination.write_text(json.dumps(result, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    print('[OUTPUT]', destination.resolve())


if __name__ == '__main__':
    main()

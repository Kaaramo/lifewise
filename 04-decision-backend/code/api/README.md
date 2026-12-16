# LIFEWISE — API Commune Backend (Sprint S3)

Implémentation des tâches **4.5** (API FastAPI documentée), **4.6** (notifications mobiles via `ntfy` / Webhook HTTP) et **4.7** (persistance complète dans SQLite), en s'appuyant sur le moteur S1 et la chaîne hybride S2 (`../slm_benchmark/`).

## Installation

```bash
cd 04-decision-backend/code/api
pip install -r requirements.txt
```

## Démarrage du serveur

```bash
cd 04-decision-backend/code
uvicorn api.app:app --reload --host 0.0.0.0 --port 8000
```

Documentation interactive Swagger UI : `http://localhost:8000/docs`  
Schéma OpenAPI JSON : `http://localhost:8000/openapi.json`

Pour traiter une image, rejouer les 18 scénarios ou produire le tableau S4, suivre le
[protocole du pilote](../../documents/evaluation_s4.md). Pour la première exécution,
utiliser une base SQLite dédiée à la démonstration.

## Variables d'environnement principales

| Variable | Défaut | Rôle |
|---|---|---|
| `LIFEWISE_DB_PATH` | `api/data/lifewise.db` | Chemin de la base SQLite |
| `LIFEWISE_NOTIFICATION_CHANNEL` | `ntfy` | Canal actif (`ntfy`, `webhook`, `console`, `disabled`) |
| `LIFEWISE_NTFY_SERVER` | `https://ntfy.sh` | Serveur ntfy |
| `LIFEWISE_NTFY_TOPIC` | `lifewise-alertes-demo` | Topic auquel le téléphone s'abonne |
| `LIFEWISE_WEBHOOK_URL` | `""` | URL cible si canal `webhook` |
| `LIFEWISE_PUBLIC_URL` | `""` | URL publique du backend (active les boutons d'action dans ntfy) |
| `LIFEWISE_SLM_MODEL` | `""` | Modèle Ollama optionnel (ex: `phi4-mini:3.8b-q4_K_M`) |
| `LIFEWISE_OLLAMA_HOST` | `http://localhost:11434` | Hôte Ollama local |
| `LIFEWISE_REMINDER_DELAY_SECONDS` | `300` | Délai de rappel (`5 min`) |

## Test rapide sur téléphone (tâche 4.6)

1. Installer l'application **ntfy** (Android / iOS) sur le téléphone.
2. S'abonner au topic choisi (ex. `lifewise-aymane-test`).
3. Lancer :

```bash
python api/send_test_notification.py --topic lifewise-aymane-test
```

## Exécution des tests automatisés

```bash
cd 04-decision-backend/code
python -m pytest api/tests/test_api_s3.py -v
```

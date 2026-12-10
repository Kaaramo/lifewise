# LIFEWISE — Documentation de l'API Commune (Sprint S3 — Tâche 4.5)

**Base URL (local)** : `http://localhost:8000/api/v1`  
**Swagger UI interactif** : `http://localhost:8000/docs`

L'API conserve le format de la [proposition S2](contrat_api_proposition.md) et accepte les messages de la
[proposition Data/Vision 0.1.0](https://github.com/Kaaramo/lifewise/blob/99d7af3e2bf602ed0e9848b5f12b928079108877/docs/contrat-interface.md).

## Endpoints

| Méthode | Route | Rôle |
|---|---|---|
| `GET` | `/api/v1/health` | Vérifie l'état du backend, SQLite et du canal mobile |
| `POST` | `/api/v1/decisions` | Exécute les règles S2 (+ SLM optionnel), persiste en SQLite et notifie le mobile si alerte |
| `GET` | `/api/v1/alerts` | Liste les alertes (`pending`, `reminded`, `ignored`) |
| `GET` | `/api/v1/alerts/{alert_id}` | Détail d'une alerte |
| `POST` | `/api/v1/alerts/{alert_id}/responses` | Enregistre `remind_in_5_minutes` (`remind_5min`) ou `ignore` |
| `POST` | `/api/v1/responses` | Accepte un message mobile `user.response` 0.1.0 |
| `GET` | `/api/v1/history` | Retourne l'historique complet depuis SQLite |
| `POST` | `/api/v1/history/{event_id}/corrections` | Enregistre une correction d'observation |
| `DELETE` | `/api/v1/history` | Réinitialise l'historique (démonstration) |
| `GET` | `/api/v1/settings` | Lit les réglages courants |
| `PATCH` / `PUT` | `/api/v1/settings` | Met à jour les réglages (arrêt collecte, plages horaires, ntfy/webhook) |
| `POST` | `/api/v1/notifications/test` | Envoie une notification de test vers le téléphone |
| `POST` | `/api/v1/reminders/dispatch` | Déclenche les rappels arrivés à échéance |

## Exemples d'appels

### Messages Data, Vision et Mobile

Envoyer les messages Data et Vision dans une même requête `POST /api/v1/decisions`. Placer le message
`context.updated` dans `context`, le message `vision.objects` dans `vision` et leur `event_id` commun au
niveau supérieur. Si Data a rejeté l'image, utiliser `"vision": null`. La réponse renvoie un message
`decision.created` dans le champ du même nom, avec les références d'origine, une justification, le statut et
le texte à afficher. Deux envois identiques des mêmes messages retrouvent la décision enregistrée. Un même
identifiant réutilisé pour d'autres données entraîne une réponse `409`.

Le mobile peut envoyer `user.response` à `POST /api/v1/responses` avec `schema_version: "0.1.0"`,
`type: "user.response"`, `source: "mobile"`, un `id` stable, le `timestamp` horodaté, les `event_id` et
`decision_id` de l'alerte et l'action `remind_5min` ou `ignore`. Les boutons ntfy utilisent déjà la route
`/api/v1/alerts/{alert_id}/responses`.

### 1. Exécuter une décision (`POST /api/v1/decisions`)

```bash
curl -X POST http://localhost:8000/api/v1/decisions \
  -H "Content-Type: application/json" \
  -d '{
    "event_id": "evt-004",
    "source": "phone",
    "context": {
      "collection_enabled": true,
      "departure_detected": true,
      "image_usable": true,
      "expected_items": ["keys", "wallet"],
      "calendar_event_soon": true
    },
    "vision": {
      "status": "success",
      "evaluated_labels": ["keys", "wallet"],
      "objects": [{"label": "keys", "confidence": 0.92}]
    }
  }'
```

Réponse (`201 Created`) :

```json
{
  "event_id": "evt-004",
  "decision_id": "dec_9f2a1c3b4d5e",
  "alert_id": "alt_1a2b3c4d5e6f",
  "decision": "verification_recommended",
  "status": "evaluated",
  "alert": true,
  "item": "wallet",
  "missing_objects": ["wallet"],
  "message": "Pensez à vérifier votre portefeuille avant de partir.",
  "justification": "Un départ a été détecté et le portefeuille n'a pas été reconnu dans l'image analysée.",
  "reason_code": "NOT_RECOGNIZED",
  "mode": "rule_only",
  "slm_model": null,
  "slm_called": false,
  "slm_accepted": false,
  "notification": {
    "id": "ntf_7a8b9c0d1e2f",
    "alert_id": "alt_1a2b3c4d5e6f",
    "event_id": "evt-004",
    "channel": "ntfy",
    "target": "https://ntfy.sh/lifewise-alertes-demo",
    "kind": "initial",
    "status": "sent",
    "http_status": 200,
    "error": null,
    "sent_at": "2026-12-09T21:30:00Z"
  },
  "created_at": "2026-12-09T21:30:00Z"
}
```

### 2. Répondre à une alerte (`POST /api/v1/alerts/{alert_id}/responses`)

```bash
curl -X POST http://localhost:8000/api/v1/alerts/alt_1a2b3c4d5e6f/responses \
  -H "Content-Type: application/json" \
  -d '{"action": "remind_in_5_minutes"}'
```

Actions acceptées :
- `"remind_in_5_minutes"` (ou `"remind_5min"` pour compatibilité contrat `0.1.0`) : programme un rappel automatique dans 5 minutes (`remind_at`).
- `"ignore"` : clôt l'alerte sans rappel.

### 3. Consulter l'historique (`GET /api/v1/history`)

```bash
curl "http://localhost:8000/api/v1/history?only_alerts=true&limit=20"
```

### 4. Arrêter la collecte ou changer le topic mobile (`PATCH /api/v1/settings`)

```bash
curl -X PATCH http://localhost:8000/api/v1/settings \
  -H "Content-Type: application/json" \
  -d '{
    "collection_enabled": false,
    "notification_channel": "ntfy",
    "ntfy_topic": "lifewise-aymane-test"
  }'
```

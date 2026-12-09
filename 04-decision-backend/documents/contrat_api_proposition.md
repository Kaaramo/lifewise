# LIFEWISE — Projet de contrat API — Équipe 4 (S2)

**Statut : proposition non encore validée avec Web, Mobile et Data.**
**Implémentation complète et connexion à SQLite : prévues S3.**

Base : `/api/v1`.

| Méthode | Route | Objectif |
|---|---|---|
| `POST` | `/decisions` | Exécuter le pipeline décisionnel sur un événement |
| `GET` | `/alerts` | Lister les alertes |
| `POST` | `/alerts/{id}/responses` | Reporter ou ignorer une alerte |
| `GET` | `/history` | Consulter l'historique |
| `GET` | `/settings` | Lire les réglages |
| `PATCH` | `/settings` | Modifier les réglages |

## POST /api/v1/decisions — exemple d'entrée *simulée*

```json
{
  "event_id": "evt-004",
  "context": {"collection_enabled": true, "departure_detected": true, "image_usable": true, "expected_items": ["keys", "wallet"]},
  "vision": {"status": "success", "evaluated_labels": ["keys", "wallet"], "objects": [{"label": "keys", "confidence": 0.92}]}
}
```

## Exemple de réponse

```json
{
  "event_id": "evt-004",
  "decision": "verification_recommended",
  "item": "wallet",
  "message": "Pensez à vérifier votre portefeuille avant de partir.",
  "reason_code": "NOT_RECOGNIZED"
}
```

Autres valeurs de `decision`: `no_alert`, `insufficient_evidence`.

## POST /api/v1/alerts/{id}/responses

```json
{"action": "remind_in_5_minutes"}
```

ou `{"action": "ignore"}`.

## Cas d'erreur à prévoir

- `400` : JSON invalide ou données incohérentes.
- `404` : alerte introuvable.
- `422` : schéma invalide.
- `503` : service requis temporairement indisponible.

## Points à valider avec les équipes

- Champs finaux et noms des statuts du contrat JSON commun.
- Gestion d'un événement avec plusieurs images et images tardives.
- Authentification et gestion du consentement.
- Sémantique des réponses/notifications, déduplication, idempotence et dates.
- Format et politique de conservation SQLite, conçus avec Data.

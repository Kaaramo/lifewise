# LIFEWISE — Persistance SQLite (Sprint S3 — Tâche 4.7)

Le schéma SQLite complet est défini dans [`04-decision-backend/code/api/schema.sql`](../code/api/schema.sql) et géré par [`04-decision-backend/code/api/database.py`](../code/api/database.py).

## Tables principales

- `events` : identifiant et provenance de chaque événement reçu.
- `contexts` : contexte décisionnel (`collection_enabled`, `departure_detected`, `image_usable`, `expected_items_json`, `calendar_event_soon`, payload brut JSON).
- `vision_results` & `observations` : statut Vision, labels évalués, scores de confiance, et corrections éventuelles (`corrected`, `corrected_label`, `corrected_at`).
- `decisions` : décision produite (`no_alert`, `verification_recommended`, `insufficient_evidence`), `reason_code`, message, justification, mode (`rule_only` ou `hybrid`) et télémétrie SLM.
- `alerts` : alertes actives ou traitées (`pending`, `reminded`, `ignored`), échéance `remind_at` et drapeau `reminder_sent`.
- `responses` : réponses utilisateur (`remind_in_5_minutes` / `remind_5min` ou `ignore`), horodatées et idempotentes si `response_id` est fourni.
- `notifications` : journal de tous les envois vers le téléphone (`initial`, `reminder`, `test`), statut HTTP et erreur éventuelle.
- `settings` : réglages persistés (collecte active, consentement, fréquence, plages horaires, canal de notification, topic `ntfy`, URL webhook).

## Historique partagé avec Data

La vue `alert_history` fournit les colonnes de la vue proposée par Data, à raison d'une ligne par combinaison
de détection et de réponse pour chaque alerte. Elle traduit l'action de rappel en `remind_5min`. Les identifiants
du contexte et de Vision sont conservés lorsque les messages 0.1.0 sont utilisés. La colonne `image_path` reste
vide car le pilote travaille avec une image prétraitée temporaire.

Les applications lisent la base du backend via l'API d'historique. Les tables sources du prototype Data et du
backend ont des structures distinctes. La compatibilité SQL porte sur la vue de lecture `alert_history`.

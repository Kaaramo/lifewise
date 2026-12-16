# LIFEWISE — Choix et mise en place des notifications mobiles (Sprint S3 — Tâche 4.6)

## Choix technique retenu avec l'application mobile

Pour livrer une notification réelle sur téléphone dès S3 sans bloquer sur la création de comptes cloud propriétaires ou de certificats Firebase/Apple, le mode retenu est **ntfy (HTTP Push)** avec support complémentaire d'un **Webhook HTTP générique**.

| Option | Avantages | Limites | Statut S3 |
|---|---|---|---|
| **ntfy (HTTP POST)** | Gratuit, open-source, application Android/iOS prête à l'emploi, boutons d'action HTTP intégrés | Nécessite un topic unique (et `LIFEWISE_PUBLIC_URL` si on veut des boutons cliquables directs) | **Retenu (par défaut)** |
| **Webhook HTTP** | Permet à une app mobile / passerelle custom de recevoir le JSON brut | Demande un endpoint HTTP côté récepteur | **Supporté en option** |
| **FCM / Expo Push** | Standard production sur stores | Clés/comptes Firebase/Expo et tokens device obligatoires | Évolution future |

## Fonctionnement de bout en bout

1. `POST /api/v1/decisions` détecte une alerte autorisée (`decision == "verification_recommended"`).
2. Le service [`notifications.py`](../code/api/notifications.py) envoie une requête `POST` JSON vers le serveur `ntfy` configuré (`https://ntfy.sh` par défaut) sur le `ntfy_topic` de l'utilisateur.
3. Si `LIFEWISE_PUBLIC_URL` est défini (ex. IP locale accessible ou tunnel HTTPS), deux boutons interactifs sont attachés à la notification mobile :
   - **Rappeler dans 5 min** → `POST {public_url}/api/v1/alerts/{alert_id}/responses` (`{"action": "remind_in_5_minutes"}`)
   - **Ignorer** → `POST {public_url}/api/v1/alerts/{alert_id}/responses` (`{"action": "ignore"}`)
4. Si l'utilisateur choisit **Rappeler dans 5 min**, l'API calcule `remind_at = now + 5 min` en SQLite ; le worker en arrière-plan renvoie automatiquement une notification de rappel (`kind = "reminder"`) à l'échéance.
5. Chaque tentative d'envoi (initiale, rappel ou test) est enregistrée dans la table SQLite `notifications`.

## Procédure de validation sur téléphone

1. Installer l'application **ntfy** sur Android ou iOS.
2. S'abonner à un topic privé difficile à deviner (ex. `lifewise-s3-<votre-nom>`).
3. Configurer ce topic via `PATCH /api/v1/settings` ou `--topic` :
   ```bash
   cd 04-decision-backend/code
   python api/send_test_notification.py --topic lifewise-s3-<votre-nom>
   ```
4. Vérifier que le message de test s'affiche sur le téléphone.

## Vérifier les actions du scénario pilote

Démarrer le backend de démonstration avec `LIFEWISE_PUBLIC_URL` pointant vers une adresse accessible
par le téléphone, par exemple l'adresse locale de l'ordinateur sur le même Wi-Fi. Configurer le même
topic dans l'API et l'application ntfy. Générer deux alertes distinctes avec le
[pilote image](evaluation_s4.md). Une notification de test seule ne contient pas d'actions.

- Sur la première alerte, sélectionner **Ignorer**, puis vérifier la réponse `ignore` dans `GET /api/v1/history`.
- Sur la deuxième, sélectionner **Rappeler dans 5 min**. Vérifier la réponse `remind_5min` dans l'historique et
  la réception du rappel à échéance. Laisser le backend en marche pendant l'essai.
- Pour une mesure S4, relever l'heure de réception et l'`event_id` de la capture correspondante.

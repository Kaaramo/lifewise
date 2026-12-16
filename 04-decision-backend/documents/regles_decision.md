# LIFEWISE — Règles de décision proposées (S2)

**Statut : prototype simulé, à valider avec Data et Vision.**

Objectif : émettre des invitations prudentes à vérifier les objets habituels lorsque les indices sont suffisants. L'absence de détection ne prouve jamais un oubli.

1. `collection_enabled=false` → `no_alert`, `COLLECTION_DISABLED`.
2. `departure_detected=false` → `no_alert`, `NO_DEPARTURE`.
3. Départ indéterminé → `insufficient_evidence`, `DEPARTURE_UNKNOWN`.
4. Aucun objet habituel → `no_alert`, `NO_EXPECTED_ITEMS`.
5. Vision en échec → `insufficient_evidence`, `VISION_FAILURE`.
6. Image inutilisable → `insufficient_evidence`, `IMAGE_UNUSABLE`.
7. Objet habituel non inclus dans `evaluated_labels` → `insufficient_evidence`, `UNASSESSED_ITEM`.
8. Pour les objets habituels examinés dans l'ordre défini par Data : score présent < 0,70 → `insufficient_evidence` ; objet évalué mais non reconnu → `verification_recommended` avec invitation prudente.
9. Tous les objets habituels reconnus avec scores suffisants → `no_alert`, `ALL_SEEN`.

> Le seuil `0,70` est **illustratif**, pas un seuil scientifiquement calibré; il faudra utiliser l'évaluation de Vision pour l'ajuster.

## États de décision

- `no_alert`: aucune notification à émettre.
- `verification_recommended`: invitation à vérifier, sans certitude d'oubli.
- `insufficient_evidence`: ne pas envoyer de notification; conserver le diagnostic.

Le SLM peut proposer une décision et expliquer son motif, mais un validateur déterministe conserve la décision conforme à la politique.

# Slides à insérer dans la partie 4 — Décision et Backend

## Slide 1 — Architecture (S2)
**Titre :** Décision et Backend — architecture logicielle
- Entrées : contexte Data + observations Vision (JSON).
- Fusion / vérification → Règles → SLM → Validateur → Notification simulée.
- Principe : aucune confirmation d'oubli à partir d'une simple non-détection.
- Capture possible : `07_pipeline.png`.

## Slide 2 — Comparaison des SLM
**Titre :** Évaluation de Phi, Qwen, Ministral
- Protocole équitable : scénarios identiques, sortie JSON, mêmes paramètres.
- Métriques : exactitude, fausses alertes, validité JSON, latence.
- **Insérer le tableau réel généré** après l'exécution `benchmark.py`.
- Conclure uniquement sur les résultats réellement observés.

## Slide 3 — Prototype S2 et perspectives S3
**Titre :** Chaîne simulée fonctionnelle
- Entrée JSON simulée → résultat JSON décisionnel.
- Tests unitaires + exécution sur ordinateur.
- S3 : API opérationnelle, SQLite, notification mobile et intégration réelle.

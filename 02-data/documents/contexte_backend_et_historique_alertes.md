# Contexte Backend et historique des alertes

## Objet contexte

[backend_context.py](../code/backend_context.py) construit le message `context.updated` conforme au [schéma JSON 0.1.0 proposé](schemas/contrat-interface.schema.json). Ce message rassemble les données dont le Backend dispose pour prendre une décision.

| Donnée | Règle |
|---|---|
| Capteurs | Dernière mesure disponible de chaque capteur dans les 30 secondes précédentes par défaut. Les valeurs inconnues sont omises et le champ `sensors_available` indique les capteurs disponibles. |
| Image | Identifiant de l'image sélectionnée par le prétraitement. Sans image exploitable, `image_usable` vaut `false`. Les motifs de rejet sont transmis par le prétraitement. |
| Agenda | Rendez-vous connus, triés et limités aux deux heures suivantes par défaut. Une liste vide indique qu'aucun rendez-vous n'est connu dans cette fenêtre. |

L'[entrée JSON](../donnees/exemples-contexte/backend_context_input.json) et le [contexte produit](../donnees/exemples-contexte/backend_context_example.json) reprennent l'événement fictif de la trace du contrat. Les deux fenêtres de temps sont configurables.

## Historique SQLite

[alert_history_schema.sql](../code/alert_history_schema.sql) relie l'événement à l'image sélectionnée, au contexte, aux détections, à la décision du Backend et aux réponses de l'utilisateur. La base conserve le chemin de l'image préparée.

- `record_trace` importe une trace complète dans une transaction. Une retransmission identique est acceptée sans doublon. Si une référence est invalide, l'import entier est annulé.
- `record_response` ajoute une réponse à une alerte déjà enregistrée. La réponse est initialement vide dans la vue `alert_history`.
- `correct_observation` conserve le label et la confiance d'origine. Une correction à `None` indique une fausse détection signalée.
- `settings` initialise la collecte et le consentement à `false`. Les plages horaires et l'intervalle minimal entre alertes restent à paramétrer.

La vue `alert_history` renvoie une ligne par couple détection et réponse. Toutes les décisions figurent dans la table `decisions`.

| Objet détecté | Confiance | Objet à vérifier | Réponse |
|---|---:|---|---|
| Clés | 0,81 | Portefeuille | Rappeler dans 5 min |
| Téléphone | 0,93 | Portefeuille | Rappeler dans 5 min |

## Reproduire l'exemple

Depuis la racine du dépôt, avec Python 3.10 ou supérieur et SQLite avec les fonctions JSON.

```bash
python -m pip install -r 02-data/code/requirements.txt
python 02-data/code/demo_context_and_alert_history.py context 02-data/donnees/exemples-contexte/backend_context_input.json
python 02-data/code/demo_context_and_alert_history.py init-db historique.sqlite
python 02-data/code/demo_context_and_alert_history.py demo --database historique.sqlite
python -m unittest discover -s 02-data/code/tests -v
```

La création et la relecture de l'historique sont couvertes par la démonstration. Le raccordement aux applications Backend, Web et Mobile reste à valider avec les équipes concernées.

# Décision et backend

## Architecture du scénario pilote

Capture → prétraitement Data → détection Vision → règles de décision → rédaction du rappel → API et SQLite.

- Une alerte exige un départ détecté et une image exploitable.
- Une détection manquante déclenche une invitation à vérifier. Le moteur consigne le motif de chaque décision.
- Le SLM peut rédiger l'invitation. Une formulation déterministe est disponible en cas d'échec.

## Comparaison des petits modèles de langage

| Modèle | Textes conformes en S2 | Temps médian de rédaction |
|---|---:|---:|
| Phi-4 Mini | 100 % | 665 ms |
| Qwen3 4B | 100 % | 798 ms |
| Ministral 3B | 50 % | 841 ms |

Quatre situations d'alerte, trois répétitions par modèle. La conformité est évaluée par des contrôles
heuristiques. Phi-4 Mini est le candidat utilisé en intégration.

## Notification et historique

- FastAPI reçoit le contexte et les observations, puis renvoie une décision justifiée.
- Le téléphone reçoit une invitation via ntfy et propose « Ignorer » ou « Rappeler dans 5 min ».
- SQLite garde l'historique de l'événement, de la décision et de la réponse.

## Validation du pilote

- Rejeu local du backend sur 18 scénarios synthétiques. 18 décisions attendues, zéro fausse alerte.
- Mesures de démonstration à relever sur les captures annotées. Décisions correctes, fausses alertes
  et durée entre la capture et la réception observée sur le téléphone.

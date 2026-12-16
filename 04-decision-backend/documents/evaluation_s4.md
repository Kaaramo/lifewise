# Exécution et mesures du scénario pilote

## Lancer le backend

Depuis la racine du dépôt, installer les dépendances et démarrer une base de démonstration. La collecte
doit être active sur cette base et la session doit avoir lieu pendant sa plage de fonctionnement.

~~~bash
cd 04-decision-backend/code
python3 -m pip install -r api/requirements.txt
export LIFEWISE_DB_PATH="$(mktemp -d)/lifewise.sqlite"
export LIFEWISE_NOTIFICATION_CHANNEL=disabled
export LIFEWISE_SLM_MODEL=phi4-mini:3.8b-q4_K_M
python3 -m uvicorn api.app:app --host 127.0.0.1 --port 8000
~~~

Depuis un deuxième terminal dans `04-decision-backend/code`, ouvrir la plage sur la base de démonstration et
exécuter les scénarios de référence.

~~~bash
curl -fsS -X PATCH http://127.0.0.1:8000/api/v1/settings \
  -H 'Content-Type: application/json' \
  -d '{"active_start":"00:00","active_end":"23:59"}'
python3 -m evaluate_s4 run --simulated --output /tmp/lifewise-s4-simulation
~~~

Ce lot vérifie les décisions du backend avec des entrées JSON. Pour activer la rédaction par Ollama,
ajouter `--use-slm` à la commande.

## Exécuter depuis une image

Le pilote appelle le [module de prétraitement de Data](https://github.com/Kaaramo/lifewise/blob/20b28b3efee1495d0f32769cfe49ce674417649d/02-data/code/pretraitement.py),
puis transmet l'image normalisée à Vision et soumet au backend les messages portant le même identifiant
d'événement. Avec `--data-preprocessor`, le module Data peut venir d'un autre checkout.
Le prétraitement utilise OpenCV et NumPy. Installer `opencv-python-headless` et `numpy` si nécessaire.
Pour YOLO-World, installer également `ultralytics` et fournir les poids locaux ainsi que le seuil retenu par Vision.

~~~bash
python3 -m pilot /chemin/capture.jpg --context /chemin/contexte.json --source webcam \
  --data-preprocessor /chemin/Data/02-data/code/pretraitement.py \
  --yolo-weights /chemin/yolov8s-worldv2.pt --yolo-confidence 0.70 --use-slm
~~~

Le contexte fournit les mesures de départ, l'agenda éventuel et les objets attendus si différents des réglages.
Le pilote renseigne le résultat de qualité et la référence de l'image. Les sources acceptées sont `phone`,
`webcam` et `raspberry`. Pour une autre implémentation Vision, utiliser `--vision-command 'python3 /chemin/vision.py'`.
La commande reçoit le chemin de l'image sélectionnée en dernier argument et écrit un objet JSON sur sa
sortie standard, par exemple `{"status":"success","objects_seen":[{"label":"keys","confidence":0.92}]}`.
Une capture rejetée ou un échec de Vision est journalisé sans alerte. Pour une répétition locale avec
`--vision-fixture detections.json`, garder le canal de notification désactivé.

## Mesurer sur les scénarios annotés

Préparer un tableau JSON avec un objet par essai. Renseigner la décision attendue à partir de la vérité terrain,
les mesures captées et l'heure réelle de capture avec son fuseau. Les chemins d'image sont relatifs au fichier
du tableau. Exemple de structure à adapter aux captures de la session.

~~~json
[
  {
    "id": "depart-01",
    "source": "phone",
    "image": "captures/depart-01.jpg",
    "captured_at": "2026-12-18T09:15:22.100Z",
    "context": {
      "measurements": [{"sensor": "door", "value": "open"}],
      "expected_items": ["keys", "wallet"]
    },
    "expected": {"decision": "verification_recommended", "item": "wallet"}
  }
]
~~~

Pour mesurer jusqu'au téléphone, activer le canal réel sur une base de démonstration et suivre la
[procédure de notification](notifications_mobile.md). Lancer chaque cas d'alerte dès sa capture et relever
son heure de réception à l'aide d'horloges synchronisées. La reprise de photos anciennes sert à évaluer
les décisions. Elle ne mesure pas la latence de la chaîne en direct.

~~~bash
python3 -m evaluate_s4 run --manifest scenarios.json --output /tmp/lifewise-s4 \
  --data-preprocessor /chemin/Data/02-data/code/pretraitement.py \
  --vision-command 'python3 /chemin/vision.py' --use-slm
~~~

Relever l'`event_id` attribué à l'essai dans `details.csv`. Écrire les réceptions observées dans un
objet JSON associant l'`event_id` à l'heure du téléphone. Omettre les alertes jamais reçues.

~~~bash
python3 -m evaluate_s4 report --results /tmp/lifewise-s4/details.json \
  --receipts receptions.json --output /tmp/lifewise-s4-final
~~~

Le tableau distingue le temps de prétraitement, le temps Vision et le temps de la requête API. La
latence de bout en bout va de la capture à la réception observée sur le téléphone. Le rapport donne le nombre
de latences disponibles, la médiane et le 95e percentile à partir de deux réceptions. Le taux de fausses
alertes a pour dénominateur les cas où aucune alerte n'est attendue. Une alerte sur le mauvais objet est
comptée séparément. Pour les décisions, le nombre correct exige aussi le bon objet lorsqu'une vérification
est attendue.

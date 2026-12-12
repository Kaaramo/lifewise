# Messages de l'équipe Vision sur le contrat d'interface

## Équipe Data

Nous reprenons votre contrat tel quel. Un seul changement, dans `vision.objects` : nous ajoutons un champ
`status` (`success` ou `error`) et un bloc `error`. Aujourd'hui, si notre modèle échoue, nous ne pouvons pas le
signaler, car le schéma refuse tout champ inconnu. Le Backend attend alors 5 secondes sans savoir si nous sommes
lents ou en panne. Avec `status`, l'échec est explicite et ne ressemble jamais à une liste vide.

Avant :

```json
"objectsMessage": {
  "allOf": [
    {"$ref": "#/$defs/base"},
    {
      "properties": {
        "type": {"const": "vision.objects"},
        "source": {"$ref": "#/$defs/imageSource"},
        "image_id": {"$ref": "#/$defs/identifier"},
        "objects_seen": {
          "type": "array",
          "items": {"$ref": "#/$defs/objectSeen"},
          "maxItems": 3,
          "uniqueItems": true
        }
      },
      "required": ["event_id", "image_id", "objects_seen"]
    }
  ],
  "unevaluatedProperties": false
}
```

Après :

```json
"visionError": {
  "type": "object",
  "properties": {
    "code": {"enum": ["image_unreadable", "inference_failed", "invalid_model_output"]},
    "message": {"$ref": "#/$defs/text"}
  },
  "required": ["code", "message"],
  "additionalProperties": false
},
"objectsMessage": {
  "allOf": [
    {"$ref": "#/$defs/base"},
    {
      "properties": {
        "type": {"const": "vision.objects"},
        "source": {"$ref": "#/$defs/imageSource"},
        "image_id": {"$ref": "#/$defs/identifier"},
        "status": {"enum": ["success", "error"]},
        "objects_seen": {
          "type": "array",
          "items": {"$ref": "#/$defs/objectSeen"},
          "maxItems": 3,
          "uniqueItems": true
        },
        "error": {"$ref": "#/$defs/visionError"}
      },
      "required": ["event_id", "image_id", "status"],
      "if": {"properties": {"status": {"const": "success"}}, "required": ["status"]},
      "then": {"required": ["objects_seen"], "not": {"required": ["error"]}},
      "else": {"required": ["error"], "not": {"required": ["objects_seen"]}}
    }
  ],
  "unevaluatedProperties": false
}
```


## Équipe Backend

- Dans `decision_engine.py`, la règle 4 teste `"téléphone"` : le contrat utilise `"phone"`, il faut le remplacer.
- Si `vision.objects` arrive avec `status: "error"`, répondre directement `insufficient_data`, sans alerte.

## Seuil de confiance (Data et Backend)

C'est l'équipe Vision qui applique le seuil de confiance : `objects_seen` ne contient que les objets qui
l'atteignent. Le seuil est fixé lors de notre évaluation, pour le modèle retenu, et documenté dans
`03-vision/documents/`. Le Backend n'a pas à refiltrer.

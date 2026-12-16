# Application mobile : journal des décisions

Écarts entre la SPEC, le plan et ce que l'implémentation a fait apparaître. Chaque écart a été constaté en machine,
corrigé à la racine, et s'écrit ici avec son motif.

## 06/12/2026, lot 1 (tâches 1 à 16)

### Socle

| Décision | Motif |
|---|---|
| Routes dans `src/app/` et non `app/` ; alias `@/` vers `src/` | Convention du modèle par défaut du SDK 58 |
| Onglets par `expo-router/js-tabs`, barre propre | L'export `Tabs` d'`expo-router` est déprécié dans le SDK 58 |
| Icônes d'onglets tracées d'après les maquettes, pleines à l'état actif | Lucide ne sait pas remplir l'horloge sans effacer ses aiguilles |
| Dépendances ajoutées : `expo-crypto`, `netinfo`, `expo-haptics`, `expo-calendar`, `expo-blur` | Exigées par la SPEC (uuid, file hors réseau, retour haptique, permission d'agenda, pastilles vitrées) |
| Permission d'agenda par `expo-calendar/legacy` | La nouvelle API du SDK 58 lève une erreur dans Expo Go |
| Suppression des images par `File(uri).delete()` d'`expo-file-system` | `deleteAsync` lève au runtime dans le SDK 58 |
| Zod 4 : `z.iso.datetime`, `z.strictObject` ; décision, réponse et image en objets stricts | Un champ inconnu fait ignorer le message, comme le veut le contrat |
| Petit symbole du logo à 32 px et moins | Règle du jeu du logo (`Marque/Logo/atelier/finaliser.py`) |

### Formes de données proposées aux autres équipes

| Décision | Motif |
|---|---|
| Listes renvoyées en tableau JSON, chaque élément validé seul | Une alerte malformée est ignorée sans faire tomber la liste |
| `GET /alerts?jours=7` mêle alertes passées et événements de collecte (`type: "collecte"`) | La maquette Alertes montre « La caméra a repris » dans la liste |
| Une alerte passée porte `detail`, `observations` et `rendez_vous` facultatifs | La frise du détail et la phrase de la liste en ont besoin ; rien n'est inventé si une donnée manque |
| `habitude` structurée `{ heure, jours }` | Le texte reste dans l'application (« 8 h 30, du lundi au vendredi ») |
| La réponse de `POST /images` peut porter `cadre_personne` normalisé | La maquette 13 place un cadre sur la personne ; un score seul ne permet pas de le placer |
| 401 → liaison oubliée, retour à la liaison avec le toast du §7 ; 503 → modèle indisponible | SPEC §7 et §5.12 |

### Comportements

| Décision | Motif |
|---|---|
| Une réponse donnée hors réseau marque l'alerte répondue sur le téléphone et part en file, même `id` | L'utilisateur a répondu ; le backend n'applique qu'une fois |
| Le premier passage de l'écoute part tout de suite, puis toutes les 2 s | L'accueil sait sans attendre si le boîtier répond |
| La décision est marquée notifiée avant l'appel système | Deux passages rapprochés ne doublent jamais la notification |
| Le corps de la notification lit le rendez-vous sur `/etat` | Les décisions n'en portent pas |
| Textes accordés à l'objet (« les clés … Elles n'apparaissent pas ») | La SPEC n'écrit que le singulier masculin |
| « La caméra hésite sur les clés. » quand un objet est à vérifier sans objet absent | Cas que le §5.4 ne couvre pas |
| Ligne d'une alerte passée : son `detail` s'il existe, sinon la phrase d'issue | La maquette fait foi et n'écrit pas l'issue deux fois |
| Après une réponse depuis le détail, retour à la liste ; « sans réponse » garde ses boutons | Le §5.7 ne le dit que du rappel |
| Une seule carte d'alerte en attente (la plus récente) | Un seul bouton orange par écran |
| Pas de point d'état à droite des événements de l'historique | La maquette n'en montre pas ; le titre dit l'état en mots |
| Plage surveillée réglée par pas de 15 minutes et sept cases de jours | Aucun sélecteur d'heure natif installé |
| « 18:00 » choisi après 18 h vise le lendemain ; fin de pause annoncée par une notification silencieuse | §5.11 |
| Éteindre « Caméra et capteurs » demande la confirmation d'« Arrêter la collecte » | Le §5.10 renvoie au §5.11 |
| Scores, durées et heures de synthèse avec espaces insécables ; « rendez‑vous » et « Wi‑Fi » à trait d'union insécable | Typographie française ; aucune coupure en fin de ligne |
| Détection de mouvement (éteinte par défaut) approchée par l'écart de poids de deux vignettes de 32 px | Décoder les pixels demanderait une bibliothèque native |
| Données de démo ancrées sur les jours de la semaine (jeudi reste jeudi) | Une démo un dimanche décalait les jours et contredisait la synthèse |

### Fuseau horaire

La SPEC et le plan supposent le Maroc à UTC+1. La base tz 2026e de Node 24 (constaté le 06/12/2026) place le Maroc à
UTC+0 depuis le 20/09/2026. L'application affiche dans le fuseau du téléphone : elle reste juste quoi que décide la
base du téléphone. Les tests tournent dans un fuseau UTC+1 constant (`Etc/GMT-1`, `jest.fuseau.js`), indépendant des
changements d'heure légale.

## 06/12/2026, retouche après le premier essai sur téléphone

| Décision | Motif |
|---|---|
| Entrée animée du logo à chaque lancement de l'application : les trois arcs arrivent en points, se tracent depuis leur milieu, le symbole monte et le mot se dévoile dessous (composition empilée), 2,2 s puis 0,5 s de sortie | Demande de Karamo après l'essai (« un écran blanc », « une animation du logo à chaque fois qu'on vient sur l'app ») ; geste repris de la fin de la vidéo validée le 21/11 |
| Arcs aux couleurs de la marque du début à la fin, sans le passage vert et rouge de la vidéo | Au lancement, du rouge se lirait comme une alerte ; la couleur reste réservée aux états |
| Tracés repris des SVG du logo (`symbole`, `empile-couleur-sur-noir`), aucune retouche de géométrie | Un dessin choisi ne se retouche pas |
| Sortie en deux temps : le logo s'efface sur le noir, puis le noir s'ouvre sur l'écran | Un fondu unique superposait le logo de l'entrée à celui de Bienvenue |
| Écran natif réduit à un fond `#0A0A0B` sans image, retiré au premier dessin de l'entrée | L'entrée part du noir : aucun saut entre l'écran natif et l'animation |
| Rejouée à chaque lancement à froid, pas au retour depuis l'arrière-plan | Un retour dans l'application en cours ne la relance pas ; la rejouer à chaque bascule retarderait chaque réponse |
| Ouverte depuis une notification : l'entrée s'efface tout de suite | La personne est sur le départ ; l'alerte passe avant la marque |
| Sans mouvement (réglage d'accessibilité) : logo posé d'emblée, simple fondu | Aucun déplacement pour qui l'a demandé |
| Expo Go affiche d'abord son propre écran (l'icône sur fond blanc) | Limite d'Expo Go depuis le SDK 52 ; l'écran natif noir ne se voit que dans une build de l'application |


## 10/12/2026 : branchement sur l'API commune du backend

| Décision | Motif |
|---|---|
| L'application parle par défaut à l'API commune de la sous-équipe 4 (`src/lib/api/backend.ts`) ; le client du serveur imaginé par la SPEC reste disponible avec `extra.api` = « spec » | Le backend réel existe depuis le 09/12 avec d'autres routes et d'autres formes ; l'adaptateur les traduit vers les formes de l'application, validées par Zod |
| Alertes lues sur `/alerts?status=pending`, réponses envoyées sur `/responses` au format `user.response` 0.1.0, historique reconstruit jour par jour depuis `/history`, corrections sur `/history/{event_id}/corrections`, réglages sur `/settings` | Routes documentées dans `04-decision-backend/documents/api_commune_s3.md` |
| « Je l'ai » (`confirm`) part comme `ignore` | Le backend ne connaît que `remind_5min` et `ignore` ; à proposer à la sous-équipe 4 |
| Le backend n'a qu'un interrupteur de collecte (`collection_active` est un alias de `collection_enabled`) : le téléphone retient l'arrêt, la fin de pause, les jours de la plage, la conservation et le détail des consentements ; le backend reçoit « ouverte » ou « fermée » | Écart constaté en faisant tourner le vrai backend : une pause revenait comme un arrêt |
| Une correction ne porte que sur un objet que la vision a vu ; les autres sont écartées, l'erreur ne remonte que si aucune ne passe | Le backend répond 404 sur un objet sans observation ; à proposer à la sous-équipe 4 |
| La liaison vérifie seulement que le backend répond ; question, envoi d'image et laboratoire vision répondent « indisponible » | Le backend n'a pas encore de liaison par code ni ces routes |
| Un test d'intégration (`__tests__/api-backend-reel.test.ts`) fait tout le parcours contre un vrai backend, ignoré sans `LIFEWISE_BACKEND_URL` | Preuve de bout en bout, sans dépendre d'un serveur pour la suite courante |

## 10/12/2026 : version web en ligne

| Décision | Motif |
|---|---|
| La version web de l'application est publiée sur Vercel en mode démonstration (`EXPO_PUBLIC_MODE_DEMO=1` à la construction), projet `lifewise-application-mobile`, racine `06-application-mobile/code`, branche `karamo-sylla` | Demande de Karamo du 10/12 ; une page publique ne peut pas joindre le backend, qui tourne sur un ordinateur du réseau local |
| `vercel.json` renvoie toutes les routes vers `index.html` | Export web en page unique (`web.output` = « single ») : une route ouverte directement doit charger l'application |
| `confirm` (« Je l'ai ») ajouté au contrat (`user.response`), au backend (statut d'alerte `confirmed`, migration des bases existantes) et au schéma d'historique de Data ; l'adaptateur l'envoie tel quel au lieu de « ignorer » | Écart du §10.4 de la SPEC, constaté pendant la répétition du 16/12 : « Je l'ai » apparaissait comme « ignoré » dans l'historique ; décidé par Karamo comme responsable du projet |
| Un objet ne compte comme vu que si la vision l'a vu ; cité par l'alerte sans être vu, il est « non repéré » (« à vérifier » reste réservé à un objet vu mais signalé) | Répétition du 16/12 : l'accueil affichait « 2/3 objets vus » alors que seul le téléphone avait été vu |
| Textes du consentement et du détail d'alerte alignés sur le relais vers le GPU : « Seule l'image du départ part pour être analysée, et elle n'est pas conservée », « Image du départ analysée » | L'ancien texte disait que les images ne sortaient pas du boîtier, ce qui n'est plus vrai depuis le choix de la Vision du 12/12 |

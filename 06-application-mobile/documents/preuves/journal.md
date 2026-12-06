# Application mobile : journal de vérification

Vérification d'un bloc du lot 1 (tâche 16 du plan), le 06/12/2026, sur `karamo-sylla`.

## Résultats

| Étape | Commande | Résultat |
|---|---|---|
| Types | `npx tsc --noEmit` | code 0, aucune sortie |
| Linter | `npx expo lint` | code 0, aucune erreur, aucun avertissement |
| Tests | `npx jest --ci` | 18 suites, 144 tests, tous au vert, aucun avertissement |
| Rendu web | `npx expo start --web` en mode démo, captures 390 × 844 | 12 écrans rendus, aucune erreur de page (`web/`) |
| Téléphone | Expo Go, réseau local | À faire par Karamo (étape 5 ci-dessous) |

Défauts trouvés par la vérification et corrigés à la racine : types globaux de Jest absents (TypeScript 6), quatre
effets avec mise à jour d'état synchrone, configuration Jest de Reanimated 4 et de Lucide, fuseau d'essai, bouton
compact tronqué (« Dans 5 … »), ligne retour à 20 px au lieu de 40 px sur quatre écrans, props d'accessibilité passées à
un `svg` sur le web, heure de synthèse coupée en fin de ligne, jours de démo décalés un dimanche, adresse du boîtier
absente des réglages en démo, point vert de la caméra sans permission.

## Rendu comparé aux maquettes

Captures dans `web/`, même format que `Application mobile/Écrans/` (1170 × 2532).

| Écran | Écart restant |
|---|---|
| 01 Bienvenue | aucun |
| 02 Consentement | aucun |
| 03 Relier le boîtier | ligne Bluetooth masquée (drapeau V1, voulu) ; adresse de démo 192.168.1.10 |
| 04 Accueil | symbole en version petite taille à 28 px (règle du logo) |
| 05 Notification | non rendue : notification système, à voir sur le téléphone |
| 06 Alertes | aucun |
| 07 Détail | aucun |
| 08 Historique | les jours suivent la date réelle (capture un dimanche) |
| 09 Demander | aucun |
| 10 Réglages | aucun |
| 11 Pause | aucun |
| 12 Laboratoire vision | état « permission caméra » : pas de caméra dans le navigateur d'essai |
| 13 Caméra du boîtier | état « permission caméra », même raison |

## Ce que le web ne prouve pas

La caméra (laboratoire, rôle caméra), les notifications et leurs trois actions, le retour haptique, le flou des
pastilles vitrées (iOS) et l'appel au vrai serveur ne se prouvent pas dans un navigateur. Tout cela relève de l'essai
sur téléphone.

## Étape 5, essai sur téléphone

À remplir par Karamo, point par point.

| Parcours | Résultat |
|---|---|
| Bienvenue, consentement (permission d'agenda), liaison par code | |
| Permission de notification à la fin de la liaison | |
| Alerte reçue au premier plan, notification à trois actions | |
| « Rappeler dans 5 min », « Je l'ai », « Ignorer » depuis la notification | |
| Réponse hors réseau, renvoyée au retour du Wi‑Fi | |
| Pause, reprise, arrêt de la collecte | |
| Laboratoire : YOLO-World en direct, Moondream2 en photo, serveur de vision réel | |
| Deux téléphones : simulation de départ sur B, alerte sur A en moins de 5 s | |

# Tableau de bord : journal de vérification

Vérification d'un bloc du lot 1 (tâche 11 du plan), le 07/12/2026, sur `karamo-sylla`, avec `next dev` et un
Chromium sans fenêtre (script `code/outils/capturer.mjs`). Poste : 2,8 Go de mémoire libre, 12 Go de disque.

## Résultats

| Contrôle | Résultat |
|---|---|
| Types (`tsc --noEmit`) | Code 0, aucune sortie |
| Huit onglets à 1440 × 900 | Chacun tient en 900 px de haut, aucun débordement, aucun texte sous 12 px |
| Huit onglets à 390 × 844 | Aucun débordement horizontal, aucun texte sous 12 px |
| Erreurs de page et de console | Aucune, sur ordinateur comme sur téléphone |
| Couleurs rendues | Toutes dans la charte ; seul `#757575` apparaît, celui de l'indicateur de développement de Next.js, absent du site exporté |
| Ancre à froid `/equipes/#equipe-3` | Le panneau « Vision (VLM) » s'ouvre ; Échap le ferme |
| `?volet=xyz`, `decision`, `data` | Vision, Décision, Data |
| Membre sans photo | Initiales (« AY ») |
| Vidéo absente | L'affiche reste, le message « Vidéo non copiée sur ce poste : lancer npm run medias. » s'affiche |
| Visionneuse | S'ouvre sur l'écran choisi, la flèche passe au suivant, Échap ferme |
| Feuille de menu (téléphone) | S'ouvre, Échap la ferme |
| Liens internes et PDF | Tous en 200 |
| Liens GitHub et Drive | 200 |
| Lien Canva | Redirige vers la connexion à Canva : le guide n'est pas partagé en lecture par lien |

Défauts trouvés par la vérification et corrigés : options `cacheComponents` et `partialPrefetching` incompatibles
avec l'export statique ; `AGENTS.md` recréé par `next dev` (`agentRules` et `agentUpgrade` coupés) ; Projet à 938 px
(phrase d'ouverture raccourcie) ; Avancement à 1 201 px (livrables sur deux colonnes, difficultés et suite dans une
tuile à deux positions) ; visuel du scénario recadré (affiché en entier) ; colonne « Temps » du tableau de la Vision
hors de sa tuile ; pastilles des livrables coupées, volet des scénarios débordant, contrat et frise écrasés sur
téléphone ; guillemet fermant seul en début de ligne (espaces insécables).

Captures dans `captures/` : huit onglets en deux formats, et les états (`etat-*.png`).

## Ce qui n'est pas prouvé

- La construction de l'export statique (`next build`) n'a pas été lancée : elle attend la demande de Karamo.
- Le lien « Code de l'application mobile » répond, mais le code n'est pas encore poussé sur GitHub : la page montre
  le dossier vide tant que la branche `karamo-sylla` n'est pas poussée.
- Les photos des membres ne sont pas encore copiées (accord de Karamo pour les télécharger du Drive).
- Les états des tâches et les contributions sont ceux relevés le 07/12 ; Karamo les confirme avant la remise.

## 08/12/2026, retouches

Huit onglets recapturés à 1440 × 900, 1024 × 768 et 390 × 844 : aucun débordement, aucun texte sous 12 px, aucune erreur
de page ; chaque onglet tient en 900 px sur ordinateur. Page Équipes : douze photos chargées (dix membres, les deux
responsables). Avancement : 50 barres, aucun chevauchement mesuré, dans les trois formats.
Avancement (08/12, seconde passe) : tableau des tâches de 45 cartes (15 à faire, 8 en cours, 14 faites, 8 à confirmer),
filtre Vision à 7 cartes, calendrier à 50 barres ; tient en 900 px sur ordinateur, sans débordement à 1024 et 390 px.
Équipes : douze photos chargées, recadrées sur la tête entière.
Mise à jour du 10/12 (relevé des branches) : types sans erreur ; vue d'ensemble, avancement, équipes et résultats
contrôlés à 1440, 1024 et 390 px, sans débordement ni erreur de page ; tableau des tâches à 1 à faire, 9 en cours,
27 faites, 8 présentées en séance ; chaque page tient en 900 px sur ordinateur.

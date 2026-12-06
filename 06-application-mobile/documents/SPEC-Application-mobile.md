# SPEC : Application mobile LIFEWISE

**Projet :** LIFEWISE, module Computer Vision BDAI3 (Pr. Otman Aghzout)
**Version :** 1.0
**Priorité :** Critique (porte l'alerte jusqu'à l'utilisateur et la démonstration finale)
**Responsable spec :** Karamo Sylla, sous-équipe 6
**Responsable implémentation :** Karamo Sylla
**Date :** 6 décembre 2026
**Document compagnon :** `USER-STORIES-Application-mobile.md`

---

## 1. Objectif

Construire l'application mobile de LIFEWISE : elle reçoit la décision du backend au moment du départ, l'affiche sous
forme d'invitation à vérifier (« Pensez à vérifier votre portefeuille »), recueille la réponse de l'utilisateur
(rappeler dans 5 minutes, je l'ai, ignorer) et la renvoie au backend, montre l'historique et une synthèse de la
semaine, et laisse l'utilisateur contrôler la collecte (consentement, pause, arrêt, conservation, effacement).

La même application sert aussi la démonstration. Un **laboratoire vision** filme une table avec la caméra du téléphone
et affiche ce que nos modèles détectent. Un **second téléphone** peut jouer la caméra du boîtier : posé face à la porte,
il envoie l'image à la chaîne, et le premier téléphone reçoit l'alerte. Le scénario pilote se joue ainsi de bout en
bout, même si le Raspberry Pi n'est pas prêt.

Sources tenant lieu de PRD : le sujet du professeur (`Projets Aghzout/LIFEWISE.docx`), la fiche de mission 6
(`docs/equipes/06 Application mobile et coordination.md`) et le cadrage validé par Karamo le 06/12/2026
(`Application mobile/Cadrage de l'application mobile.md` dans l'espace de coordination).

---

## 2. User Stories (résumé)

| # | En tant que... | Je veux... | Afin de... |
|---|----------------|-----------|-----------|
| US-M01 | Nouvel utilisateur | choisir le rôle de ce téléphone | qu'il reçoive les rappels ou qu'il joue la caméra du boîtier |
| US-M02 | Nouvel utilisateur | activer chaque capteur un par un | savoir ce qui est observé et l'avoir accepté |
| US-M03 | Nouvel utilisateur | choisir combien de temps les images sont gardées | limiter ce qui est conservé chez moi |
| US-M04 | Nouvel utilisateur | relier le téléphone au boîtier par un code | que les rappels arrivent sur ce téléphone |
| US-M05 | Nouvel utilisateur | saisir l'adresse du boîtier à la main | me relier même si la recherche automatique échoue |
| US-M06 | Utilisateur | voir avant de partir quels objets la caméra a vus | vérifier d'un coup d'œil |
| US-M07 | Utilisateur | savoir en permanence si la caméra regarde | ne jamais être observé sans le savoir |
| US-M08 | Utilisateur | recevoir l'alerte sur le téléphone au moment du départ | vérifier avant de fermer la porte |
| US-M09 | Utilisateur | demander un rappel dans 5 minutes | être relancé si je n'ai pas le temps tout de suite |
| US-M10 | Utilisateur | répondre « Je l'ai » | fermer l'alerte et aider le système à apprendre |
| US-M11 | Utilisateur | ignorer une alerte | la fermer sans rappel |
| US-M12 | Utilisateur | comprendre pourquoi l'alerte est partie | lui faire confiance ou la contester |
| US-M13 | Utilisateur | corriger ce que la caméra a vu | améliorer la pertinence des prochains rappels |
| US-M14 | Utilisateur | retrouver toutes mes alertes et leur issue | savoir ce que j'ai répondu |
| US-M15 | Utilisateur | voir mes sept derniers départs | repérer mes habitudes |
| US-M16 | Utilisateur | poser une question sur mes départs | recevoir une synthèse claire, avec sa part d'incertitude |
| US-M17 | Utilisateur | mettre la caméra en pause pour une durée choisie | être tranquille quand je reçois du monde |
| US-M18 | Utilisateur | arrêter la collecte | couper complètement l'observation |
| US-M19 | Utilisateur | régler les objets, la plage surveillée et la fréquence | que les rappels collent à ma vie |
| US-M20 | Utilisateur | effacer mon historique | supprimer mes données quand je le veux |
| US-M21 | Utilisateur | être prévenu si le boîtier ne répond plus | ne pas croire que la caméra regarde alors qu'elle ne le fait pas |
| US-M22 | Démonstrateur | filmer une table et voir les objets détectés en direct | montrer que nos modèles reconnaissent les objets |
| US-M23 | Démonstrateur | changer de modèle de vision | comparer YOLO-World, Moondream2 et LLaVA devant le jury |
| US-M24 | Démonstrateur | faire jouer la caméra du boîtier à un second téléphone | jouer le scénario pilote sans le Raspberry Pi |
| US-M25 | Démonstrateur | simuler un départ | déclencher toute la chaîne à la demande |

Le cahier de User Stories détaillé est dans le document compagnon `USER-STORIES-Application-mobile.md`.

---

## 3. Écrans concernés

| # | Écran | Route (Expo Router) | Rôle | Maquette |
|---|-------|---------------------|------|----------|
| 1 | Bienvenue et rôle du téléphone | `/bienvenue` | Tous | `01-bienvenue.png` |
| 2 | Consentement | `/consentement` | Utilisateur | `02-consentement.png` |
| 3 | Relier le boîtier | `/relier` | Utilisateur | `03-relier-le-boitier.png` |
| 4 | Accueil | `/(onglets)/accueil` | Utilisateur | `04-accueil.png` |
| 5 | Notification, écran verrouillé | notification système | Utilisateur | `05-notification-ecran-verrouille.png` |
| 6 | Alertes | `/(onglets)/alertes` | Utilisateur | `06-alertes.png` |
| 7 | Détail d'une alerte | `/alertes/[id]` | Utilisateur | `07-detail-alerte.png` |
| 8 | Historique | `/(onglets)/historique` | Utilisateur | `08-historique.png` |
| 9 | Demander à LIFEWISE | `/historique/demander` | Utilisateur | `09-demander-a-lifewise.png` |
| 10 | Réglages | `/(onglets)/reglages` | Utilisateur | `10-reglages.png` |
| 11 | Collecte en pause | `/reglages/pause` | Utilisateur | `11-collecte-en-pause.png` |
| 12 | Laboratoire vision | `/(onglets)/vision` | Utilisateur | `12-laboratoire-vision.png` |
| 13 | Caméra du boîtier | `/camera-boitier` | Caméra | `13-camera-du-boitier.png` |

**Maquettes, source de vérité visuelle :** canevas Claude Design « LIFEWISE · Application mobile »
(https://claude.ai/artifact/8y7veFjo6Bun2tSmVj3Eex). Les exports PNG 1170 × 2532 sont dans l'espace de coordination
(`Application mobile/Écrans/`) ; leurs sources `.dc.html` dans `Application mobile/atelier/maquettes/project/`. Une
valeur absente de cette SPEC se lit dans la maquette.

**Système de design :** « LIFEWISE » dans Claude Design (https://claude.ai/artifact/V5VYSzgH9y5iuiMNePe4Go), tiré de la
charte `Marque/Charte/LIFEWISE_Charte_graphique.pdf`.

**Persona principal :** Omar, 26 ans, ingénieur à Tétouan, part chaque matin vers 8 h 30. **Persona secondaire :**
Salma, membre de l'équipe, qui conduit la démonstration devant le jury. Personnes inventées.

---

## 4. Livrables techniques

| # | Livrable | Fichier(s) | Description |
|---|----------|-----------|-------------|
| 4.1 | Projet Expo | `06-application-mobile/code/` (`app.json`, `package.json`, `tsconfig.json`) | Application Expo en TypeScript strict, Expo Router |
| 4.2 | Thème | `src/theme/couleurs.ts`, `typo.ts`, `espaces.ts` | Jetons de la charte (§5.0), polices chargées au démarrage |
| 4.3 | Routage | `app/_layout.tsx`, `app/index.tsx` | Aiguillage selon l'état local : premier lancement, rôle, liaison |
| 4.4 | Parcours d'entrée | `app/bienvenue.tsx`, `app/consentement.tsx`, `app/relier.tsx` | Écrans 1 à 3 |
| 4.5 | Onglets | `app/(onglets)/_layout.tsx` et un fichier par onglet | Accueil, Alertes, Vision, Historique, Réglages |
| 4.6 | Écrans empilés | `app/alertes/[id].tsx`, `app/historique/demander.tsx`, `app/reglages/pause.tsx` | Écrans 7, 9, 11 |
| 4.7 | Rôle caméra | `app/camera-boitier.tsx` | Écran 13, sans onglets |
| 4.8 | Client API | `src/lib/api/client.ts`, `src/lib/api/routes.ts` | Appels HTTP au serveur local, délais, erreurs |
| 4.9 | Contrat | `src/lib/contrat/schemas.ts` | Schémas Zod des messages consommés et émis (§9) |
| 4.10 | Écoute des alertes | `src/lib/alertes/ecoute.ts` | Interrogation régulière, déduplication, notification locale |
| 4.11 | Notifications | `src/lib/notifications/index.ts` | Catégorie à trois actions, réponse depuis la notification |
| 4.12 | Stockage local | `src/lib/stockage.ts` | Rôle, consentements, adresse du serveur, jeton de liaison |
| 4.13 | Capture | `src/lib/capture.ts` | Prise d'image, compression, envoi (laboratoire et rôle caméra) |
| 4.14 | Composants | `src/components/` | Composants réutilisables (§6) |
| 4.15 | Données de démonstration | `src/lib/demo/donnees.ts` | Jeu de données du scénario pilote, utilisé quand le serveur est en mode démo |

---

## 5. Comportements attendus

### 5.0 Socle visuel commun

**Couleurs (charte, hex exacts) :**

| Jeton | Hex | Usage |
|-------|-----|-------|
| `fond` | `#0A0A0B` | Fond de tous les écrans |
| `surface` | `#17181A` | Cartes, champ de question, pastilles neutres, notifications |
| `filet` | `#2A2C30` | Séparateurs, contour du bouton secondaire, arc éteint de l'anneau |
| `texte` | `#F4F4F2` | Texte principal |
| `texteSecondaire` | `#8B8F96` | Texte secondaire, surtitres (6,1:1 sur fond) |
| `inactif` | `#5E6269` | Contour pointillé « Ajouter », repère du graphique ; jamais pour un texte |
| `marque` | `#FF7A1A` | Le seul bouton principal de l'écran, le symbole du logo |
| `surMarque` | `#0A0A0B` | Texte sur l'orange (7,6:1) |
| `vu` | `#2BD67B` | État Vu, pastille « caméra active » |
| `aVerifier` | `#FFC233` | État À vérifier, certitude moyenne |
| `nonRepere` | `#FF3B4E` | État Non repéré |
| voiles d'état | `#2BD67B24`, `#FFC23329`, `#FF3B4E2B` | Fond des pastilles d'état |

**Typographie :** Figtree (300, 400, 600, 700), Barlow (500, 600) pour les chiffres, Barlow Condensed (700) pour les
surtitres. Chargées avec `@expo-google-fonts/*` avant de masquer l'écran de démarrage.

| Style | Police | Taille | Réglage |
|-------|--------|--------|---------|
| Grand chiffre (anneau) | Barlow 600 | 64 px | chiffres tabulaires, interlettrage -1 px |
| Heure mise en avant | Barlow 500 | 28 px (88 px sur l'écran verrouillé) | chiffres tabulaires |
| Titre d'écran | Figtree 300 | 32 px | interligne 1,05, interlettrage -1,3 px |
| Titre d'alerte | Figtree 700 | 17 px | interligne 1,3 |
| Nom d'objet, titre de ligne | Figtree 600 | 15 à 17 px | |
| Texte | Figtree 400 | 15 px | interligne 1,45 |
| Texte secondaire | Figtree 400 | 13 px | minimum absolu à l'écran |
| Surtitre, état | Barlow Condensed 700 | 12 px | capitales, interlettrage 1,7 px |
| Libellé d'onglet | Figtree 600 | 12 px | |

**Mise en page :** marges latérales 20 px, haut de contenu à 28 px sous la zone sûre. Lignes de liste de 50 à 52 px,
séparées par un filet `#2A2C30` de 1 px. Cartes : fond `#17181A`, rayon 16 px, marge intérieure 16 px. Jamais une
carte dans une carte.

**Boutons (pilules, rayon 999 px) :**

| Genre | Hauteur | Fond | Bord | Texte |
|-------|---------|------|------|-------|
| Principal | 52 px | `#FF7A1A` | aucun | Figtree 600 15 px `#0A0A0B` |
| Secondaire | 52 px | transparent | 1 px `#2A2C30` | Figtree 600 15 px `#F4F4F2` |
| Texte | 52 px | transparent | aucun | Figtree 600 15 px `#F4F4F2` |

États communs : appui (opacité 0,85, échelle 0,98, 100 ms), désactivé (opacité 0,4, pas de retour haptique),
chargement (indicateur 18 px de la couleur du texte à la place du libellé, bouton désactivé). Cible tactile minimale
44 × 44 px. Un seul bouton principal par écran.

**Pastille d'état :** hauteur 28 px, marge 0 12 px, fond voile de l'état, point 8 px de la couleur de l'état, mot en
surtitre `#F4F4F2` : « Vu », « À vérifier », « Non repéré ». Le mot est toujours écrit : la couleur seule ne porte
jamais l'information.

**Barre d'onglets :** hauteur 84 px dont 24 px de zone sûre basse, filet haut `#2A2C30`, fond `#0A0A0B`. Cinq onglets
égaux : Accueil, Alertes, Vision, Historique, Réglages. Icône 24 px au trait de 1,75 px, libellé 12 px. Onglet actif :
icône pleine `#F4F4F2` ; inactif : icône au trait `#8B8F96`. Icônes : `lucide-react-native` (House, Bell, ScanEye,
Clock, SlidersHorizontal), au trait 1,75 px.

**Anneau de vérification :** trois arcs de 100° séparés de 20°, rayon 100 sur une boîte de 240, trait 14 px à
extrémités rondes, posés sur un cercle de piste `#121315` de 30 px. Un arc par objet suivi, allumé s'il est vu. Les
arcs allumés prennent la couleur de l'objet **le moins sûr** (Non repéré > À vérifier > Vu) ; les arcs éteints sont
`#2A2C30`. Au centre : « {vus}/{suivis} » en grand chiffre et « OBJETS VUS » en surtitre.

**Voix :** une alerte invite à vérifier, elle n'affirme jamais un oubli. Mots interdits dans l'interface : « oublié »,
« perdu », « surveillance ». Heures au format `10:00` dans les données, `8 h 30` dans les phrases de synthèse.

### 5.1 Bienvenue et rôle du téléphone (`/bienvenue`)

**Affiché :** au premier lancement, et quand l'utilisateur change de rôle depuis l'écran caméra.

**Contenu (de haut en bas) :**

- Symbole LIFEWISE 152 px centré, dans deux cercles concentriques de 1 px `#17181A` (diamètres 236 et 292 px).
- Titre : « Au bon moment, sans qu'on le demande. » (titre d'écran, sur deux lignes, coupure après la virgule).
- Texte : « LIFEWISE regarde ce que vous emportez au moment de passer la porte, et vous prévient s'il manque quelque
  chose. »
- Surtitre « CE TÉLÉPHONE SERA », puis deux cartes de choix (radio) de 72 px environ :
  - « Mon téléphone », sous-titre « Il reçoit les rappels et garde votre historique. » (choisie par défaut)
  - « La caméra du boîtier », sous-titre « Posé face à la porte, il joue le rôle du boîtier. »
- Bouton principal « Continuer », fixé à 32 px du bas.

**Comportements :**

| Événement | Comportement |
|-----------|-------------|
| Appui sur une carte | Elle devient sélectionnée : bord 1,5 px `#F4F4F2`, rond plein ; l'autre revient au bord `#17181A` |
| « Continuer », rôle « Mon téléphone » | `role = "utilisateur"` enregistré, navigation vers `/consentement` |
| « Continuer », rôle « Caméra du boîtier » | `role = "camera"` enregistré, navigation vers `/relier?role=camera` (même écran de liaison, sans l'étape de consentement) |
| Retour système | Ferme l'application (premier écran de la pile) |

### 5.2 Consentement (`/consentement`)

**Contenu :**

- Bouton retour, puis piste d'étapes sur sa propre ligne, pleine largeur : « ÉTAPE 1 SUR 2 » et deux segments de 4 px
  (actif `#F4F4F2`, à venir `#2A2C30`).
- Titre « Ce que LIFEWISE peut observer » (deux lignes), texte « Rien ne démarre sans votre accord. Vous pourrez tout
  couper ou tout effacer depuis les réglages. »
- Quatre lignes à interrupteur, 72 px :

| Ligne | Sous-titre | Clé | Défaut |
|-------|-----------|-----|--------|
| Caméra de l'entrée | « Les images sont analysées sur le boîtier et n'en sortent pas. » | `camera` | activé |
| Porte et mouvement | « Pour savoir que vous partez. » | `capteurs` | activé |
| Agenda du téléphone | « Pour rappeler l'objet utile à un rendez-vous. » | `agenda` | activé |
| Habitudes de la semaine | « Pour les synthèses. Désactivé tant que vous ne l'activez pas. » | `habitudes` | désactivé |

- Surtitre « CONSERVER LES IMAGES » et sélecteur segmenté à trois choix : « Jamais » (défaut), « 24 heures », « 7 jours ».
- Bouton principal « J'accepte et je continue ».

**Interrupteur :** 52 × 32 px. Activé : rail `#F4F4F2`, bouton `#0A0A0B` à droite. Désactivé : rail `#2A2C30`, bouton
`#8B8F96` à gauche. Transition 180 ms.

**Comportements :**

| Événement | Comportement |
|-----------|-------------|
| Bascule d'un interrupteur | État local mis à jour, retour haptique léger |
| Caméra désactivée puis « J'accepte » | Accepté ; l'accueil affichera « La caméra est coupée » au lieu de l'anneau (§5.4) |
| Choix « Agenda » activé | Demande de permission système au calendrier au moment du « J'accepte » ; refus → `agenda = false`, sans blocage |
| « J'accepte et je continue » | Consentements et conservation enregistrés localement, horodatés, envoyés au serveur après la liaison (§10) ; navigation `/relier` |

### 5.3 Relier le boîtier (`/relier`)

**Contenu :**

- Retour, piste « ÉTAPE 2 SUR 2 » (deux segments allumés).
- Titre « Relions le téléphone à votre boîtier », texte « Le téléphone et le boîtier se parlent par le Wi‑Fi de la
  maison. » (trait d'union insécable dans « Wi‑Fi »).
- Carte du boîtier trouvé : vignette 48 px (icône caméra), « Boîtier de l'entrée », « Adresse 192.168.1.24 », pastille
  « PRÊT » (état Vu). Sous le surtitre « CODE AFFICHÉ SUR LE BOÎTIER », six cases de 52 px de haut, fond `#0A0A0B`,
  rayon 12 px, chiffres Barlow 600 24 px.
- Surtitre « LE BOÎTIER N'APPARAÎT PAS ? », ligne « Saisir l'adresse à la main ».
- Bouton principal « Relier ce boîtier », lien texte « Pas de boîtier ? Un autre téléphone peut le remplacer » (13 px,
  `#8B8F96`) qui ramène à `/bienvenue`.

**Champs :**

| Champ | Type | Obligatoire | Validation | Clavier |
|-------|------|-------------|------------|---------|
| Code d'appairage | 6 chiffres | Oui | exactement 6 chiffres | numérique, remplissage automatique case par case, collage accepté |
| Adresse manuelle | texte | Si pas de découverte | `http://` + IPv4 ou nom d'hôte + port facultatif | URL |

**États :**

| État | Affichage |
|------|-----------|
| Recherche (0 à 5 s) | Carte en squelette (fond `#17181A`, pulsation d'opacité 0,5 ↔ 1, 1,2 s), texte « Recherche du boîtier sur le réseau… » |
| Boîtier trouvé | Carte comme la maquette ; focus automatique sur la première case du code |
| Aucun boîtier après 5 s | Carte remplacée par « Aucun boîtier trouvé sur ce réseau. », la ligne « Saisir l'adresse à la main » ouvre le champ adresse |
| Code incomplet | Bouton principal désactivé |
| Liaison en cours | Bouton en chargement |
| Code refusé (401) | Cases bordées `#FF3B4E`, texte sous les cases « Ce code ne correspond pas. Vérifiez l'écran du boîtier. », cases vidées, focus sur la première |
| Serveur injoignable | Texte « Le boîtier ne répond pas. Vérifiez qu'il est allumé et sur le même Wi‑Fi. » et bouton texte « Réessayer » |
| Liaison réussie, rôle utilisateur | Jeton enregistré, consentements envoyés, navigation `/(onglets)/accueil` sans retour possible vers l'entrée |
| Liaison réussie, rôle caméra | Navigation `/camera-boitier` |

**Découverte :** l'application interroge `GET {hote}/api/v1/sante` sur l'adresse mémorisée, puis sur l'adresse de
démonstration de `app.json` (`extra.serveurParDefaut`). Pas de balayage du réseau en V1.

**Bluetooth :** la ligne « Chercher en Bluetooth » des maquettes est masquée en V1 (drapeau `BLUETOOTH_LIAISON = false`).
Voir §18.

### 5.4 Accueil (`/(onglets)/accueil`)

**Contenu :**

- Ligne haute de 40 px : symbole LIFEWISE 28 px à gauche ; à droite, pastille de collecte (hauteur 36 px, fond
  `#17181A`) qui mène à `/reglages/pause`.
- Surtitre de contexte, titre d'écran, anneau 232 px, phrase d'état centrée, liste des objets suivis, carte agenda.
- Barre d'onglets.

**Pastille de collecte (indicateur de fonctionnement demandé par le sujet, §2.C) :**

| État du serveur | Point | Texte |
|-----------------|-------|-------|
| Caméra active | `#2BD67B`, pulsation (§12) | « La caméra regarde l'entrée » |
| En pause | `#FFC233`, fixe | « En pause jusqu'à 18:00 » |
| Collecte arrêtée | `#8B8F96`, fixe | « Collecte arrêtée » |
| Boîtier injoignable | `#FF3B4E`, fixe | « Boîtier injoignable » |

**Contenu selon la situation :**

| Situation | Surtitre | Titre | Anneau | Phrase d'état |
|-----------|---------|-------|--------|---------------|
| Départ détecté, objets à vérifier | « DÉPART DÉTECTÉ À 08:31 » | « Avant de partir » | arcs selon §5.0 | « Le portefeuille n'apparaît pas dans le champ. » (un objet) ; « 2 objets n'apparaissent pas dans le champ. » (plusieurs) |
| Départ détecté, tous vus | « DÉPART DÉTECTÉ À 08:31 » | « Prêt à partir » | trois arcs `#2BD67B` | « Tous les objets sont vus. » |
| Aucun départ aujourd'hui | « AUJOURD'HUI » | « Rien à signaler » | trois arcs `#2A2C30`, centre « 0/3 » | « La caméra n'a vu aucun départ depuis ce matin. » |
| Données insuffisantes (`status: insufficient_data`) | « DÉPART DÉTECTÉ À 08:31 » | « Image inexploitable » | trois arcs `#2A2C30` | texte de `justification` du backend |
| Caméra coupée par consentement | « COLLECTE » | « La caméra est coupée » | aucun anneau | « Activez-la dans les réglages pour recevoir les rappels. » |

**Liste des objets :** une ligne de 50 px par objet suivi, nom à gauche (Figtree 600 17 px), pastille d'état à droite.
Un objet Non repéré ou À vérifier porte un chevron et ouvre le détail de l'alerte du jour.

**Carte agenda :** affichée si un rendez-vous du jour est connu : surtitre « DANS VOTRE AGENDA », titre du rendez-vous
(Figtree 600 16 px), heure à droite en Barlow 500 28 px. Masquée sinon.

**Données :** `GET /api/v1/etat` (proposé, §10) donne l'état de collecte, la dernière décision du jour, les objets
suivis et le prochain rendez-vous. Rafraîchi à l'ouverture, au retour au premier plan, et toutes les 2 s tant que
l'écran est visible (§10.3).

**Chargement :** squelettes à l'emplacement de l'anneau (cercle `#17181A`) et des trois lignes, pulsation 1,2 s. Jamais
d'écran vide.

### 5.5 Notification sur l'écran verrouillé

Notification système locale, présentée par `expo-notifications`, catégorie `alerte_depart`.

| Élément | Valeur |
|---------|--------|
| Titre | champ `message` de la décision, sans le point final ni « avant de partir » s'il est présent (« Pensez à vérifier votre portefeuille ») |
| Corps | « Rendez-vous à {heure}. » si un rendez-vous est lié, puis « Il n'apparaît pas dans le champ de la caméra. » (un objet) ou « Ils n'apparaissent pas dans le champ de la caméra. » (plusieurs) |
| Actions | « Rappeler dans 5 min » (`remind_5min`), « Je l'ai » (`confirm`), « Ignorer » (`ignore`) |
| Appui sur le corps | Ouvre `/alertes/[id]` |
| Son | son par défaut du système, pas de vibration répétée |
| Canal Android | « Alertes de départ », importance haute |

La maquette 5 montre la présentation visée dans notre charte ; sur un vrai téléphone, l'aspect est celui du système,
seuls les textes et les actions sont garantis.

**Réponse depuis la notification :** l'action envoie `POST /api/v1/alertes/{decision_id}/reponses` (§10) sans ouvrir
l'application quand le système le permet. Échec réseau → la réponse est mise en file locale et renvoyée au prochain
retour du réseau, avec le même `id` de message (le backend ne l'applique qu'une fois, contrat §2).

### 5.6 Alertes (`/(onglets)/alertes`)

**Contenu :**

- Surtitre « UNE ALERTE EN ATTENTE » (« {n} ALERTES EN ATTENTE » au pluriel, « AUCUNE ALERTE EN ATTENTE » si zéro),
  titre « Alertes ».
- Carte de l'alerte en attente : pastille d'état et heure, titre d'alerte, corps (§5.5), trois boutons compacts de
  40 px en grille de trois : « Dans 5 min » (principal), « Je l'ai » (secondaire), « Ignorer » (texte). Appui sur la
  carte hors boutons → détail.
- Surtitre « CETTE SEMAINE », liste des alertes passées : point d'état 8 px, jour en surtitre et heure, titre, phrase
  d'issue, et à droite l'issue courte (13 px `#8B8F96`).

**Issues affichées :**

| Réponse | Issue courte | Phrase |
|---------|-------------|--------|
| `confirm` | « Vous l'aviez » | « Vous avez répondu : je l'ai. » |
| `ignore` | « Ignorée » | « Vous avez choisi d'ignorer. » |
| `remind_5min` | « Rappel envoyé » | « Rappel envoyé à {heure + 5 min}. » |
| aucune après 30 min | « Sans réponse » | « Pas de réponse à cette alerte. » |
| événement de collecte | (vide) | « La caméra a repris », « Après une pause commencée à 9:00. » |

**État vide :** anneau 96 px aux arcs `#2A2C30`, « Aucune alerte cette semaine. », 15 px `#8B8F96`.

### 5.7 Détail d'une alerte (`/alertes/[id]`)

**Contenu :**

- Retour à gauche, « Aujourd'hui, 08:31 » à droite (Barlow 15 px `#8B8F96`).
- Pastille d'état de l'objet le moins sûr, titre d'écran « Pensez à vérifier votre portefeuille » (deux lignes).
- Texte : « La caméra ne l'a pas vu au moment du départ. Il est peut-être déjà dans votre sac. »
- Surtitre « POURQUOI CE RAPPEL » puis une frise : heure suspendue à gauche (Barlow 500 17 px), point 10 px et fil 1 px
  `#2A2C30`, puis titre et détail. Étapes construites depuis la décision :

| Étape | Source | Titre | Détail |
|-------|--------|-------|--------|
| Départ | contexte de l'événement | « Départ détecté » | « La porte d'entrée s'est ouverte. » |
| Image | `vision.objects` | « Image analysée sur le boîtier » | une mini-pastille par objet suivi, à sa couleur d'état |
| Rendez-vous | agenda, si présent | « Rendez-vous à la banque » (titre réel) | « Le portefeuille vous y sera utile. » ; point creux |

- En bas, à 24 px : bouton principal « Rappeler dans 5 min », puis grille de deux « Je l'ai » (secondaire) et
  « Ignorer » (texte), puis lien souligné 13 px « Il était dans le champ ? Corriger l'observation ».

**Comportements :**

| Événement | Comportement |
|-----------|-------------|
| « Rappeler dans 5 min » | Réponse `remind_5min` ; bouton en chargement ; succès → retour à la liste, toast « Rappel prévu à 08:36. » |
| « Je l'ai » | Réponse `confirm` ; toast « C'est noté. » ; l'objet passe à « Vu » sur l'accueil |
| « Ignorer » | Réponse `ignore` ; toast « Alerte ignorée. » |
| Alerte déjà répondue | Les trois boutons sont remplacés par la phrase d'issue (§5.6) |
| « Corriger l'observation » | Feuille modale : « Qu'est-ce que la caméra aurait dû voir ? », une ligne par objet suivi avec choix « Il était là » / « Il n'était pas là », bouton principal « Envoyer la correction » ; envoi `POST /api/v1/observations/{id}/corrections` ; toast « Merci, la correction est enregistrée. » |
| Échec d'envoi | Toast « Pas de réseau. La réponse partira dès que possible. » et mise en file |

**Toast :** surface `#17181A`, rayon 12 px, texte 15 px, en haut sous la zone sûre, entrée 200 ms, disparition après 2,5 s.

### 5.8 Historique (`/(onglets)/historique`)

**Contenu :**

- Surtitre « SEPT DERNIERS JOURS », titre « Historique ».
- Champ d'entrée vers la question, 48 px, fond `#17181A`, icône étincelle 18 px, texte « Demander à LIFEWISE » : ouvre
  `/historique/demander`.
- Bande des sept jours : pour chaque jour, abréviation (« MAR »… ; le jour courant en `#F4F4F2`), anneau de 40 px
  (trois arcs de trait 5 px) à la couleur de l'issue du départ, heure de départ en Barlow 500 13 px ou « Aucun ».
- Phrase d'habitude : « Départ habituel : 8 h 30, du lundi au vendredi. » (fournie par le serveur ; masquée si moins
  de trois départs connus).
- Événements groupés par jour (surtitre « AUJOURD'HUI », « JEUDI 3 DÉCEMBRE »…), une ligne par événement : heure
  suspendue 50 px, titre et détail, point d'état à droite.

**Données :** `GET /api/v1/historique?jours=7`. Pagination par jour au défilement (« Charger les jours précédents »),
dans la limite de la conservation choisie.

**États :** squelettes de la bande et de trois lignes au chargement ; « Aucun départ enregistré pour l'instant. » si
vide ; si `habitudes = false`, la phrase d'habitude est remplacée par « Activez les habitudes dans les réglages pour
voir votre départ habituel. »

### 5.9 Demander à LIFEWISE (`/historique/demander`)

**Contenu :**

- En-tête : retour, titre centré « Demander à LIFEWISE » (Figtree 600 15 px).
- Bulle de question alignée à droite, largeur max 270 px, fond `#17181A`, rayons 20 20 6 20 px.
- Réponse en pleine largeur, sans bulle : symbole 20 px et « LIFEWISE » en 13 px `#8B8F96`, puis la phrase de synthèse
  en Figtree 300 22 px, interligne 1,25.
- Carte graphique facultative (si la réponse porte une série) : surtitre « HEURE DE DÉPART » et « repère 8:30 » à
  droite ; une ligne par jour : jour en surtitre, rail 1 px `#2A2C30`, repère vertical `#5E6269` à l'heure habituelle,
  point 12 px à la couleur de l'issue, heure à droite.
- Détail en texte 15 px `#F4F4F2`.
- Ligne de certitude : point 8 px (`#2BD67B` sûre, `#FFC233` moyenne, `#FF3B4E` faible) et phrase en 13 px
  `#8B8F96`, commençant par « Certitude sûre : », « Certitude moyenne : » ou « Certitude faible : ».
- En bas : suggestions en pilules à bord `#2A2C30` qui passent à la ligne, puis champ de 52 px avec bouton d'envoi rond
  de 40 px orange (flèche vers le haut `#0A0A0B`).

**Champs :**

| Champ | Type | Obligatoire | Validation | Placeholder |
|-------|------|-------------|------------|-------------|
| Question | texte, 16 px | Oui | 3 à 300 caractères | « Posez une question sur vos départs » |

**Comportements :**

| Événement | Comportement |
|-----------|-------------|
| Envoi | Bulle ajoutée, champ vidé, réponse en attente : trois points `#8B8F96` qui pulsent sous « LIFEWISE » |
| Réponse reçue | Phrase, graphique et certitude apparaissent (fondu 200 ms) |
| Appui sur une suggestion | Envoie la suggestion comme question |
| Délai dépassé (20 s) | « Je n'ai pas pu répondre à temps. Réessayez dans un instant. » et bouton texte « Réessayer » |
| `habitudes = false` | Champ désactivé ; à sa place : « Les synthèses demandent l'accès aux habitudes. » et bouton texte « Activer » vers les réglages |

**Données :** `POST /api/v1/questions` (proposé, §10), réponse validée par `reponseQuestionSchema` (§9).

### 5.10 Réglages (`/(onglets)/reglages`)

**Contenu :** titre « Réglages », puis quatre groupes sous surtitre.

| Groupe | Ligne | Valeur à droite | Action |
|--------|-------|-----------------|--------|
| COLLECTE | Caméra et capteurs | interrupteur | Désactiver → confirmation (§5.11, « Arrêter la collecte ») |
| COLLECTE | Boîtier de l'entrée, « Relié, 192.168.1.24 » | point `#2BD67B` (ou `#FF3B4E` si injoignable) | `/relier` pour changer de boîtier |
| COLLECTE | Mettre en pause | chevron | `/reglages/pause` |
| OBJETS À CHERCHER | puces Téléphone, Clés, Portefeuille + « Ajouter » | | Appui long sur une puce → « Ne plus chercher cet objet » ; « Ajouter » → liste des labels connus du modèle (V1 : `phone`, `keys`, `wallet`) |
| ALERTES | Plage surveillée | « 7:30 à 9:30, en semaine » | Feuille : heure de début, heure de fin, jours |
| ALERTES | Fréquence | « Une par départ, rappel à 5 min » | Feuille : « Une par départ » / « Seulement si un rendez-vous est prévu » |
| DONNÉES | Conserver les images | « Jamais » | Feuille : Jamais / 24 heures / 7 jours |
| DONNÉES | Effacer l'historique | chevron | Confirmation (ci-dessous) |

**Effacer l'historique :** boîte de dialogue « Effacer tout l'historique ? », texte « Les départs, les alertes et vos
réponses seront supprimés du boîtier. Cette action ne peut pas être annulée. », boutons « Annuler » et « Effacer »
(texte `#FF3B4E`). Succès → toast « Historique effacé. »

Chaque modification part en `PATCH /api/v1/reglages` ; l'interface se met à jour tout de suite et revient à l'ancienne
valeur avec le toast « Le réglage n'a pas pu être enregistré. » si la requête échoue.

### 5.11 Collecte en pause (`/reglages/pause`)

**Contenu :** retour ; anneau 200 px aux trois arcs `#2A2C30` avec, au centre, l'icône pause 36 px `#F4F4F2` et le
surtitre « EN PAUSE » ; titre centré « La caméra est en pause jusqu'à {heure} » ; texte « Le boîtier ne prend plus
d'image et n'envoie aucun rappel pendant ce temps. » ; surtitre « DURÉE DE LA PAUSE » et trois choix de 44 px :
« 1 heure », « 18:00 », « Demain » (choix actif : fond `#F4F4F2`, texte `#0A0A0B`) ; en bas « Reprendre maintenant »
(principal) et « Arrêter la collecte » (secondaire).

**Comportements :**

| Événement | Comportement |
|-----------|-------------|
| Ouverture depuis l'accueil, caméra active | Pause immédiate jusqu'à 18:00 (choix par défaut) ; `PATCH /reglages { pause_jusqua }` |
| Changement de durée | Titre mis à jour : « jusqu'à 9:31 », « jusqu'à 18:00 », « jusqu'à demain 7:30 » (début de la plage surveillée) |
| « Reprendre maintenant » | `pause_jusqua = null` ; retour à l'accueil ; pastille « La caméra regarde l'entrée » |
| « Arrêter la collecte » | Dialogue « Arrêter la collecte ? », « La caméra et les capteurs restent coupés jusqu'à ce que vous les réactiviez. », « Annuler » / « Arrêter » ; `collecte_active = false` |
| Fin de la pause | Le serveur reprend seul ; à l'ouverture suivante, l'accueil est revenu à l'état actif |

Une notification locale silencieuse « La caméra a repris. » est émise à la fin d'une pause si l'application tourne.

### 5.12 Laboratoire vision (`/(onglets)/vision`)

**Mise en page :** viseur plein cadre de 476 px de haut (flux `CameraView` de `expo-camera`, caméra arrière). Par-dessus :
en haut, deux pastilles vitrées (fond `rgba(10,10,11,0.72)`, flou 12) : à gauche point `#2BD67B` pulsant et mode
(« Direct » ou « Photo »), à droite « {temps} par image » ; en bas du viseur, sélecteur de modèle vitré à trois choix de
36 px : « YOLO-World », « Moondream2 », « LLaVA 7B ». Sous le viseur : surtitre « CE QUE LE MODÈLE VOIT » et
« Calcul sur l'ordinateur » à droite, trois lignes de 46 px (point d'état, nom, score), une note 13 px, puis la barre
d'onglets.

**Cadres de détection (YOLO-World seulement) :** bord 2 px `#2BD67B`, rayon 8 px, étiquette pleine `#2BD67B` de 22 px,
texte `#0A0A0B` 12 px gras : nom et score (« Téléphone 94 % »). L'étiquette se place au-dessus du cadre, ou en dessous
si elle chevaucherait une autre étiquette. Les coordonnées reçues sont normalisées (0 à 1) et converties dans le repère
du viseur en tenant compte du recadrage `cover`.

**Modes :**

| Modèle | Mode | Rythme | Résultat affiché | Note |
|--------|------|--------|------------------|------|
| YOLO-World | Direct | une image toutes les 700 ms, la suivante seulement après la réponse | cadres + scores | « Assez rapide pour le direct. Il rate encore souvent le portefeuille : un résultat à recouper. » |
| Moondream2 | Photo | à l'appui sur le déclencheur (rond blanc 64 px au bas du viseur, à la place du sélecteur pendant le calcul) | description entre guillemets, objets « décrit / non décrit », pas de cadre | la description renvoyée par le modèle |
| LLaVA 7B | Photo | idem | idem | « La description la plus riche, mais une minute et demie par image : réservé au mode photo. » |

**Valeurs affichées :** le temps est celui mesuré par le serveur (`duree_ms`), formaté « 0,5 s », « 9,2 s », « 92 s ».
Les scores sont arrondis à l'entier (« 94 % »). Un objet sous le seuil de confiance renvoyé par le serveur est affiché
« non repéré » en `#8B8F96`.

**États :**

| État | Affichage |
|------|-----------|
| Permission caméra non accordée | Viseur remplacé par fond `#17181A`, texte « LIFEWISE a besoin de la caméra pour tester les modèles. », bouton principal « Autoriser la caméra » |
| Calcul en cours (photo) | Indicateur circulaire autour du déclencheur, temps écoulé en direct dans la pastille droite |
| Serveur injoignable | Pastille gauche « Hors ligne » (point `#FF3B4E`), lignes vides, note « L'ordinateur de calcul ne répond pas. » |
| Modèle indisponible (503) | Note « Ce modèle n'est pas chargé sur l'ordinateur. » ; les autres choix restent actifs |

**Confidentialité :** les images du laboratoire ne sont pas enregistrées sur le téléphone ni dans l'historique ; le
serveur les traite en mémoire (§11).

### 5.13 Caméra du boîtier (`/camera-boitier`)

Écran unique du rôle caméra, sans barre d'onglets. L'écran reste allumé (`expo-keep-awake`).

**Contenu :** aperçu caméra de 600 px de haut (caméra arrière). Sur l'aperçu : cadre `#F4F4F2` 2 px avec étiquette
intérieure « Personne 97 % » quand une personne est détectée ; en bas de l'aperçu, deux pastilles vitrées « Caméra du
boîtier » (point pulsant) et « Porte ouverte » (icône porte). Panneau bas à partir de 572 px, fond `#0A0A0B`, rayons
hauts 24 px : surtitre `#F4F4F2` « DÉPART À 08:31 » et pastille « IMAGE ENVOYÉE » (état Vu), texte « Ce téléphone joue
le boîtier de l'entrée. Il est relié à l'ordinateur de la maison, qui analyse l'image et prévient votre téléphone. »,
puis grille 1,4 / 1 : « Simuler un départ » (principal) et « Arrêter » (secondaire).

**Comportements :**

| Événement | Comportement |
|-----------|-------------|
| Ouverture | Aperçu démarré ; état « En attente d'un départ » (surtitre « EN ATTENTE », pas de pastille) |
| « Simuler un départ » | Capture d'une image (JPEG, côté long 1280 px, qualité 0,8), envoi `POST /api/v1/images` avec un message `image.captured` (`source: "phone"`) et un `event_id` neuf ; surtitre « DÉPART À {heure} », pastille « IMAGE ENVOYÉE » au succès |
| Échec d'envoi | Pastille « ÉCHEC DE L'ENVOI » (état Non repéré) et bouton texte « Réessayer » |
| Détection automatique (si activée dans `app.json`, `extra.detectionMouvement`) | Comparaison de deux images basse définition toutes les 500 ms ; au-delà du seuil, même effet que « Simuler un départ », avec 30 s de délai minimal entre deux envois |
| « Arrêter » | Dialogue « Arrêter la caméra ? » ; confirmation → retour `/bienvenue` |
| Application en arrière-plan | Capture suspendue ; au retour, état « En attente d'un départ » |

Le cadre « Personne » et la pastille « Porte ouverte » ne s'affichent que si le serveur les renvoie (réponse de
`POST /api/v1/images`) ; sinon l'aperçu reste nu.

---

## 6. Composants réutilisables

| # | Composant | Fichier | Description |
|---|-----------|---------|-------------|
| 1 | `Ecran` | `src/components/ecran.tsx` | Fond, zones sûres, marges 20 px, barre d'état claire |
| 2 | `Surtitre` | `src/components/surtitre.tsx` | Barlow Condensed 12 px capitales, couleur paramétrable |
| 3 | `TitreEcran` | `src/components/titre-ecran.tsx` | Figtree 300 32 px |
| 4 | `Bouton` | `src/components/bouton.tsx` | Genres principal, secondaire, texte ; états appui, désactivé, chargement |
| 5 | `PastilleEtat` | `src/components/pastille-etat.tsx` | Vu, À vérifier, Non repéré, neutre ; mot toujours écrit |
| 6 | `Anneau` | `src/components/anneau.tsx` | Trois arcs `react-native-svg`, taille, couleurs, contenu central |
| 7 | `MiniAnneau` | `src/components/mini-anneau.tsx` | Anneau 40 px de la bande des sept jours |
| 8 | `Ligne` | `src/components/ligne.tsx` | Ligne de liste avec filet, contenu gauche et droit, appui facultatif |
| 9 | `Interrupteur` | `src/components/interrupteur.tsx` | 52 × 32 px, animé |
| 10 | `Segment` | `src/components/segment.tsx` | Sélecteur segmenté sur fond `#17181A` |
| 11 | `PisteEtapes` | `src/components/piste-etapes.tsx` | Surtitre « ÉTAPE n SUR m » et segments |
| 12 | `PastilleCollecte` | `src/components/pastille-collecte.tsx` | Indicateur de fonctionnement à quatre états |
| 13 | `Frise` | `src/components/frise.tsx` | Heures suspendues, points et fil |
| 14 | `CadreDetection` | `src/components/cadre-detection.tsx` | Cadre et étiquette sur le viseur |
| 15 | `PastilleVitree` | `src/components/pastille-vitree.tsx` | Pastille sur image, fond flouté |
| 16 | `Toast` | `src/components/toast.tsx` | Message bref en haut |
| 17 | `Squelette` | `src/components/squelette.tsx` | Bloc pulsé pour les chargements |
| 18 | `BarreOnglets` | `app/(onglets)/_layout.tsx` | Cinq onglets, icônes Lucide |

---

## 7. Aiguillage au démarrage

| Situation locale | Destination |
|------------------|------------|
| Aucun rôle enregistré | `/bienvenue` |
| Rôle utilisateur, consentement absent | `/consentement` |
| Rôle utilisateur, pas de jeton de liaison | `/relier` |
| Rôle utilisateur, jeton présent | `/(onglets)/accueil` |
| Rôle caméra, pas de jeton | `/relier?role=camera` |
| Rôle caméra, jeton présent | `/camera-boitier` |
| Appui sur une notification | `/alertes/[id]`, la pile reconstruite sous lui (onglets en dessous) |
| Jeton refusé par le serveur (401) | Jeton effacé, `/relier`, toast « Le boîtier ne reconnaît plus ce téléphone. Reliez-le à nouveau. » |

---

## 8. Notifications

| Propriété | Valeur |
|-----------|--------|
| Bibliothèque | `expo-notifications`, notifications **locales** |
| Catégorie | `alerte_depart`, enregistrée au démarrage avec `setNotificationCategoryAsync` |
| Actions | `remind_5min` « Rappeler dans 5 min » ; `confirm` « Je l'ai » ; `ignore` « Ignorer » ; toutes sans ouvrir l'application (`opensAppToForeground: false`) |
| Déclenchement | Par l'écoute des alertes (§10.3) quand une décision `alert: true` inconnue arrive |
| Déduplication | Une seule notification par `decision_id`, mémorisé localement |
| Rappel à 5 minutes | Envoyé par le backend comme une nouvelle décision ; l'application ne programme pas de rappel elle-même |
| Permission | Demandée à la fin de la liaison ; refus → l'accueil affiche « Les notifications sont coupées. » avec un lien « Les activer » vers les réglages du système |

Les notifications envoyées par un serveur (push) ne fonctionnent pas dans Expo Go sur Android depuis le SDK 53
(documentation Expo vérifiée le 06/12/2026). La V1 reçoit donc les alertes quand l'application est ouverte ou au
premier plan récent. Les vraies notifications push demandent une version de développement (§18).

---

## 9. Schémas Zod de validation

```typescript
// src/lib/contrat/schemas.ts
import { z } from 'zod';

export const labelSchema = z.enum(['phone', 'keys', 'wallet']);
export const actionSchema = z.enum(['remind_5min', 'confirm', 'ignore']); // `confirm` à ajouter au contrat (§10.4)

const base = {
  schema_version: z.literal('0.1.0'),
  id: z.string().min(1),
  timestamp: z.string().datetime({ message: "Date invalide : le format attendu est ISO 8601 en UTC" }),
};

export const decisionSchema = z.object({
  ...base,
  type: z.literal('decision.created'),
  source: z.literal('backend'),
  event_id: z.string().min(1),
  context_id: z.string().min(1),
  observation_ids: z.array(z.string().min(1)),
  status: z.enum(['evaluated', 'insufficient_data']),
  alert: z.boolean(),
  missing_objects: z.array(labelSchema),
  message: z.string().min(1, "Le message de l'alerte est vide"),
  justification: z.string().min(1),
}).refine((d) => (d.alert ? d.missing_objects.length > 0 : d.missing_objects.length === 0), {
  message: "Une alerte doit citer au moins un objet, une non-alerte aucun",
  path: ['missing_objects'],
}).refine((d) => d.status === 'evaluated' || !d.alert, {
  message: "Des données insuffisantes ne peuvent pas produire d'alerte",
  path: ['alert'],
});

export const reponseUtilisateurSchema = z.object({
  ...base,
  type: z.literal('user.response'),
  source: z.literal('mobile'),
  event_id: z.string().min(1),
  decision_id: z.string().min(1),
  action: actionSchema,
});

export const imageCaptureeSchema = z.object({
  ...base,
  type: z.literal('image.captured'),
  source: z.literal('phone'),
  event_id: z.string().min(1),
  image_id: z.string().min(1),
  image_path: z.string().min(1),
  captured_at: z.string().datetime(),
  content_type: z.enum(['image/jpeg', 'image/png']),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
});

export const codeLiaisonSchema = z.object({
  code: z.string().regex(/^\d{6}$/, "Le code compte exactement 6 chiffres"),
});

export const adresseServeurSchema = z.object({
  adresse: z.string().regex(/^https?:\/\/[\w.-]+(:\d{2,5})?$/, "Adresse invalide. Exemple : http://192.168.1.24:8000"),
});

export const questionSchema = z.object({
  question: z.string().trim().min(3, "Posez une question d'au moins 3 caractères").max(300, "300 caractères au plus"),
});

export const reponseQuestionSchema = z.object({
  synthese: z.string().min(1),
  detail: z.string().optional(),
  certitude: z.enum(['sure', 'moyenne', 'faible']),
  raison_certitude: z.string().min(1),
  serie: z.array(z.object({
    jour: z.string(),
    heure: z.string().regex(/^\d{1,2}:\d{2}$/),
    etat: z.enum(['vu', 'a_verifier', 'non_repere']),
  })).optional(),
  suggestions: z.array(z.string()).max(3).default([]),
});

export const analyseVisionSchema = z.object({
  modele: z.enum(['yolo-world', 'moondream2', 'llava-7b']),
  duree_ms: z.number().nonnegative(),
  objets: z.array(z.object({
    label: labelSchema,
    confidence: z.number().min(0).max(1).optional(),
    cadre: z.object({ x: z.number().min(0).max(1), y: z.number().min(0).max(1), l: z.number().min(0).max(1), h: z.number().min(0).max(1) }).optional(),
  })),
  description: z.string().optional(),
  seuil: z.number().min(0).max(1),
});

export type Decision = z.infer<typeof decisionSchema>;
export type ReponseUtilisateur = z.infer<typeof reponseUtilisateurSchema>;
export type AnalyseVision = z.infer<typeof analyseVisionSchema>;
export type ReponseQuestion = z.infer<typeof reponseQuestionSchema>;
```

Un message qui ne passe pas son schéma n'est jamais affiché : il est journalisé (`console.warn` en développement) et
l'écran garde son état précédent.

---

## 10. Échanges avec le serveur local

### 10.1 Routes utilisées

Base : `{serveur}/api/v1`, serveur sur le réseau local (ordinateur de la maison ou Raspberry Pi). En-tête
`Authorization: Bearer {jeton}` sur toutes les routes sauf `sante` et `liaison`.

| Méthode | Route | Statut | Usage |
|---------|-------|--------|-------|
| GET | `/sante` | à ajouter | Découverte et indicateur de joignabilité |
| POST | `/liaison` | à ajouter | `{ code, role }` → `{ jeton, nom_boitier }` |
| GET | `/etat` | à ajouter | Collecte, dernière décision du jour, objets suivis, prochain rendez-vous |
| GET | `/alerts` | proposée par le backend | Alertes, filtre `?statut=en_attente` |
| POST | `/alerts/{id}/responses` | proposée par le backend | Message `user.response` complet (§9) |
| GET | `/history` | proposée par le backend | Historique, `?jours=7` |
| GET / PATCH | `/settings` | proposée par le backend | Consentements, objets, plage, fréquence, conservation, pause, collecte |
| DELETE | `/history` | à ajouter | Effacement de l'historique |
| POST | `/observations/{id}/corrections` | à ajouter | Correction d'une observation (partagée avec l'application web) |
| POST | `/questions` | à ajouter | Question → synthèse (`reponseQuestionSchema`) |
| POST | `/images` | à ajouter (Data) | Multipart : fichier + message `image.captured` (rôle caméra) |
| POST | `/vision/analyser` | à ajouter (Vision) | Multipart : image + `modele` → `analyseVisionSchema` |

Les routes déjà proposées par le backend sont écrites en anglais (`/alerts`, `/history`, `/settings`) : l'application
suit ces noms tels quels.

### 10.2 Pseudocode des appels principaux

```typescript
// src/lib/api/routes.ts

relier(code: string, role: 'utilisateur' | 'camera'): Promise<{ jeton: string; nomBoitier: string }>
// 1. Valider avec codeLiaisonSchema
// 2. POST /liaison { code, role }, délai 5 s
// 3. 401 → erreur 'code_refuse' ; réseau → 'injoignable'
// 4. Enregistrer le jeton dans expo-secure-store, l'adresse et le rôle dans le stockage local

repondre(decision: Decision, action: Action): Promise<void>
// 1. Construire user.response : id = uuid v4, timestamp = maintenant UTC, source 'mobile', event_id et decision_id de la décision
// 2. Valider avec reponseUtilisateurSchema
// 3. POST /alerts/{decision.id}/responses, délai 5 s
// 4. Échec réseau → file locale ; renvoi au retour du réseau avec le MÊME id
// 5. Succès → marquer la décision répondue localement, retirer la notification affichée

analyser(photo: Fichier, modele: Modele): Promise<AnalyseVision>
// 1. Réduire l'image : côté long 640 px (direct) ou 1280 px (photo), JPEG 0,7
// 2. POST /vision/analyser (multipart), délai 10 s en direct, 150 s en photo
// 3. Valider avec analyseVisionSchema ; ne jamais garder l'image après l'appel

envoyerDepart(): Promise<{ eventId: string }>
// 1. Capturer (côté long 1280 px, JPEG 0,8), event_id = 'evt_' + horodatage
// 2. Construire image.captured (source 'phone'), valider
// 3. POST /images (multipart), délai 10 s
// 4. Supprimer le fichier local après succès
```

### 10.3 Écoute des alertes

Tant que l'application est au premier plan et en rôle utilisateur : `GET /alerts?statut=en_attente` toutes les 2 s
(1 s pendant les 60 s qui suivent un départ simulé). Chaque décision nouvelle et valide déclenche la notification
locale (§8) et met à jour l'accueil et l'onglet Alertes. L'interrogation s'arrête en arrière-plan. Trois appels
consécutifs sans réponse (environ 6 s) font passer la pastille de collecte à « Boîtier injoignable » ; le premier appel
réussi la rétablit. Si le backend ouvre
une connexion WebSocket plus tard, elle remplace l'interrogation sans changer les écrans.

### 10.4 Écarts à régler avec les autres équipes

| Écart | Avec qui | Proposition |
|-------|----------|-------------|
| Le sujet demande « confirmer, reporter ou ignorer » ; le contrat n'a que `remind_5min` et `ignore` | Data (Zakaria) | Ajouter `confirm` à `user.response` |
| La proposition d'API écrit `remind_in_5_minutes`, le contrat `remind_5min` | Backend (Adnane) | Garder `remind_5min`, le nom du contrat |
| `vision.objects` ne porte pas de cadre ; le laboratoire en affiche | Vision (Bachirou, Yasser) | Route de démonstration `/vision/analyser` hors contrat, avec `cadre` normalisé |
| Aucune route de liaison, d'état, de question, de correction ni d'effacement | Backend | Routes du tableau §10.1 |
| Réception d'une image envoyée par téléphone | Data | `POST /images`, le contrat prévoit déjà `source: "phone"` |

---

## 11. Sécurité et données personnelles

| Aspect | Mesure | Implémentation |
|--------|--------|----------------|
| Réseau | Tout reste sur le réseau local, aucun service en ligne | Adresse de serveur locale, pas d'analytics ni de rapport de plantage en ligne |
| Liaison | Code à 6 chiffres affiché par le boîtier, valable 5 minutes, usage unique | Côté serveur ; l'application n'enregistre que le jeton reçu |
| Jeton | Stocké chiffré | `expo-secure-store` ; jamais dans les journaux |
| Images de l'alerte | Restent sur le boîtier ; le téléphone n'en reçoit aucune | Aucune route ne renvoie d'image au téléphone |
| Images du laboratoire | Traitées en mémoire, jamais écrites | Fichier temporaire supprimé après l'appel |
| Images du rôle caméra | Supprimées du téléphone après l'envoi | `FileSystem.deleteAsync` au succès ; purge au démarrage |
| Consentement | Horodaté, modifiable, chaque capteur séparément | Envoyé dans `PATCH /settings` |
| Effacement | À la demande, avec confirmation | `DELETE /history` |
| Messages | Validés avant affichage | Schémas Zod (§9) ; un message invalide est ignoré |
| Retransmission | Une réponse renvoyée garde son `id` | Le backend l'applique une seule fois (contrat §2) |
| HTTP en clair | Accepté sur le réseau local pour le prototype | Exception `usesCleartextTraffic` limitée à la V1, signalée dans le rapport |

---

## 12. Animations et transitions

| Élément | Animation |
|---------|-----------|
| Point « caméra active » | Halo `#2BD67B` de 0 à 7 px, opacité 0,55 → 0, 2 s, ease-out, en boucle ; coupé si « Réduire les animations » est actif |
| Anneau, changement d'état | Arcs : couleur en fondu 300 ms ; arc qui s'allume, tracé de 0 à 100° en 400 ms, ease-out |
| Grand chiffre de l'anneau | Fondu enchaîné 200 ms |
| Navigation empilée | Glissement horizontal natif (Expo Router) |
| Feuilles et dialogues | Montée depuis le bas 250 ms, voile `#0A0A0B` à 60 % |
| Interrupteur | Bouton glissant 180 ms, ease-in-out |
| Choix (rôle, durée, modèle) | Fond et bord en fondu 150 ms |
| Toast | Entrée par le haut + fondu 200 ms, sortie 150 ms |
| Squelettes | Opacité 0,5 ↔ 1, 1,2 s, en boucle |
| Cadres de détection | Position et taille interpolées 150 ms entre deux images du direct |
| Réponse de LIFEWISE | Fondu 200 ms ; trois points d'attente en vague, 900 ms |

Toutes les animations passent par `react-native-reanimated` (transform et opacity). « Réduire les animations » du
système coupe les boucles et remplace les transitions par des fondus de 100 ms.

---

## 13. Tailles d'écran

| Largeur | Comportement |
|---------|-------------|
| 360 à 389 px | Anneau de l'accueil réduit à 208 px ; suggestions de « Demander » sur une colonne ; grille des trois boutons de la carte d'alerte conservée |
| 390 à 429 px (référence des maquettes) | Valeurs de cette SPEC |
| 430 px et plus | Contenu limité à 430 px de large, centré ; viseurs pleine largeur |
| Tablette | Hors cible (§18) ; l'application s'ouvre en portrait centré à 430 px |

Orientation verrouillée en portrait. Taille de texte système : les textes suivent jusqu'à 130 % ; au-delà, le titre
d'écran passe à 28 px et les lignes de liste grandissent en hauteur, jamais tronquées.

---

## 14. Stack proposée

Proposée par Karamo le 06/12/2026, à confirmer avant le premier commit de code.

| Technologie | Usage |
|-------------|-------|
| Expo (SDK stable courant au moment de l'installation), TypeScript strict | Application Android et iOS, test sur téléphone par Expo Go |
| Expo Router | Navigation, onglets, routes empilées |
| `expo-camera` | Viseur du laboratoire, aperçu et capture du rôle caméra |
| `expo-notifications` | Notifications locales à actions |
| `expo-secure-store` | Jeton de liaison |
| `@react-native-async-storage/async-storage` | Rôle, consentements, file des réponses |
| `expo-keep-awake` | Écran allumé en rôle caméra |
| `expo-image-manipulator`, `expo-file-system` | Réduction et suppression des images |
| `react-native-svg` | Anneaux |
| `react-native-reanimated` | Animations |
| `@expo-google-fonts/figtree`, `/barlow`, `/barlow-condensed` | Polices de la charte |
| `lucide-react-native` | Icônes au trait |
| Zod | Validation des messages du contrat |
| Jest + `@testing-library/react-native` | Tests des composants et de la logique |

---

## 15. Arborescence fichiers

```
06-application-mobile/code/
├── app.json                         ← nom LIFEWISE, icône, orientation portrait, extra.serveurParDefaut
├── package.json
├── tsconfig.json
├── app/
│   ├── _layout.tsx                  ← polices, catégorie de notification, écoute, aiguillage
│   ├── index.tsx                    ← redirection selon §7
│   ├── bienvenue.tsx
│   ├── consentement.tsx
│   ├── relier.tsx
│   ├── camera-boitier.tsx
│   ├── (onglets)/
│   │   ├── _layout.tsx              ← barre d'onglets
│   │   ├── accueil.tsx
│   │   ├── alertes.tsx
│   │   ├── vision.tsx
│   │   ├── historique.tsx
│   │   └── reglages.tsx
│   ├── alertes/[id].tsx
│   ├── historique/demander.tsx
│   └── reglages/pause.tsx
├── src/
│   ├── theme/                       ← couleurs.ts, typo.ts, espaces.ts
│   ├── components/                  ← composants du §6
│   ├── lib/
│   │   ├── api/                     ← client.ts, routes.ts
│   │   ├── contrat/schemas.ts
│   │   ├── alertes/ecoute.ts
│   │   ├── notifications/index.ts
│   │   ├── capture.ts
│   │   ├── stockage.ts
│   │   └── demo/donnees.ts
│   └── textes.ts                    ← tous les textes de l'interface, en un seul endroit
└── __tests__/                       ← tests (schémas, anneau, aiguillage, file des réponses)
```

---

## 16. Configuration

```bash
# app.json → expo.extra (pas de secret : tout est local)
serveurParDefaut=http://192.168.1.10:8000   # ordinateur de démonstration, modifiable à la liaison
detectionMouvement=false                    # détection automatique du départ en rôle caméra
BLUETOOTH_LIAISON=false                     # ligne « Chercher en Bluetooth » masquée en V1
modeDemo=false                              # true : données du scénario pilote sans serveur (src/lib/demo)
```

---

## 17. Critères d'acceptation

### 17.1 Entrée

- [ ] Au premier lancement, `/bienvenue` s'affiche avec « Mon téléphone » choisi par défaut
- [ ] Le rôle choisi est conservé après fermeture de l'application
- [ ] Les quatre consentements s'enregistrent séparément ; « Habitudes de la semaine » est désactivé par défaut
- [ ] « Conserver les images » vaut « Jamais » par défaut
- [ ] Le bouton « Relier ce boîtier » reste désactivé tant que le code n'a pas 6 chiffres
- [ ] Un code refusé affiche « Ce code ne correspond pas. Vérifiez l'écran du boîtier. » et vide les cases
- [ ] L'adresse saisie à la main est validée avant l'appel
- [ ] Après liaison, le retour système ne ramène pas aux écrans d'entrée

### 17.2 Alerte au départ

- [ ] Une décision `alert: true` produit une seule notification, même si elle est reçue plusieurs fois
- [ ] La notification porte les trois actions et chacune envoie le bon `action` sans ouvrir l'application
- [ ] Une réponse sans réseau part au retour du réseau avec le même `id`
- [ ] L'accueil affiche l'anneau à la couleur de l'objet le moins sûr et le bon compte « n/3 »
- [ ] La pastille de collecte affiche l'un des quatre états du §5.4, en moins de 3 s après un changement côté serveur
- [ ] Le détail affiche la frise construite depuis la décision et le rendez-vous lié
- [ ] Une alerte déjà répondue n'affiche plus de boutons mais son issue
- [ ] Aucun texte de l'interface ne contient « oublié », « perdu » ou « surveillance »

### 17.3 Comprendre

- [ ] L'historique affiche les sept derniers jours avec un mini-anneau par jour et « Aucun » sans départ
- [ ] La phrase d'habitude est masquée avec moins de trois départs connus
- [ ] Une question envoyée affiche l'attente, puis la synthèse et sa ligne de certitude
- [ ] Sans consentement aux habitudes, le champ de question est désactivé avec son explication

### 17.4 Garder la main

- [ ] La pause démarre à l'ouverture de l'écran et son titre suit la durée choisie
- [ ] « Reprendre maintenant » rend la pastille « La caméra regarde l'entrée » à l'accueil
- [ ] « Arrêter la collecte » demande confirmation et coupe la collecte côté serveur
- [ ] Chaque réglage s'enregistre et revient à l'ancienne valeur si l'enregistrement échoue
- [ ] « Effacer l'historique » demande confirmation et vide l'historique

### 17.5 Démonstration

- [ ] En YOLO-World, les cadres suivent les objets à au moins une image par seconde sur le réseau local
- [ ] En Moondream2 et LLaVA, une photo affiche la description et le temps mesuré
- [ ] Un modèle indisponible n'empêche pas d'utiliser les autres
- [ ] Aucune image du laboratoire n'est écrite sur le téléphone
- [ ] En rôle caméra, « Simuler un départ » envoie un `image.captured` valide avec `source: "phone"`
- [ ] Le téléphone A reçoit l'alerte moins de 5 s après l'envoi de l'image par le téléphone B (réseau local, YOLO-World)
- [ ] Le scénario complet (simulation sur le téléphone B, notification sur le téléphone A, réponse, historique) se joue sans intervention cachée

### 17.6 Qualité technique

- [ ] TypeScript strict : 0 erreur (`tsc --noEmit`)
- [ ] ESLint : 0 erreur
- [ ] Tests Jest au vert : schémas du contrat, couleur de l'anneau, aiguillage, file des réponses
- [ ] Couleurs, polices et tailles conformes au §5.0 ; aucune couleur hors charte
- [ ] Textes de l'interface regroupés dans `src/textes.ts`
- [ ] Contraste 4,5:1 au moins pour tout texte, vérifié sur le fond réel
- [ ] Lecteur d'écran : chaque bouton icône a un libellé ; les états sont lus en toutes lettres
- [ ] Pas de `any` TypeScript

---

## 18. Hors scope

| Élément | Raison | Prévu en |
|---------|--------|----------|
| Notifications push par un serveur | Indisponibles dans Expo Go sur Android ; demandent une version de développement et un compte Expo | Si le temps le permet, après la démonstration |
| Liaison par Bluetooth | Matériel du boîtier non confirmé | Perspective du rapport |
| Inférence dans le téléphone (YOLO en TFLite) | Modules natifs, risque élevé à un mois de l'échéance | Perspective du rapport |
| Tableau de bord analytique complet | Tenu par la sous-équipe 5 (application web) | Application web |
| Compte en ligne, multi-utilisateurs | Le sujet privilégie le local ; un foyer, un boîtier | Hors projet |
| Tablette, paysage | Pas d'usage dans le scénario pilote | Hors projet |
| Microphone, géolocalisation | Pas retenus pour le scénario pilote | Perspective |
| Traduction | Interface en français seulement | Hors projet |

---

## 19. Dépendances à installer

```bash
npx create-expo-app@latest code --template tabs
npx expo install expo-router expo-camera expo-notifications expo-secure-store expo-keep-awake \
  expo-image-manipulator expo-file-system react-native-svg react-native-reanimated \
  @react-native-async-storage/async-storage
npx expo install @expo-google-fonts/figtree @expo-google-fonts/barlow @expo-google-fonts/barlow-condensed
npm install zod lucide-react-native
npm install -D jest-expo @testing-library/react-native
```

Les versions exactes sont celles que `npx expo install` choisit pour le SDK installé.

---

## 20. Références

- **Sujet** : `Projets Aghzout/LIFEWISE.docx` : §2.C (consentement, faits et interprétations), §3 module 5, §4.1 (scénario pilote), §4.2 (axe analytique), §5.B (écrans minimaux)
- **Cadrage** : `Application mobile/Cadrage de l'application mobile.md` (validé le 06/12/2026)
- **Mission** : `docs/equipes/06 Application mobile et coordination.md`
- **Contrat JSON** : `docs/contrat-interface.md` (branche `zakaria-tahiri`), messages `decision.created`, `user.response`, `image.captured`
- **API backend** : `04-decision-backend/documents/contrat_api_proposition.md` (branche `adnane-qassiri`)
- **Vision** : `03-vision/README.md` (branche `bachirou-konate`), temps et rappel des trois modèles
- **Maquettes** : canevas Claude Design et `Application mobile/Écrans/`
- **Charte graphique** : `Marque/Charte/LIFEWISE_Charte_graphique.pdf`, système de design « LIFEWISE »
- **User Stories** : `USER-STORIES-Application-mobile.md`

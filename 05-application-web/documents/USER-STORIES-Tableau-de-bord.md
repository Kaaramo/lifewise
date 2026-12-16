# USER STORIES : Tableau de bord du projet LIFEWISE

**Projet :** LIFEWISE, module Computer Vision BDAI3
**Date :** 7 décembre 2026
**Document compagnon :** `SPEC-Tableau-de-bord.md`

---

## PRÉAMBULE : JEUDI, DIX MINUTES PAR PROJET

Jeudi 10 décembre, ENSA Tétouan. Le Pr. Otman Aghzout reçoit les équipes de son module l'une après l'autre. Chacune
vient rendre ce qu'elle a fait, et chacune arrive avec ses outils : un Drive, un PDF, une vidéo sur une clé, un
notebook ouvert dans un coin, une application sur un téléphone qu'on fait passer de main en main. Le professeur passe
plus de temps à attendre qu'un onglet s'ouvre qu'à juger le travail.

Quand vient le tour de LIFEWISE, Karamo branche son ordinateur au projecteur et ouvre une seule adresse. Le fond est
noir, le logo orange tient dans le coin, une phrase occupe le haut de l'écran : « Au bon moment, sans qu'on le
demande. » À droite, la vidéo attend.

Le professeur connaît le sujet : c'est lui qui l'a écrit. Ce qu'il veut savoir tient en trois questions. Est-ce que la
chaîne avance ? Qui travaille vraiment ? Qu'est-ce qui sera prêt pour la présentation finale ? Il a dix minutes.

Douze élèves sont dans la salle. Chacun cherche, sans le dire, son nom quelque part sur l'écran.

Ce document raconte ces dix minutes, puis le soir où le professeur rouvre le site sur son téléphone.

---

## EPIC 1 : COMPRENDRE EN UN REGARD

Le professeur doit savoir, avant même que Karamo parle, de quoi il s'agit et où en est le projet.

---

### US-T01 : Comprendre le projet et son état en ouvrant une seule page

**En tant que** Pr. Aghzout, qui vient de voir trois équipes défiler avec leurs dossiers éparpillés

**Je veux** comprendre le projet et son état en ouvrant une seule page

**Afin de** juger l'avancement sans attendre qu'on navigue entre dix outils.

**Scénario :**

L'écran s'allume sur la vue d'ensemble. Le titre en blanc, très grand et fin : « Au bon moment, sans qu'on le
demande. » Dessous, une phrase dit la chaîne entière : un boîtier voit partir, la vision repère, un petit modèle
décide, le téléphone invite à vérifier. À gauche, un menu sombre de huit entrées numérotées, 01 à 08 ; la première,
« Vue d'ensemble », porte un trait orange.

Karamo fait défiler. Une rangée de quatre chiffres se remplit en comptant : « 12 » membres, « 7 » maillons, « 6 »
modèles comparés, et le nombre de commits. Puis la chaîne : sept lignes, de « Capteurs » à « Historique local ». Chaque
ligne dit quelle équipe la tient, une preuve en une phrase, et une pastille : « Fait » en vert, « En cours » en jaune,
« À faire » en gris. Un petit anneau à droite de chaque ligne se trace en moins d'une seconde.

Le professeur lit les pastilles de haut en bas. Il pense : « Prétraitement et vision avancent, la décision existe, le
capteur n'est pas encore montré. Je sais où poser mes questions. »

**Critères d'acceptation :**

- La vue d'ensemble s'affiche en moins de 2 secondes sur l'ordinateur de Karamo, vidéo comprise (affiche seule chargée)
- Le titre « Au bon moment, sans qu'on le demande. » est visible sans défilement à 1440 × 900
- Quatre chiffres clés, séparés par des filets, comptent de 0 à leur valeur en 900 ms
- Les sept maillons portent chacun une équipe, une preuve de 110 caractères au plus, un état et un anneau
- Les états sont dits en mots et en couleur ; aucun état n'est en rouge
- Avec `prefers-reduced-motion`, les chiffres et les anneaux sont posés d'emblée

---

### US-T02 : Regarder la vidéo de présentation sans quitter le site

**En tant que** Pr. Aghzout, qui préfère voir le scénario plutôt qu'on le lui raconte

**Je veux** lancer la vidéo de présentation depuis la première page

**Afin de** voir le scénario pilote raconté en deux minutes.

**Scénario :**

À droite du titre, une image du film : un couloir, une porte, l'anneau LIFEWISE. Au centre, un bouton rond blanc.
Karamo clique. La vidéo démarre sur place, la voix off commence, les contrôles apparaissent en bas. Une minute
cinquante-cinq plus tard, l'anneau se referme à l'écran. Personne n'a cherché un fichier sur une clé.

**Critères d'acceptation :**

- L'affiche (image à 0:04) est visible avant toute lecture
- Un clic sur le bouton lance la lecture sur place, avec le son ; les contrôles natifs apparaissent ensuite
- La vidéo se lit hors connexion (fichier servi par le site)
- Le bouton a le libellé d'accessibilité « Lire la vidéo de présentation »

---

### US-T03 : Voir chaque maillon de la chaîne avec son état réel

**En tant que** Pr. Aghzout, qui veut savoir si la chaîne tient debout

**Je veux** voir chaque maillon avec son état et ce qui le prouve

**Afin de** savoir ce qui marche, ce qui avance, ce qui manque.

**Scénario :**

Le professeur demande : « Et la vision, vous en êtes où ? » Karamo pointe la troisième ligne, « Analyse VLM » :
« En cours », preuve « Trois modèles évalués sur vingt images annotées ; piste YOLO-World. » Il clique sur la ligne. Le
site passe à l'onglet Équipes, la sous-équipe Vision déjà ouverte, avec Bachirou et Yasser, leurs tâches et ce que
chacun a livré.

**Critères d'acceptation :**

- Un clic sur un maillon ouvre `/equipes#equipe-n` avec la bonne sous-équipe dépliée
- La preuve d'un maillon renvoie à quelque chose de vérifiable (fichier, résultat, lien)
- L'état d'un maillon vient du fichier de contenu, jamais d'un calcul caché

---

## EPIC 2 : LE PROJET ET SA CONSTRUCTION

Le professeur vérifie que l'équipe a compris le sujet et qu'elle sait comment les morceaux s'emboîtent.

---

### US-T04 : Relire le contexte, les objectifs et les deux scénarios

**En tant que** Pr. Aghzout, auteur du sujet

**Je veux** retrouver le contexte, les objectifs et les deux scénarios tels que l'équipe les a compris

**Afin de** vérifier qu'elle vise bien le scénario pilote.

**Scénario :**

Onglet 02. Le titre : « Un assistant qui n'attend pas qu'on lui parle. » Cinq objectifs numérotés, puis une ligne
marquée d'un trait blanc à gauche : « Ce semestre : réussir le scénario pilote de bout en bout. » Le professeur
hoche la tête : c'est ce qu'il a dit en séance. Plus bas, un volet à deux positions. « Scénario global » montre
l'image de la maison, du travail et de la mobilité ; « Scénario pilote » montre la sortie du domicile en cinq temps.
Karamo clique sur l'image : elle s'ouvre en plein écran, nette, en 4K réduite.

Sous les scénarios, une ligne marquée de jaune : « L'alerte invite donc à vérifier, elle n'affirme jamais un oubli. »
Le professeur pense : « Ils ont retenu la nuance. »

**Critères d'acceptation :**

- Cinq objectifs numérotés 01 à 05, repris du guide
- La ligne du semestre et le principe d'alerte sont mis en avant par un filet gauche, sans carte
- Le volet bascule entre les deux scénarios en 240 ms ; l'image s'agrandit dans la visionneuse au clic
- Les visuels sont servis en WebP 2400 px, nets sur un projecteur 1080p

---

### US-T05 : Voir l'architecture et le contrat d'interface

**En tant que** Pr. Aghzout, qui sait qu'un projet à six équipes casse aux jointures

**Je veux** voir comment les équipes se passent les données

**Afin de** juger si la chaîne pourra être branchée.

**Scénario :**

Onglet 03. Sept étapes en ligne, reliées par des flèches fines. Dessous, le contrat : un tableau de sept messages, de
`sensor.measurement` à `user.response`, avec qui l'envoie, qui le reçoit, ce qu'il porte. Des filets verticaux
séparent les colonnes jusqu'en bas. Une note sous le tableau dit les retours en cours : le champ `status` de la
Vision, la réponse `confirm` du mobile. Le professeur pense : « Ils se sont mis d'accord sur un format et ils
assument ce qui reste ouvert. »

**Critères d'acceptation :**

- Sept étapes horizontales à 1440 px, empilées sous 1024 px
- Tableau des sept messages à filets verticaux continus, en-tête compris
- La note des retours en cours est présente, avec un lien vers le contrat sur GitHub
- Quatre principes d'architecture et quatre colonnes de technologies

---

## EPIC 3 : QUI A FAIT QUOI

Le professeur l'a dit au rendez-vous du 19/11 : qui ne s'implique pas n'apparaît pas sur le rapport. Le site doit
montrer le travail de chacun, avec justesse.

---

### US-T06 : Voir chaque sous-équipe, ses membres et ce que chacun a livré

**En tant que** Pr. Aghzout, qui note aussi l'implication

**Je veux** voir chaque sous-équipe, ses membres et leur contribution

**Afin de** savoir qui a fait quoi.

**Scénario :**

Onglet 04. Six lignes. Chacune porte le numéro de la sous-équipe, son nom, les photos rondes de ses membres qui se
chevauchent, et un anneau : « 3 sur 8 tâches ». Le professeur demande la Décision. Karamo ouvre la ligne 4 : la
mission en une phrase, puis Adnane, référent, « comparé trois petits modèles de langage et écrit le pipeline hybride,
1 commit », et Aymane Azaagag, « écrit le moteur de règles et ses 22 tests, 1 commit », chacun avec un lien « Voir sa
branche ». Dessous, les huit tâches de la fiche, chacune avec son état.

La ligne IoT, elle, porte « À confirmer » sur ses tâches et « Travail hors dépôt » sous chaque nom. Rien d'autre.

**Critères d'acceptation :**

- Six sous-équipes, une seule ouverte à la fois, ouverture animée en 280 ms
- Chaque membre a une photo ou ses initiales, un rôle, une contribution écrite, ses commits ou « Travail hors dépôt »,
  et un lien vers sa branche quand elle existe
- Les tâches de chaque sous-équipe reprennent les numéros et libellés des fiches de mission
- Aucune formulation négative sur une équipe ou un membre
- Le total des membres vaut 12, vérifié au chargement

---

### US-T07 : Retrouver mon travail, présenté avec mon nom

**En tant que** Zakaria Tahiri, membre de la Data, assis au deuxième rang

**Je veux** voir mon travail présenté sous mon nom

**Afin de** savoir que ma contribution compte, devant le professeur.

**Scénario :**

Karamo ouvre la Data. Zakaria voit sa photo, son nom, et la phrase : « Écrit le contrat d'interface 0.1.0, son schéma
JSON, l'objet contexte et l'historique SQLite, avec leurs tests. » Deux commits. Le lien mène à sa branche. Il pense :
« C'est exactement ce que j'ai fait, et c'est dit simplement. »

**Critères d'acceptation :**

- Chaque contribution est écrite à partir du travail réellement poussé ou remis, sans exagération
- Le nombre de commits est celui de la branche de la personne, relevé à la date de l'état
- Le nom est écrit comme dans la liste officielle de l'équipe

---

## EPIC 4 : LES PREUVES

Ce qui distingue un projet sérieux d'une démonstration : des mesures, et un produit qu'on peut voir.

---

### US-T08 : Lire les résultats chiffrés de la Vision, de la Décision et de la Data

**En tant que** Pr. Aghzout, spécialiste de vision par ordinateur

**Je veux** lire les résultats chiffrés des équipes

**Afin de** juger la démarche sur des mesures.

**Scénario :**

Onglet 05, volet « Vision ». « Trois modèles, vingt images annotées. » Un tableau : LLaVA 7B, F1 0,59, 81,4 s par
image ; Moondream2, 0,47, 7,7 s ; YOLO-World, 0,13, 0,5 s. Le professeur fronce les sourcils sur le rappel de
YOLO-World, puis lit la ligne suivante : la piste est d'améliorer le détecteur sur les clés et le portefeuille, puis
de le mesurer sur le Raspberry Pi. Il clique sur la figure « Temps contre justesse » : elle s'ouvre en grand.

Volet « Décision ». « Les règles décident, le modèle écrit. » Deux tableaux, et une ligne en jaune : Ministral 3B a
écrit « N'oubliez pas vos clés ». Le professeur sourit : l'équipe a repéré l'écart que son sujet interdit.

**Critères d'acceptation :**

- Les chiffres affichés sont identiques à `metriques.csv` (Vision) et `BILAN_S2.md` (Décision)
- La position du volet se garde dans l'adresse (`?volet=decision`)
- Les tableaux défilent horizontalement sur téléphone, première colonne fixe
- Les conditions de mesure sont dites (processeur sans carte graphique, scénarios synthétiques)

---

### US-T09 : Parcourir les treize écrans de l'application mobile

**En tant que** Pr. Aghzout

**Je veux** parcourir les écrans de l'application

**Afin de** voir le produit tel que l'utilisateur le vivra.

**Scénario :**

Onglet 06. Quatre positions : « L'entrée », « Tous les jours », « Comprendre et garder la main », « La
démonstration ». Sur « Tous les jours », quatre téléphones côte à côte : l'accueil avec son anneau, la notification
« Pensez à vérifier votre portefeuille », la liste des alertes, le détail. Karamo clique sur la notification ; elle
s'ouvre en plein écran, et la flèche droite fait défiler la suite jusqu'au treizième écran, la caméra du boîtier.

**Critères d'acceptation :**

- Treize écrans répartis en quatre parcours, chacun dans un cadre de téléphone
- La visionneuse parcourt les treize écrans dans l'ordre, au clavier comme à la souris
- « Ce qui est prouvé » dit en trois lignes ce que l'application fait réellement aujourd'hui

---

## EPIC 5 : LA SUITE ET LES PIÈCES

Avant de passer à l'équipe suivante, le professeur veut savoir ce qui reste, et pouvoir tout rouvrir.

---

### US-T10 : Voir le calendrier, les livrables et les difficultés

**En tant que** Pr. Aghzout, qui fixera la présentation finale

**Je veux** voir le calendrier, l'état des livrables et les difficultés

**Afin de** savoir ce qui sera prêt la semaine prochaine.

**Scénario :**

Onglet 07. Une frise de S1 à S4, un trait blanc sur « Cette semaine ». Chaque sous-équipe a sa ligne, ses numéros de
tâches posés dans leur semaine, chacun précédé d'un point vert, jaune ou gris. Dessous, les douze livrables et leur
état. Puis deux colonnes : « Difficultés » et « Prochaines étapes ». Le professeur lit la première difficulté, le
branchement de la chaîne, et pose sa question sur l'API du backend.

**Critères d'acceptation :**

- Frise à six colonnes avec filets verticaux continus et repère « Cette semaine »
- Douze livrables du guide, chacun avec son état
- Difficultés et prochaines étapes tirées du fichier de contenu, datées par l'état du site

---

### US-T11 : Ouvrir n'importe quel livrable en un clic

**En tant que** Pr. Aghzout, qui veut relire le rapport ce soir

**Je veux** ouvrir chaque livrable depuis le site

**Afin de** passer du résumé à la pièce elle-même.

**Scénario :**

Onglet 08, « Tout, en un clic. » Trois groupes : « Présenter », « Documenter », « Construire ». Le rapport en PDF
s'ouvre dans un nouvel onglet. Le guide Canva aussi, en lecture. Le dépôt GitHub, les notebooks de la Vision, le Drive.
Chaque ligne dit son type à droite : « PDF », « Canva », « GitHub ».

**Critères d'acceptation :**

- Douze ressources, chacune vérifiée une par une avant la remise
- Les liens externes s'ouvrent dans un nouvel onglet, avec `rel="noopener noreferrer"`
- Les PDF et la vidéo sont servis par le site et s'ouvrent hors connexion

---

### US-T12 : Mettre à jour un état ou un lien dans un seul fichier

**En tant que** Karamo, mercredi soir, après le point avec Adila sur l'IoT

**Je veux** changer l'état des tâches de l'IoT dans un seul fichier

**Afin de** tenir le site juste sans toucher aux pages.

**Scénario :**

Adila envoie les photos du Raspberry Pi monté. Karamo ouvre `src/contenu/equipes.ts`, passe les tâches 1.1 et 1.2 à
`fait`, écrit la contribution de Mohamed Channa. Il enregistre. Le site se recharge : l'anneau de l'IoT affiche « 2 sur
8 tâches », la ligne « Capteurs » de la vue d'ensemble passe en « En cours ». Il tape par erreur `fini` au lieu de
`fait` : le serveur s'arrête et dit « État inconnu : utiliser fait, en_cours, a_faire ou a_confirmer. », avec le
fichier et le champ.

**Critères d'acceptation :**

- Toutes les données affichées viennent de `src/contenu/`
- Une donnée invalide arrête le serveur de développement avec un message en français qui nomme le fichier et le champ
- L'état d'un maillon et l'anneau d'une équipe se mettent à jour d'eux-mêmes depuis les tâches

---

### US-T13 : Ouvrir le site sur son téléphone

**En tant que** Pr. Aghzout, le soir, qui repense aux résultats de la Vision

**Je veux** rouvrir le site sur mon téléphone

**Afin de** consulter le projet hors de la séance.

**Scénario :**

Sur son téléphone, le menu latéral a disparu : une barre fine en haut, le symbole orange et le nom de l'onglet. Le
bouton menu ouvre la liste des huit onglets en grand. Il choisit « Résultats ». Le tableau de la Vision défile du
doigt, la colonne des modèles reste fixe. Rien ne déborde, rien ne demande de zoomer.

**Critères d'acceptation :**

- Sous 1024 px, barre du haut de 60 px et feuille de menu plein écran ; Échap et la croix la ferment
- À 390 px : marges 20 px, titre de page 40 px, chiffres clés en 2 × 2, aucun défilement horizontal de la page
- Les tableaux défilent dans leur cadre, première colonne fixe
- Cibles tactiles de 44 px au moins

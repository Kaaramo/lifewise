# SPEC : Tableau de bord du projet LIFEWISE

**Projet :** LIFEWISE, module Computer Vision BDAI3 (Pr. Otman Aghzout)
**Version :** 1.0
**Priorité :** Critique (support de la remise du jeudi 10/12/2026 et de la présentation finale de la semaine du 14/12)
**Responsable spec :** Karamo Sylla, responsable du projet
**Responsable implémentation :** Karamo Sylla (reprend la sous-équipe 5, Application web)
**Date :** 7 décembre 2026
**Document compagnon :** `USER-STORIES-Tableau-de-bord.md`

---

## 1. Objectif

Construire un site unique qui montre tout le projet LIFEWISE à qui l'ouvre : ce qu'on construit, comment, qui a fait
quoi, où en est chaque maillon, ce que les modèles ont donné, à quoi ressemble l'application, et où trouver chaque
livrable. Au lieu de passer, devant le professeur et le groupe, du Drive à la vidéo, de la vidéo au guide, du guide au
rapport, de l'application au notebook, on ouvre une seule adresse.

Le site ne fabrique aucune donnée. Il assemble ce qui existe : le dépôt GitHub (branches des équipes), le Drive, le
guide Canva, le rapport LaTeX, la vidéo, la charte, les écrans de l'application mobile. Tout ce qu'il affiche vient
d'un seul fichier de contenu, relu par Karamo, qu'on met à jour d'une remise à l'autre.

Sources tenant lieu de PRD : le sujet du professeur (`Projets Aghzout/LIFEWISE.docx`), le cadrage validé le 21/11
(`Cadrage LIFEWISE.md`), le guide du projet (Canva, 58 pages), l'état des lieux du 07/12 (`État des lieux au
07-12.md`), et la demande de Karamo du 07/12 : « un dashboard ultra moderne, premium, qui met en avant tout ce qu'on a,
le projet, les avancements, la vidéo, les interfaces, les équipes, qui a fait quoi ». Le professeur l'avait demandé à
la séance précédente.

**Référence visuelle.** La charte LIFEWISE (`Marque/Charte/LIFEWISE_Charte_graphique.pdf`), elle-même tirée du
langage de WHOOP : fond noir, très grands titres en poids léger, un grand chiffre dans un anneau, couleur réservée aux
états. Référence Dribbble retenue le 07/12 : « Whoop app redesign concept » de Taras Migulko (anneaux, chiffres forts,
listes sobres). Écartées : les grilles « bento » à halos et dégradés, contraires à la charte.

---

## 2. User Stories (résumé)

| # | En tant que... | Je veux... | Afin de... |
|---|----------------|-----------|-----------|
| US-T01 | Professeur | comprendre le projet et son état en ouvrant une seule page | juger l'avancement sans naviguer entre dix outils |
| US-T02 | Professeur | regarder la vidéo de présentation sans quitter le site | voir le scénario pilote raconté en deux minutes |
| US-T03 | Professeur | voir chaque maillon de la chaîne avec son état réel | savoir ce qui marche, ce qui avance, ce qui manque |
| US-T04 | Professeur | relire le contexte, les objectifs et les deux scénarios | vérifier que l'équipe a compris le sujet |
| US-T05 | Professeur | voir l'architecture et le contrat d'interface | comprendre comment les équipes se parlent |
| US-T06 | Professeur | voir chaque sous-équipe, ses membres et ce que chacun a livré | savoir qui a fait quoi |
| US-T07 | Membre de l'équipe | retrouver mon travail, présenté avec mon nom | savoir que ma contribution est visible |
| US-T08 | Professeur | lire les résultats chiffrés de la Vision, de la Décision et de la Data | juger la démarche sur des mesures |
| US-T09 | Professeur | parcourir les treize écrans de l'application mobile | voir le produit tel que l'utilisateur le vivra |
| US-T10 | Professeur | voir le calendrier, les livrables et les difficultés | savoir ce qui reste d'ici la présentation finale |
| US-T11 | Professeur ou membre | ouvrir n'importe quel livrable en un clic | aller du résumé à la pièce elle-même |
| US-T12 | Karamo | mettre à jour un état ou un lien dans un seul fichier | tenir le site juste d'une remise à l'autre |
| US-T13 | Professeur | ouvrir le site sur son téléphone | consulter le projet hors de la séance |

Le cahier détaillé est dans `USER-STORIES-Tableau-de-bord.md`.

---

## 3. Écrans concernés

Un site, huit onglets. Chaque onglet a son adresse, pour pouvoir être ouvert directement depuis un message.

| # | Onglet | Route | Contenu principal |
|---|--------|-------|-------------------|
| 01 | Vue d'ensemble | `/` | Signature, vidéo, chiffres clés, chaîne en sept maillons avec leur état, dernières avancées |
| 02 | Le projet | `/projet` | Contexte, cinq objectifs, scénario global, scénario pilote, principe d'alerte |
| 03 | Architecture | `/architecture` | Chaîne détaillée, contrat d'interface (sept messages), principes, technologies |
| 04 | Équipes | `/equipes` | Organigramme, six sous-équipes, membres, qui a fait quoi |
| 05 | Résultats | `/resultats` | Trois volets : Vision, Décision, Data |
| 06 | Application mobile | `/application` | Treize écrans en quatre parcours, ce qui est prouvé |
| 07 | Avancement | `/avancement` | Calendrier S1 à S4, livrables et leur état, difficultés, prochaines étapes |
| 08 | Ressources | `/ressources` | Tous les livrables, un lien chacun |

**Persona principal :** le Pr. Otman Aghzout, encadrant, qui reçoit douze projets d'équipe en une séance et ouvre le
site projeté au tableau, puis le rouvre seul. **Personas secondaires :** les douze membres de l'équipe ; Karamo, qui
tient le contenu.

**Hauteur des pages.** Bornée avant le dessin : à 1440 × 900, aucun onglet ne dépasse deux hauteurs d'écran (1 800 px
de contenu). Ce qui n'y tient pas se range dans un volet (Résultats, Application mobile) ou se déplie à la demande
(détail d'une sous-équipe). L'air entre les blocs ne se serre jamais pour tenir la borne.

---

## 4. Livrables techniques

| # | Livrable | Fichier(s) | Description |
|---|----------|-----------|-------------|
| 4.1 | Projet Next.js | `05-application-web/code/` | Site statique (`output: 'export'`), TypeScript strict |
| 4.2 | Jetons de la charte | `src/styles/globals.css` | Couleurs, polices, rayons en variables CSS et thème Tailwind |
| 4.3 | Mise en page commune | `src/app/layout.tsx`, `src/components/coque/*` | Menu latéral, barre du haut sur téléphone, pied de menu |
| 4.4 | Contenu | `src/contenu/*.ts` | Toutes les données affichées, validées par Zod au chargement |
| 4.5 | Huit pages | `src/app/**/page.tsx` | Une par onglet |
| 4.6 | Composants | `src/components/*` | Anneau d'avancement, pastille d'état, lecteur vidéo, cadre de téléphone, visionneuse, volets, ligne de lien |
| 4.7 | Médias | `public/medias/*` | Vidéo v2, affiche de la vidéo, deux visuels de scénario, treize écrans, figures des équipes, photos des membres, PDF |
| 4.8 | Script de copie des médias | `outils/copier-medias.mjs` | Recopie les médias depuis l'espace de coordination et les branches, aux bons formats |
| 4.9 | README | `05-application-web/code/README.md` | Lancer, mettre à jour le contenu, ajouter un média |

---

## 5. Comportements attendus

### 5.0 Le langage commun

**Couleurs** (charte, aucune autre) :

| Jeton | Hex | Usage |
|-------|-----|-------|
| `fond` | `#0A0A0B` | Fond de toutes les pages |
| `surface` | `#17181A` | Menu latéral, cartes, lecteur |
| `filet` | `#2A2C30` | Bordures 1 px, séparateurs, piste des anneaux éteints |
| `texte` | `#F4F4F2` | Titres et texte courant |
| `texte-secondaire` | `#8B8F96` | Sous-titres, légendes, surtitres |
| `inactif` | `#5E6269` | Point de l'état « À faire », traits et flèches de liaison ; jamais un texte |
| `marque` | `#FF7A1A` | Repère de l'onglet actif, un seul lien d'action par page, symbole du logo |
| `sur-marque` | `#0A0A0B` | Texte sur fond orange |
| `vu` | `#2BD67B` | État « Fait » |
| `a-verifier` | `#FFC233` | État « En cours » |
| `non-repere` | `#FF3B4E` | Réservé : jamais utilisé pour juger une équipe |
| `piste` | `#121315` | Piste des anneaux |

**Typographie** (polices Google, chargées par `next/font`) :

| Style | Police | Taille ordinateur | Taille téléphone | Interlettrage | Usage |
|-------|--------|-------------------|------------------|---------------|-------|
| Titre de page | Figtree 300 | 64 px / 68 px | 40 px / 44 px | -2,4 px (-1,4 px) | Un par page |
| Titre de bloc | Figtree 300 | 36 px / 42 px | 28 px / 34 px | -1,2 px | Tête de chaque bloc |
| Grand chiffre | Barlow 600, chiffres tabulaires | 64 px | 48 px | -1 px | Chiffres clés, centre des anneaux |
| Titre de ligne | Figtree 600 | 17 px / 24 px | 17 px | 0 | Nom d'un maillon, d'un membre, d'un livrable |
| Texte | Figtree 400 | 16 px / 26 px | 15 px / 24 px | 0 | Paragraphes, largeur 68 caractères au plus |
| Texte secondaire | Figtree 400 | 14 px / 20 px | 13 px / 18 px | 0 | Légendes, notes |
| Surtitre | Barlow Condensed 700, capitales | 12 px / 15 px | 12 px | +1,7 px | Au-dessus des titres de bloc, en-têtes de tableau |
| Numéro | Barlow 600 | 14 px | 14 px | +0,5 px | 01 à 08 du menu, 01 à 05 des objectifs |

Aucun texte sous 12 px. Contraste mesuré : texte secondaire 6,1:1 sur le fond et 5,5:1 sur la surface. Le gris inactif
(3,2:1 sur le fond, 2,9:1 sur la surface) ne sert qu'aux points d'état, aux traits et aux icônes de liaison, jamais à
un texte.

**Mesures :** rayon des cartes 16 px, des pilules 999 px, des images 12 px. Marge de page 48 px (ordinateur), 20 px
(téléphone). Écart entre blocs 96 px (ordinateur), 64 px (téléphone). Contenu limité à 1120 px de large.

**Surfaces.** Une carte est une surface `#17181A` avec un filet 1 px `#2A2C30`. Jamais de carte dans une carte : à
l'intérieur d'une carte, on sépare par des filets. Aucune ombre, aucun dégradé, aucun halo.

**Orange.** Sur chaque page, l'orange n'apparaît qu'à deux endroits : le repère de l'onglet actif dans le menu et au
plus un lien d'action principal (pilule orange). Le symbole du logo garde ses couleurs.

**Les états.** Trois états, partout les mêmes, toujours en mots et en couleur à la fois :

| État | Point | Libellé | Sens |
|------|-------|---------|------|
| `fait` | `#2BD67B` | « Fait » | Livré et vérifiable (un fichier, un résultat, un lien) |
| `en_cours` | `#FFC233` | « En cours » | Commencé, pas encore livré |
| `a_faire` | `#5E6269` | « À faire » | Pas commencé |
| `a_confirmer` | `#5E6269` contour seul | « À confirmer » | Travail annoncé, pas encore montré (ex. IoT) |

Le rouge n'est jamais employé pour un état d'équipe : le site rend compte, il ne juge personne.

**Le logo.** Version horizontale couleur sur noir en tête du menu (hauteur 28 px), symbole seul à 32 px et moins.
Tracés repris des SVG de `Marque/Logo/SVG/`, sans retouche.

### 5.1 La coque (menu et barre du haut)

**Ordinateur (≥ 1024 px).** Menu latéral fixe à gauche, 264 px de large, fond `#17181A`, filet droit 1 px `#2A2C30`,
hauteur de l'écran.

| Zone | Contenu |
|------|---------|
| Haut (padding 32 px 24 px) | Logo horizontal 28 px de haut, lien vers `/` |
| Sous le logo (16 px) | Surtitre « PROJET DE COMPUTER VISION · BDAI3 » |
| Liste (32 px plus bas) | Huit entrées, une par onglet (tableau ci-dessous) |
| Bas (padding 24 px) | Filet 1 px, puis « État au 10 décembre 2026 » (texte secondaire) et « Pr. Otman Aghzout · ENSA Tétouan » (texte secondaire) |

Entrée du menu : hauteur 44 px, padding 0 16 px, rayon 10 px, numéro (Barlow 600 14 px, `#8B8F96`) puis libellé
(Figtree 500 15 px, `#8B8F96`), écart 14 px.

| Numéro | Libellé |
|--------|---------|
| 01 | Vue d'ensemble |
| 02 | Le projet |
| 03 | Architecture |
| 04 | Équipes |
| 05 | Résultats |
| 06 | Application mobile |
| 07 | Avancement |
| 08 | Ressources |

| État de l'entrée | Rendu |
|------------------|-------|
| Repos | Numéro et libellé `#8B8F96`, fond transparent |
| Survol | Libellé `#F4F4F2`, fond `#2A2C30` à 40 % d'opacité |
| Focus clavier | Anneau 2 px `#F4F4F2`, décalé de 2 px |
| Actif | Barre verticale 3 px `#FF7A1A` collée au bord gauche de l'entrée, numéro `#FF7A1A`, libellé `#F4F4F2` |

**Téléphone et tablette (< 1024 px).** Barre du haut collante, 60 px, fond `#0A0A0B` à 90 % avec flou d'arrière-plan
12 px, filet bas 1 px `#2A2C30`. À gauche le symbole 28 px, puis le nom de l'onglet courant (Figtree 600 16 px). À
droite un bouton menu (icône Lucide `Menu`, cible 44 × 44, libellé d'accessibilité « Ouvrir le menu »). Le bouton
ouvre une feuille plein écran `#0A0A0B` : les huit entrées en 56 px de haut, numéro et libellé en Figtree 300 28 px,
puis le bas du menu. Fermeture par la croix (« Fermer le menu »), par Échap, ou au choix d'une entrée.

**Contenu.** À droite du menu, padding 64 px 48 px 96 px, largeur utile 1120 px au plus, centrée dans l'espace restant.

**Tête de page commune** (toutes les pages sauf la vue d'ensemble) : surtitre (numéro et nom de l'onglet, ex.
« 03 · ARCHITECTURE »), 16 px plus bas le titre de page, 20 px plus bas une phrase d'introduction (texte, `#8B8F96`,
68 caractères par ligne au plus). Les textes exacts sont donnés page par page.

### 5.2 Vue d'ensemble (`/`)

**Bloc 1, ouverture.** Deux colonnes à 1440 px (7/12 et 5/12, écart 48 px), une colonne sous 1024 px.

| Élément | Texte ou rendu |
|---------|----------------|
| Surtitre | « LIFEWISE · ASSISTANT PERSONNEL CONTEXTUEL » |
| Titre de page | « Au bon moment, sans qu'on le demande. » |
| Introduction | « Un boîtier voit l'utilisateur partir, un modèle de vision repère ce qu'il emporte, un petit modèle de langage décide, et le téléphone l'invite à vérifier. Douze élèves ingénieurs, six sous-équipes, un scénario pilote : la sortie du domicile. » |
| Lien d'action (pilule orange, 48 px) | « Voir la chaîne » : descend au bloc 3 |
| Lien secondaire (pilule filet, 48 px) | « Ouvrir les ressources » : vers `/ressources` |
| Colonne droite | Lecteur vidéo (§6, `LecteurVideo`) : vidéo v2, 1 min 55, affiche tirée de l'image à 0:04 |

**Bloc 2, chiffres clés.** Une rangée de quatre chiffres, séparés par des filets verticaux 1 px `#2A2C30` de toute la
hauteur, sans cartes.

| Grand chiffre | Légende |
|---------------|---------|
| 12 | « membres, en six sous-équipes » |
| 7 | « maillons, du capteur à l'historique » |
| 6 | « modèles comparés sur nos images » |
| *n* | « commits sur le dépôt, toutes branches » (valeur du fichier de contenu) |

Sous 768 px : grille 2 × 2, filets entre les cases.

**Bloc 3, la chaîne.** Surtitre « LA CHAÎNE », titre « Sept maillons, une sous-équipe chacun. » Puis sept lignes, une
par maillon, dans une seule carte (filets entre les lignes, pas de carte par maillon) :

| Colonne | Contenu |
|---------|---------|
| Numéro | 01 à 07, Barlow 600 14 px `#8B8F96` |
| Maillon | Titre de ligne (ex. « Capteurs ») et sous-titre secondaire (ex. « Mesures et images horodatées ») |
| Équipe | Pastille filet « Équipe 1 · IoT et matériel » |
| Preuve | Une phrase courte tirée du contenu (ex. « Prétraitement et objet contexte écrits, avec leurs tests. ») |
| État | Pastille d'état (§5.0) |
| Anneau | Anneau d'avancement 40 px : tâches faites sur tâches de la sous-équipe (§6) |

Les sept maillons : Capteurs (équipe 1), Prétraitement (2), Analyse VLM (3), Fusion contextuelle (4), Décision SLM
(4), Notification mobile (6), Historique local (2, 4, 5). L'état et la preuve viennent du fichier de contenu.

Une ligne se survole (fond `#2A2C30` à 40 %) et s'ouvre au clic vers l'onglet Équipes, ancré sur la sous-équipe.

**Bloc 4, dernières avancées.** Surtitre « DERNIÈRES AVANCÉES », titre « Ce qui a bougé ces derniers jours. » Liste
des six entrées les plus récentes du journal (fichier de contenu) : date courte (« 3 déc. », Barlow 500 14 px
`#8B8F96`, colonne de 72 px), nom de la personne (Figtree 600), ce qui a été livré (texte), lien « Voir » vers la
pièce (GitHub, Drive). Filets entre les entrées.

### 5.3 Le projet (`/projet`)

Tête : surtitre « 02 · LE PROJET », titre « Un assistant qui n'attend pas qu'on lui parle. », introduction « Les
assistants personnels attendent une commande. Au moment où l'on en aurait besoin, on n'y pense justement pas. LIFEWISE
prend le problème dans l'autre sens. »

**Bloc 1, le contexte.** Deux paragraphes (texte du guide, p. 4) :
« Un boîtier à capteurs observe la situation, un modèle vision-langage décrit ce qu'il voit, un petit modèle de langage
croise cette description avec le contexte, et le téléphone reçoit un rappel au bon moment. »
« Les traitements restent en local, sur un petit appareil : les images ne quittent pas la maison. »

**Bloc 2, les objectifs.** Surtitre « LES OBJECTIFS », titre « Cinq objectifs, un pour ce semestre. » Liste numérotée
01 à 05 en deux colonnes (titre de ligne et phrase), reprise du guide p. 5 : Assistance proactive, Fusion des
informations, Intelligence embarquée, Analyse des habitudes, Respect des données. Puis une ligne mise en avant (filet
gauche 3 px `#F4F4F2`, pas de carte) : « Ce semestre : réussir le scénario pilote de bout en bout. Le professeur l'a
fixé : le scénario global ne se fera pas en entier ; réussir l'assistance à la sortie du domicile suffit. »

**Bloc 3, les deux scénarios.** Volet à deux positions (§6, `Volet`) : « Scénario global » et « Scénario pilote ».
Chaque position montre son visuel 4K (`Visuels/`), réduit en WebP 2400 px, rayon 12 px, cliquable vers la visionneuse
(§6). Sous le visuel : pour le global, les trois lieux (Maison, Travail, Mobilité) avec leur phrase (guide p. 6) ; pour
le pilote, les cinq temps (Départ détecté, Objets cherchés, Contexte croisé, Alerte au téléphone, Historique) avec leur
phrase (guide p. 7).

**Bloc 4, le principe.** Une ligne mise en avant, filet gauche 3 px `#FFC233` : « Une caméra prouve seulement qu'un
objet n'est pas dans son champ. L'alerte invite donc à vérifier (« Pensez à vérifier votre portefeuille »), elle
n'affirme jamais un oubli. »

### 5.4 Architecture (`/architecture`)

Tête : surtitre « 03 · ARCHITECTURE », titre « Sept étapes, un seul langage. », introduction « Chaque étape a sa
sous-équipe. Toutes se parlent par le même contrat : du JSON, au format écrit par la Data. »

**Bloc 1, la chaîne.** Schéma horizontal à 1440 px : sept étapes en ligne (numéro, nom, ce qu'elle produit, équipe),
reliées par un trait 1 px `#2A2C30` avec une flèche Lucide `ArrowRight` 16 px `#5E6269`. Sous 1024 px, les étapes
s'empilent, reliées par un trait vertical. Sous les étapes, trois couches sur toute la largeur : « Acquisition »
(étapes 1 et 2), « Inférence » (3 à 5), « Restitution » (6 et 7), chacune avec sa phrase (guide p. 9).

**Bloc 2, le contrat d'interface.** Surtitre « LE CONTRAT D'INTERFACE », titre « Sept messages, de la mesure à la
réponse. » Tableau à filets verticaux continus (en-tête compris) :

| Message | De | Vers | Ce qu'il porte |
|---------|----|------|----------------|
| `sensor.measurement` | IoT | Data | Une mesure de porte, de mouvement ou de luminosité |
| `image.captured` | IoT, téléphone ou webcam | Data | Une image brute et sa provenance |
| `image.selected` | Data | Vision | Une image exploitable après prétraitement |
| `vision.objects` | Vision | Backend | Les objets vus et leur confiance |
| `context.updated` | Data | Backend | Mesures récentes, qualité des données, agenda |
| `decision.created` | Backend | Mobile et web | La décision, le message, la justification |
| `user.response` | Mobile | Backend | La réponse de l'utilisateur à une alerte |

Sous le tableau, une note secondaire : « Version 0.1.0, proposée par la Data le 25/11. Retours en cours : champ `status`
demandé par la Vision, réponse `confirm` demandée par le mobile. » et un lien « Lire le contrat » vers
`docs/contrat-interface.md` sur la branche de Zakaria.

**Bloc 3, les principes.** Quatre lignes numérotées (guide p. 11) : Tout tourne en local, Plusieurs sources d'image,
Un contrat d'interface commun, Distinguer le vu de l'interprété.

**Bloc 4, les technologies.** Quatre colonnes séparées par des filets : Matériel, Intelligence artificielle, Logiciel,
Collaboration ; une liste sobre par colonne (guide p. 45), mise à jour : Ollama passe de « à évaluer » à « retenu
pour les essais » (Vision et Décision l'utilisent).

### 5.5 Équipes (`/equipes`)

Tête : surtitre « 04 · ÉQUIPES », titre « Douze personnes, six sous-équipes. », introduction « Chaque sous-équipe tient
un maillon et rend compte de ce qu'elle a livré. Le détail des tâches vient des fiches de mission du 21/11. »

**Bloc 1, l'organigramme.** Une ligne d'en-tête : « Encadrant : Pr. Otman Aghzout » et « Responsables : Karamo Sylla,
Adila Yassir ». Puis les six sous-équipes, une ligne chacune, dans une seule carte à filets.

**Bloc 2, une ligne par sous-équipe** (ancre `#equipe-1` à `#equipe-6`), fermée par défaut, qui s'ouvre au clic
(accordéon, une seule ouverte à la fois) :

| Ligne fermée | Contenu |
|--------------|---------|
| Gauche | Numéro (Barlow 600 28 px), nom de la sous-équipe (titre de ligne), membres en texte secondaire |
| Centre | Photos des membres, 36 px, rondes, se chevauchant de 8 px ; initiales sur `#2A2C30` si la photo manque |
| Droite | Anneau d'avancement 48 px (tâches faites / tâches), libellé « 3 sur 7 tâches », icône `ChevronDown` |

| Ligne ouverte | Contenu |
|---------------|---------|
| Mission | Une phrase (fiche de mission) |
| Membres | Une ligne par membre : photo 48 px, nom (titre de ligne), rôle (« Référent », « Membre »), ce qu'il a livré (une à trois phrases du fichier de contenu), nombre de commits (« 3 commits » ou « Travail hors dépôt »), lien « Voir sa branche » vers `github.com/Kaaramo/lifewise/tree/<branche>` |
| Tâches | Les tâches de la fiche (1.1, 1.2...), chacune avec son libellé et sa pastille d'état, en tableau à filets verticaux |

Ouverture : hauteur animée (§12), focus envoyé au titre de la ligne. L'ancre de l'adresse ouvre directement la bonne
ligne.

**La sous-équipe IoT.** Ses tâches sont en « À confirmer » tant que Karamo n'a pas reçu le point d'Adila et de Mohamed
Channa. La ligne « Travail hors dépôt » remplace le nombre de commits. Aucune mention négative.

### 5.6 Résultats (`/resultats`)

Tête : surtitre « 05 · RÉSULTATS », titre « Ce que nos mesures disent. », introduction « Chaque sous-équipe a éprouvé
son maillon sur des images et des scénarios. Les chiffres ci-dessous viennent de leurs notebooks et de leurs bilans, tels
quels. »

Volet à trois positions : « Vision », « Décision », « Data ». L'adresse garde la position (`/resultats?volet=vision`).

**Vision.** Titre de bloc « Trois modèles, vingt images annotées. » Phrase : « Chaque modèle reçoit la même image et
le même format de réponse. Les vingt images sont annotées à la main ; on compte les objets bien vus, manqués et
inventés. » Tableau à filets verticaux :

| Modèle | Précision | Rappel | F1 | Objets inventés | Temps médian par image |
|--------|-----------|--------|----|-----------------|------------------------|
| LLaVA 7B | 0,53 | 0,65 | 0,59 | 44 % | 81,4 s |
| Moondream2 | 0,52 | 0,42 | 0,47 | 29 % | 7,7 s |
| YOLO-World | 0,40 | 0,08 | 0,13 | 9 % | 0,5 s |

Puis la figure « Temps contre justesse » (`2_temps_vs_justesse.png`), cliquable. Puis « Ce qu'on en retient » en
trois lignes : « LLaVA voit le mieux, mais met plus d'une minute par image. » « YOLO-World tient la limite de 5 s,
mais rate presque toujours les clés et le portefeuille. » « Piste retenue : un détecteur de type YOLO-World, à
améliorer sur ces deux objets, puis à mesurer sur le Raspberry Pi. » Note secondaire : « Mesures sur un processeur
i5 de 8e génération, sans carte graphique. » Liens : « Ouvrir le notebook d'évaluation », « Voir les figures ».

**Décision.** Titre de bloc « Les règles décident, le modèle écrit. » Phrase : « Laissé seul, un petit modèle de
langage décide mal. L'équipe a donc séparé les rôles : des règles écrites décident s'il faut alerter, le modèle rédige
le message. » Deux tableaux à filets verticaux, l'un sous l'autre :

*Le modèle décide seul (18 scénarios, 3 répétitions)*

| Modèle | Décisions justes | JSON valide | Latence médiane |
|--------|------------------|-------------|-----------------|
| Phi-4 Mini | 38,9 % | 94,4 % | 925 ms |
| Qwen3 4B | 38,9 % | 100 % | 563 ms |
| Ministral 3B | 22,2 % | 61,1 % | 647 ms |

*Les règles décident, le modèle rédige (12 alertes)*

| Modèle | Messages conformes | Formulations interdites | Latence médiane |
|--------|--------------------|-------------------------|-----------------|
| Phi-4 Mini | 100 % | 0 % | 665 ms |
| Qwen3 4B | 100 % | 0 % | 798 ms |
| Ministral 3B | 50 % | 25 % | 841 ms |

Ligne mise en avant, filet gauche `#FFC233` : « Ministral 3B a écrit « N'oubliez pas vos clés » : c'est l'affirmation
d'un oubli que le sujet interdit. Candidat provisoire : Phi-4 Mini. » Note : « Scénarios synthétiques, notifications
simulées. Les deux protocoles ne se comparent pas entre eux. » Lien « Lire le bilan de l'équipe ».

**Data.** Titre de bloc « Le langage commun et la mémoire. » Trois lignes à filets :
« Contrat d'interface 0.1.0 : sept messages, un schéma JSON qui refuse tout champ inconnu, un exemple de chaîne
complète. » « Historique SQLite : chaque événement relié à son image, son contexte, ses détections, sa décision et la
réponse de l'utilisateur ; une correction garde la valeur d'origine. » « Jeu de scénarios : photos de départs prises
par l'équipe, déposées sur le Drive ; agenda simulé de 69 rendez-vous. » Liens vers le schéma, le module SQLite, le
dossier Drive.

### 5.7 Application mobile (`/application`)

Tête : surtitre « 06 · APPLICATION MOBILE », titre « L'alerte, jusque dans la main. », introduction « Treize écrans,
quatre parcours. L'application reçoit la décision, invite à vérifier, garde l'historique et laisse l'utilisateur
maîtriser sa collecte. »

Volet à quatre positions, une par parcours (planches de `Application mobile/Écrans/Planches/`) :

| Position | Écrans |
|----------|--------|
| « L'entrée » | 01 Bienvenue, 02 Consentement, 03 Relier le boîtier |
| « Tous les jours » | 04 Accueil, 05 Notification, 06 Alertes, 07 Détail d'une alerte |
| « Comprendre et garder la main » | 08 Historique, 09 Demander à LIFEWISE, 10 Réglages, 11 Collecte en pause |
| « La démonstration » | 12 Laboratoire vision, 13 Caméra du boîtier |

Chaque écran dans un cadre de téléphone (§6, `CadreTelephone`, 280 px de large à 1440 px), en rangée défilante
horizontale si besoin, avec dessous son numéro et son nom (texte secondaire) et une phrase (« Ce qu'on y fait »).
Clic : visionneuse plein écran, flèches pour passer d'un écran à l'autre dans tout l'ensemble des treize.

Sous le volet, « Ce qui est prouvé », trois lignes : « Construite avec Expo (React Native) : elle s'ouvre sur un
téléphone avec Expo Go. » « 148 tests automatiques écrits : types, linter et tests au vert au dernier passage. » « Mode
démonstration : elle joue le scénario pilote sans serveur, en attendant l'API du backend. » Lien « Voir le code ».

### 5.8 Avancement (`/avancement`)

Tête : surtitre « 07 · AVANCEMENT », titre « Où en est le projet. », introduction « État au 10 décembre 2026. Le
calendrier vient du cadrage du 21/11 ; les états viennent du dépôt, du Drive et des équipes. »

**Bloc 1, le calendrier.** Une frise de six colonnes (Avant S1, S1, S2, S3, S4, Fin), la semaine en cours marquée par
un trait vertical `#F4F4F2` et le libellé « Cette semaine ». Une ligne par sous-équipe, les numéros de tâches placés
dans leur semaine, chacun coloré par son état (point 8 px avant le numéro). Filets verticaux continus entre les
colonnes.

**Bloc 2, les livrables.** Tableau à filets verticaux : livrable, sous-équipe, échéance, état (pastille). Les douze
livrables du guide p. 49.

**Bloc 3, difficultés et suite.** Deux colonnes séparées par un filet : « Difficultés » et « Prochaines étapes », une
liste sobre chacune, tirée du fichier de contenu.

### 5.9 Ressources (`/ressources`)

Tête : surtitre « 08 · RESSOURCES », titre « Tout, en un clic. », introduction « Chaque livrable du projet, à sa
dernière version. »

Une seule carte, une ligne par ressource, regroupées par surtitre : « PRÉSENTER », « DOCUMENTER », « CONSTRUIRE ».

| Groupe | Ressource | Lien |
|--------|-----------|------|
| Présenter | Vidéo de présentation (1 min 55) | `/medias/lifewise-presentation-v2.mp4` |
| Présenter | Guide du projet (Canva, 58 pages) | lien de lecture Canva |
| Présenter | Charte graphique (PDF, 5 pages) | `/medias/lifewise-charte.pdf` |
| Présenter | Logo et son usage (PDF) | `/medias/lifewise-logo-usage.pdf` |
| Documenter | Rapport LaTeX (PDF, dernière compilation) | `/medias/lifewise-rapport.pdf` |
| Documenter | Missions des sous-équipes (PDF) | `/medias/lifewise-missions.pdf` |
| Documenter | Contrat d'interface | GitHub, branche `zakaria-tahiri` |
| Documenter | Drive du groupe | dossier Drive LIFEWISE |
| Construire | Dépôt GitHub | `github.com/Kaaramo/lifewise` |
| Construire | Notebooks de la Vision | GitHub, branche `bachirou-konate`, `03-vision/code/` |
| Construire | Bilan de la Décision | GitHub, branche `adnane-qassiri` |
| Construire | Code de l'application mobile | GitHub, branche `karamo-sylla`, `06-application-mobile/code/` |

Ligne de ressource (§6, `LigneLien`) : icône Lucide 20 px `#8B8F96` (Play, Presentation, Palette, FileText, Users,
Braces, FolderOpen, Github, NotebookPen, Smartphone), titre de ligne, description secondaire, et à droite le type
(« PDF », « Canva », « GitHub », « Drive », « Vidéo ») puis `ArrowUpRight`. Lien externe : nouvel onglet,
`rel="noopener noreferrer"`. Le seul lien orange de la page : la vidéo.

---

## 6. Composants réutilisables

| # | Composant | Fichier | Description |
|---|-----------|---------|-------------|
| 1 | `Coque` | `components/coque/coque.tsx` | Menu latéral (ordinateur), barre du haut et feuille de menu (téléphone) |
| 2 | `TetePage` | `components/tete-page.tsx` | Surtitre, titre de page, introduction |
| 3 | `Surtitre` | `components/surtitre.tsx` | Barlow Condensed 12 px, capitales, +1,7 px |
| 4 | `PastilleEtat` | `components/pastille-etat.tsx` | Point 8 px et libellé de l'état (§5.0), hauteur 26 px, filet 1 px de la couleur à 40 % |
| 5 | `AnneauAvancement` | `components/anneau-avancement.tsx` | SVG : piste `#121315`, arc `#2BD67B` pour les tâches faites puis `#FFC233` pour celles en cours, chiffre au centre ; tailles 40, 48, 96 |
| 6 | `LecteurVideo` | `components/lecteur-video.tsx` | `<video>` avec affiche, bouton lecture rond 64 px `#F4F4F2` à 90 %, contrôles natifs après le premier clic, `preload="metadata"` |
| 7 | `CadreTelephone` | `components/cadre-telephone.tsx` | Image d'écran dans un cadre arrondi (rayon 36 px, filet 1 px `#2A2C30`), ratio 1170 × 2532 |
| 8 | `Visionneuse` | `components/visionneuse.tsx` | Plein écran `#0A0A0B` à 96 %, image centrée, flèches, Échap pour fermer, focus piégé tant qu'elle est ouverte |
| 9 | `Volet` | `components/volet.tsx` | Contrôle segmenté en pilules (hauteur 40 px, fond `#17181A`, position active `#F4F4F2` texte `#0A0A0B`), rôle `tablist` |
| 10 | `LigneLien` | `components/ligne-lien.tsx` | Ligne de ressource cliquable (§5.9) |
| 11 | `Tableau` | `components/tableau.tsx` | Tableau à filets verticaux continus, en-têtes en surtitre, défilement horizontal sous 768 px |
| 12 | `MiseEnAvant` | `components/mise-en-avant.tsx` | Paragraphe avec filet gauche 3 px (blanc ou jaune) |
| 13 | `Apparition` | `components/apparition.tsx` | Fondu et montée au premier affichage dans l'écran (§12) |

---

## 7. Le fichier de contenu

Tout ce que le site affiche, hors textes fixes des pages, vient de `src/contenu/`. Les pages n'écrivent aucune donnée
en dur. Un fichier par sujet :

| Fichier | Contenu |
|---------|---------|
| `projet.ts` | Chiffres clés, date de l'état, liens de ressources |
| `equipes.ts` | Six sous-équipes, membres, tâches et leur état, contributions |
| `chaine.ts` | Sept maillons, leur état et leur preuve |
| `resultats.ts` | Tableaux de la Vision, de la Décision, lignes de la Data |
| `application.ts` | Treize écrans, leur parcours et leur phrase |
| `avancement.ts` | Livrables, difficultés, prochaines étapes, journal des avancées |

Chaque fichier exporte des données typées, validées au chargement par le schéma du §9. Une donnée invalide arrête le
serveur de développement avec un message qui nomme le fichier et le champ : on ne publie jamais un site qui affiche une
donnée fausse en silence.

**États initiaux proposés** (relevés le 07/12, à confirmer par Karamo avant la remise) :

| Sous-équipe | Fait | En cours | À faire | À confirmer |
|-------------|------|----------|---------|-------------|
| 1. IoT et matériel | | | | 1.1 à 1.8 |
| 2. Data | 2.3, 2.4, 2.5, 2.6 | 2.1 (contrat non validé), 2.2 (photos sans annotations) | 2.7, 2.8 | |
| 3. Vision | 3.1, 3.2, 3.3 | 3.4 (piste provisoire) | 3.5, 3.6, 3.7 | |
| 4. Décision et backend | 4.1, 4.2, 4.3 | 4.4 (chaîne locale, notifications simulées) | 4.5 à 4.8 | |
| 5. Application web | | 5.1 (ce tableau de bord) | 5.2 à 5.6 | |
| 6. Mobile et coordination | 6.1, 6.2, 6.4, 6.5 | 6.3, 6.6 (mode démo), 6.8 | 6.7 | |

---

## 8. Médias

| Média | Source | Format servi |
|-------|--------|--------------|
| Vidéo v2 | `Video/LIFEWISE Présentation v2.mp4` (21,7 Mo) | Copie telle quelle, `lifewise-presentation-v2.mp4` |
| Affiche de la vidéo | Image à 0:04 de la vidéo | WebP 1920 px |
| Visuels des scénarios | `Visuels/LIFEWISE Scénario global.png`, `... pilote.png` (3840 × 2160) | WebP 2400 px, qualité 82 |
| Treize écrans | `Application mobile/Écrans/*.png` (1170 × 2532) | WebP 780 px de large |
| Figures Vision | branche `bachirou-konate`, `03-vision/documents/evaluation/figures/` | PNG d'origine, sauf `4_yolo_world_boites.png` (6 Mo) réduit en WebP 2000 px |
| Photos des membres | Drive, « 01 Photos des membres » | WebP 192 × 192, recadrées au visage ; initiales si absentes |
| PDF | Charte, page d'usage du logo, missions, rapport | Copies telles quelles |
| Logo | `Marque/Logo/SVG/horizontal-couleur-sur-noir.svg`, `symbole-couleur-sur-noir.svg` | SVG en ligne |

Le script `outils/copier-medias.mjs` refait toutes ces copies d'une commande ; les fichiers produits sont versionnés
dans `public/medias/` sauf la vidéo (trop lourde pour Git : copiée localement, ignorée par Git, voir §11).

---

## 9. Schémas Zod du contenu

```typescript
// src/contenu/schemas.ts
import { z } from 'zod';

export const etatSchema = z.enum(['fait', 'en_cours', 'a_faire', 'a_confirmer'], {
  error: "État inconnu : utiliser fait, en_cours, a_faire ou a_confirmer.",
});

export const lienSchema = z.strictObject({
  libelle: z.string().min(1, 'Libellé de lien vide.'),
  url: z.string().refine((u) => u.startsWith('/') || u.startsWith('https://'), {
    error: 'Un lien est interne (/...) ou en https.',
  }),
});

export const tacheSchema = z.strictObject({
  numero: z.string().regex(/^[1-6]\.[1-9]$/, { error: 'Numéro de tâche attendu : 2.4, 3.1...' }),
  libelle: z.string().min(1),
  semaine: z.enum(['avant', 'S1', 'S2', 'S3', 'S4', 'fin', 'demande']),
  etat: etatSchema,
});

export const membreSchema = z.strictObject({
  nom: z.string().min(1),
  referent: z.boolean(),
  photo: z.string().startsWith('/medias/membres/').nullable(),
  branche: z.string().nullable(),
  commits: z.number().int().min(0).nullable(), // null : travail hors dépôt
  contribution: z.string().min(1, 'Chaque membre a une contribution écrite, même courte.'),
});

export const sousEquipeSchema = z.strictObject({
  numero: z.number().int().min(1).max(6),
  nom: z.string().min(1),
  mission: z.string().min(1),
  membres: z.array(membreSchema).min(1),
  taches: z.array(tacheSchema).min(1),
});

export const maillonSchema = z.strictObject({
  numero: z.number().int().min(1).max(7),
  nom: z.string().min(1),
  produit: z.string().min(1),
  equipes: z.array(z.number().int().min(1).max(6)).min(1),
  etat: etatSchema,
  preuve: z.string().min(1).max(110, { error: 'Preuve trop longue : une phrase de 110 caractères au plus.' }),
});

export const avanceeSchema = z.strictObject({
  date: z.iso.date(),
  personne: z.string().min(1),
  quoi: z.string().min(1).max(140),
  lien: lienSchema.optional(),
});

export const ecranSchema = z.strictObject({
  numero: z.number().int().min(1).max(13),
  nom: z.string().min(1),
  parcours: z.enum(['entree', 'quotidien', 'maitrise', 'demonstration']),
  image: z.string().startsWith('/medias/ecrans/'),
  phrase: z.string().min(1).max(120),
});

export const livrableSchema = z.strictObject({
  nom: z.string().min(1),
  equipe: z.string().min(1),
  echeance: z.string().min(1),
  etat: etatSchema,
});
```

Règle supplémentaire vérifiée au chargement : la somme des membres vaut 12, chaque tâche citée par un maillon existe,
chaque image référencée existe dans `public/medias/`.

---

## 10. Données et confidentialité

| Aspect | Mesure |
|--------|--------|
| Hébergement | Site statique, lancé sur l'ordinateur de Karamo pour la séance. Aucune mise en ligne sans l'accord écrit de Karamo |
| Photos des membres | Affichées seulement si la photo est dans le Drive du groupe, où chacun l'a déposée. Sur un site en ligne, elles demanderaient l'accord de chacun |
| Indexation | `<meta name="robots" content="noindex, nofollow">` sur toutes les pages |
| Secrets | Aucun : pas de clé, pas de serveur, pas de formulaire |
| Liens externes | `target="_blank"` et `rel="noopener noreferrer"` |
| Ton | Aucun état d'équipe en rouge, aucune phrase qui juge un membre |

---

## 11. Vidéo et Git

La vidéo (21,7 Mo) n'entre pas dans le dépôt : `public/medias/lifewise-presentation-v2.mp4` est dans `.gitignore`, et
le script de copie la recrée. Le README le dit. Si le site part en ligne un jour, la vidéo sera servie depuis
l'hébergement, pas depuis Git.

---

## 12. Animations et transitions

| Élément | Animation |
|---------|-----------|
| Changement d'onglet | Fondu du contenu 0 → 1, 240 ms, `cubic-bezier(0.2, 0, 0, 1)` ; le menu ne bouge pas |
| Repère de l'onglet actif | Glisse d'une entrée à l'autre, 280 ms, même courbe (élément partagé) |
| Blocs d'une page | Fondu et montée de 12 px au premier passage dans l'écran, 420 ms, décalage 60 ms entre éléments d'une liste, seuil 20 % |
| Anneaux d'avancement | Tracé de 0 à la valeur, 900 ms, `cubic-bezier(0.2, 0, 0, 1)`, au premier passage dans l'écran ; le chiffre compte en même temps |
| Grands chiffres | Comptent de 0 à la valeur, 900 ms |
| Ligne de sous-équipe | Hauteur animée, 280 ms ; chevron tourne de 180° |
| Volet | La pilule active glisse, 240 ms ; le contenu fond en 200 ms |
| Visionneuse | Ouverture : fondu 200 ms et image de 0,96 à 1 ; fermeture inverse en 160 ms |
| Feuille de menu (téléphone) | Fondu 200 ms, entrées en montée de 8 px décalées de 30 ms |
| Survol d'une ligne | Fond en 120 ms |

`prefers-reduced-motion: reduce` : plus de montée, de glissement ni de comptage ; les valeurs sont posées d'emblée,
seuls les fondus restent, à 120 ms.

---

## 13. Tailles d'écran

| Plage | Comportement |
|-------|--------------|
| Ordinateur ≥ 1280 px | Menu latéral 264 px, contenu 1120 px au plus, colonnes comme décrit, titre de page 64 px |
| Petit ordinateur 1024 à 1279 px | Menu latéral 232 px, marges 40 px, chiffres clés sur une ligne |
| Tablette 768 à 1023 px | Barre du haut et feuille de menu, contenu pleine largeur, marges 32 px, ouverture en une colonne |
| Téléphone < 768 px | Marges 20 px, titre de page 40 px, chiffres clés en 2 × 2, tableaux défilants horizontalement avec la première colonne fixe, écrans du téléphone en rangée défilante (240 px) |

La relecture de rendu commence à 1440 × 900 (projection en séance), puis 390 × 844 (le professeur sur son téléphone).

---

## 14. Stack retenue

| Technologie | Usage |
|-------------|-------|
| Next.js (App Router), export statique | Huit routes, site sans serveur |
| TypeScript strict | Tout le code |
| Tailwind CSS | Styles, thème tiré des jetons du §5.0 |
| motion (motion.dev) | Animations du §12 |
| lucide-react | Icônes |
| Zod | Validation du contenu au chargement |
| `next/font/google` | Figtree, Barlow, Barlow Condensed |
| sharp (outil seulement) | Conversion des médias en WebP dans le script de copie |

Les versions se fixent au plan, après lecture de la documentation à jour. Aucune construction (`next build`) sans la
demande de Karamo : on développe et on relit avec `next dev`.

**Vérification.** Projet académique : pas de suite de tests. La preuve est le rendu réel, capturé onglet par onglet à
1440 × 900 et à 390 × 844, relu contre cette SPEC, plus le chargement du contenu sans erreur de schéma.

---

## 15. Arborescence fichiers

```
05-application-web/code/
├── README.md
├── next.config.ts                  ← output: 'export', images non optimisées
├── outils/
│   └── copier-medias.mjs
├── public/medias/
│   ├── ecrans/                     ← 01-bienvenue.webp ... 13-camera-du-boitier.webp
│   ├── membres/                    ← prenom-nom.webp
│   ├── resultats/                  ← figures Vision
│   ├── scenarios/                  ← global.webp, pilote.webp
│   ├── lifewise-presentation-v2.mp4 (ignorée par Git)
│   ├── affiche-video.webp
│   └── *.pdf
└── src/
    ├── app/
    │   ├── layout.tsx              ← polices, coque, métadonnées, noindex
    │   ├── page.tsx                ← 01 Vue d'ensemble
    │   ├── projet/page.tsx
    │   ├── architecture/page.tsx
    │   ├── equipes/page.tsx
    │   ├── resultats/page.tsx
    │   ├── application/page.tsx
    │   ├── avancement/page.tsx
    │   └── ressources/page.tsx
    ├── components/
    │   ├── coque/coque.tsx, menu-lateral.tsx, barre-haut.tsx, feuille-menu.tsx
    │   ├── tete-page.tsx, surtitre.tsx, pastille-etat.tsx, anneau-avancement.tsx
    │   ├── lecteur-video.tsx, cadre-telephone.tsx, visionneuse.tsx, volet.tsx
    │   ├── ligne-lien.tsx, tableau.tsx, mise-en-avant.tsx, apparition.tsx
    │   └── logo.tsx
    ├── contenu/
    │   ├── schemas.ts
    │   ├── projet.ts, equipes.ts, chaine.ts, resultats.ts, application.ts, avancement.ts
    │   └── index.ts                ← valide tout et exporte
    └── styles/globals.css
```

---

## 16. Configuration

Aucune variable d'environnement. Les liens externes (Canva, Drive, GitHub) sont dans `src/contenu/projet.ts`.

---

## 17. Critères d'acceptation

### 17.1 Coque
- [ ] Menu latéral 264 px à 1440 px, huit entrées numérotées 01 à 08, repère orange sur l'onglet actif
- [ ] Barre du haut et feuille de menu sous 1024 px ; Échap et la croix ferment la feuille
- [ ] Chaque onglet a son adresse ; ouvrir `/equipes#equipe-3` ouvre la sous-équipe Vision
- [ ] Logo horizontal tracé depuis le SVG de la marque, sans retouche
- [ ] Bas du menu : « État au 10 décembre 2026 »

### 17.2 Vue d'ensemble
- [ ] Titre « Au bon moment, sans qu'on le demande. »
- [ ] La vidéo se lit sur place, son affiche est visible avant la lecture
- [ ] Quatre chiffres clés séparés par des filets, comptage animé
- [ ] Sept maillons, chacun avec équipe, preuve, état et anneau
- [ ] Six dernières avancées, chacune avec date, personne et lien

### 17.3 Le projet et l'architecture
- [ ] Cinq objectifs numérotés, ligne du semestre mise en avant
- [ ] Volet des deux scénarios, visuels 4K réduits, visionneuse au clic
- [ ] Principe d'alerte mis en avant (filet jaune)
- [ ] Chaîne en sept étapes, horizontale à 1440 px, verticale sous 1024 px
- [ ] Tableau des sept messages à filets verticaux continus

### 17.4 Équipes
- [ ] Six lignes, une ouverte à la fois, anneau et « n sur m tâches » sur chacune
- [ ] Chaque membre : photo ou initiales, rôle, contribution, commits ou « Travail hors dépôt », lien vers sa branche
- [ ] IoT en « À confirmer », sans aucune formulation négative
- [ ] Douze membres au total (vérifié au chargement)

### 17.5 Résultats
- [ ] Volet Vision, Décision, Data ; la position se garde dans l'adresse
- [ ] Les chiffres affichés sont identiques à ceux des fichiers des équipes (`metriques.csv`, `BILAN_S2.md`)
- [ ] Figure « Temps contre justesse » visible et agrandissable
- [ ] Mention de la formulation interdite de Ministral 3B

### 17.6 Application mobile
- [ ] Quatre parcours, treize écrans dans des cadres de téléphone
- [ ] Visionneuse qui parcourt les treize écrans dans l'ordre
- [ ] « Ce qui est prouvé » en trois lignes

### 17.7 Avancement et ressources
- [ ] Frise S1 à S4 avec « Cette semaine », tâches colorées par état
- [ ] Douze livrables avec leur état
- [ ] Douze ressources, chaque lien ouvre la bonne pièce (vérifié un par un)
- [ ] La vidéo et les PDF s'ouvrent depuis le site, hors connexion

### 17.8 Qualité
- [ ] Seules les couleurs du §5.0 ; orange limité au repère actif et à un lien par page
- [ ] Aucune carte dans une carte, aucune ombre, aucun dégradé
- [ ] Aucun texte sous 12 px ; tous les textes en français, sans tiret cadratin
- [ ] Aucun onglet au-delà de 1 800 px de contenu à 1440 × 900
- [ ] Navigation complète au clavier, focus visible, visionneuse au focus piégé
- [ ] `prefers-reduced-motion` respecté
- [ ] Contenu validé par Zod sans erreur
- [ ] Rendu capturé et relu pour les huit onglets, à 1440 × 900 et à 390 × 844

---

## 18. Hors scope

| Élément | Raison | Prévu en |
|---------|--------|----------|
| Tableau de bord utilisateur (historique, indicateurs, réglages du produit) | Mission 5.3 à 5.5, demande l'API du backend | Après l'API |
| Démo jouable de l'application dans un cadre de téléphone | Demande un export web de l'application (une construction) | Sur décision de Karamo |
| Mise en ligne | Accord écrit de Karamo, et accord des membres pour leurs photos | Sur décision de Karamo |
| Lecture automatique du dépôt GitHub (commits, branches) | Le contenu est relu à la main, c'est voulu | Non prévu |
| Version anglaise | Le module et le jury sont francophones | Non prévu |

---

## 19. Dépendances à installer

Fixées au plan d'implémentation, après lecture de la documentation à jour : `next`, `react`, `react-dom`,
`tailwindcss`, `motion`, `lucide-react`, `zod`, et `sharp` pour le script de copie.

---

## 20. Références

- **Sujet** : `Projets Aghzout/LIFEWISE.docx`, sections 2 et 4
- **Cadrage** : `Cadrage LIFEWISE.md` (pôles, chaîne, planning)
- **Missions** : `docs/equipes/` et `Équipes/LIFEWISE Missions des sous-équipes.pdf`
- **Guide du projet** : Canva, 58 pages (textes des parties 1, 2, 3 et 6 repris)
- **État des lieux** : `État des lieux au 07-12.md` (espace de coordination)
- **Charte** : `Marque/Charte/LIFEWISE_Charte_graphique.pdf`, `Marque/Direction de marque.md`
- **Résultats des équipes** : branches `bachirou-konate` (`03-vision/documents/evaluation/`), `adnane-qassiri`
  (`04-decision-backend/documents/BILAN_S2.md`), `zakaria-tahiri` (`docs/contrat-interface.md`)
- **User Stories** : `USER-STORIES-Tableau-de-bord.md`

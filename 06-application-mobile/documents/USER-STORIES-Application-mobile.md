# USER STORIES : Application mobile LIFEWISE

**LIFEWISE, module Computer Vision BDAI3**
**6 décembre 2026**
**Document compagnon :** `SPEC-Application-mobile.md`

---

## PRÉAMBULE : LE MATIN D'OMAR

Omar a 26 ans. Il est ingénieur dans un bureau d'études de Tétouan et habite un deux-pièces près de l'avenue
Mohammed V. Il part chaque matin vers 8 h 30, souvent la tête déjà dans sa première réunion. Deux fois ce mois-ci, il
est arrivé au guichet sans son portefeuille. Une fois, il a fait demi-tour au bout de la rue pour ses clés.

Il n'a rien contre les assistants vocaux, mais aucun ne l'a jamais arrêté sur le pas de la porte : il faudrait penser
à leur demander quelque chose, et c'est justement ce qu'il oublie. Ce qu'il voudrait, c'est qu'on le prévienne au bon
moment, sans qu'il ait à le demander, et sans qu'une caméra chez lui envoie ses images on ne sait où.

Un petit boîtier est posé sur la console de l'entrée, face à la porte. Ce document raconte ce que vit Omar avec
l'application, depuis le premier lancement jusqu'au lundi matin où son téléphone vibre au moment où il pose la main
sur la poignée.

Une dernière partie suit Salma, de l'équipe LIFEWISE, le jour où elle montre le projet au jury avec deux téléphones et
un plateau posé sur la table. Omar et Salma sont des personnes inventées.

---

## EPIC 1 : L'ARRIVÉE

Omar installe l'application un dimanche soir. Il veut comprendre ce qui va être observé avant que quoi que ce soit ne
démarre, puis relier son téléphone au boîtier sans lire de notice.

---

### US-M01 : Choisir le rôle de ce téléphone

**En tant que** Omar, qui ouvre l'application pour la première fois

**Je veux** dire si ce téléphone est le mien ou s'il remplace la caméra du boîtier

**Afin de** que l'application me montre le bon parcours.

**Scénario :**

Omar ouvre LIFEWISE. L'écran est noir, le symbole orange en anneau incomplet au centre, entouré de deux cercles très
fins. Dessous : « Au bon moment, sans qu'on le demande. » Il lit la phrase suivante, qui dit simplement ce que fait le
produit. Sous « CE TÉLÉPHONE SERA », deux cartes : « Mon téléphone » est déjà cochée. Il hésite une seconde sur « La
caméra du boîtier », comprend que c'est pour un téléphone posé face à la porte, et laisse son choix. Il appuie sur
« Continuer ». Il pense : « D'accord, c'est mon téléphone à moi, pas celui de l'entrée. »

**Critères d'acceptation :**

- Au premier lancement, l'écran Bienvenue s'affiche avant tout autre
- « Mon téléphone » est sélectionné par défaut
- Une seule carte peut être sélectionnée ; le bord de la carte choisie passe en `#F4F4F2`
- « Continuer » avec « Mon téléphone » mène au consentement ; avec « La caméra du boîtier », à la liaison en rôle caméra
- Le rôle est conservé si l'application est fermée puis rouverte

---

### US-M02 : Activer chaque capteur un par un

**En tant que** Omar, prudent avec une caméra chez lui

**Je veux** voir chaque capteur séparément et décider pour chacun

**Afin de** savoir exactement ce qui est observé, et l'avoir accepté.

**Scénario :**

« ÉTAPE 1 SUR 2 », la piste en haut, sur toute la largeur. Titre : « Ce que LIFEWISE peut observer ». Juste dessous :
« Rien ne démarre sans votre accord. » Quatre lignes. « Caméra de l'entrée », avec la phrase qui le rassure le plus :
« Les images sont analysées sur le boîtier et n'en sortent pas. » « Porte et mouvement : pour savoir que vous partez. »
« Agenda du téléphone : pour rappeler l'objet utile à un rendez-vous. » La dernière, « Habitudes de la semaine », est
éteinte. Omar la laisse comme ça pour l'instant. Il pense : « Je verrai plus tard si je veux des statistiques. »

**Critères d'acceptation :**

- Quatre interrupteurs indépendants ; « Habitudes de la semaine » est désactivé par défaut
- Les textes des quatre lignes sont ceux du §5.2 de la SPEC
- L'accès à l'agenda déclenche la demande de permission système au moment de valider ; un refus n'empêche pas de continuer
- Les choix sont enregistrés avec leur date et envoyés au serveur après la liaison
- Si la caméra est désactivée, l'accueil affichera « La caméra est coupée » au lieu de l'anneau

---

### US-M03 : Choisir combien de temps les images sont gardées

**En tant que** Omar

**Je veux** choisir si le boîtier garde les images, et combien de temps

**Afin de** limiter ce qui est conservé chez moi.

**Scénario :**

Sous les interrupteurs, « CONSERVER LES IMAGES » et trois choix : « Jamais », « 24 heures », « 7 jours ». « Jamais »
est déjà en blanc. Omar n'y touche pas. Il appuie sur « J'accepte et je continue ».

**Critères d'acceptation :**

- « Jamais » est le choix par défaut
- Un seul choix actif à la fois (fond `#F4F4F2`, texte `#0A0A0B`)
- La valeur est envoyée au serveur dans les réglages et modifiable ensuite dans Réglages > Données

---

### US-M04 : Relier le téléphone au boîtier par un code

**En tant que** Omar, devant son boîtier allumé

**Je veux** taper le code affiché sur le boîtier

**Afin de** que les rappels arrivent sur mon téléphone, et sur aucun autre.

**Scénario :**

« ÉTAPE 2 SUR 2 ». « Relions le téléphone à votre boîtier ». Pendant une seconde, une carte grise pulse avec « Recherche
du boîtier sur le réseau… », puis la carte se remplit : « Boîtier de l'entrée », « Adresse 192.168.1.24 », pastille
verte « PRÊT ». Le clavier numérique s'ouvre sur la première case. Omar lit 482913 sur le petit écran du boîtier et le
tape ; chaque chiffre saute dans sa case. Le bouton orange « Relier ce boîtier » s'allume. Il appuie, le bouton tourne
une demi-seconde, et il arrive sur l'accueil. Le téléphone lui demande s'il accepte les notifications ; il accepte.

**Critères d'acceptation :**

- La recherche dure au plus 5 s avant d'afficher le boîtier ou l'absence de boîtier
- Le code accepte la saisie case par case et le collage ; seuls les chiffres sont acceptés
- Le bouton reste désactivé tant que les six chiffres ne sont pas saisis
- Code refusé : cases bordées de rouge, « Ce code ne correspond pas. Vérifiez l'écran du boîtier. », cases vidées
- Succès : jeton stocké chiffré, consentements envoyés, permission de notification demandée, arrivée sur l'accueil
- Le retour système depuis l'accueil ne ramène plus aux écrans d'entrée

---

### US-M05 : Saisir l'adresse du boîtier à la main

**En tant que** Omar, dont le boîtier n'apparaît pas

**Je veux** taper l'adresse du boîtier moi-même

**Afin de** me relier même si la recherche automatique échoue.

**Scénario :**

Un autre soir, chez ses parents, le boîtier n'est pas trouvé : « Aucun boîtier trouvé sur ce réseau. » Omar appuie sur
« Saisir l'adresse à la main », tape « http://192.168.0.31:8000 » lue sur l'écran du boîtier. La carte se remplit, il
tape le code et continue comme d'habitude. S'il avait tapé « 192.168.0 », le message « Adresse invalide. Exemple :
http://192.168.1.24:8000 » l'aurait arrêté avant tout appel.

**Critères d'acceptation :**

- Après 5 s sans boîtier, le message « Aucun boîtier trouvé sur ce réseau. » remplace la carte
- Le champ d'adresse valide le format avant l'appel, avec le message exact de la SPEC
- Une adresse valide mais muette affiche « Le boîtier ne répond pas. Vérifiez qu'il est allumé et sur le même Wi‑Fi. » et « Réessayer »
- L'adresse retenue est mémorisée pour les lancements suivants

---

## EPIC 2 : LE DÉPART

Lundi, 8 h 31. Omar a un rendez-vous à la banque à 10 h pour ouvrir un compte épargne. Il prend son sac, ses clés,
son téléphone. Le portefeuille est resté sur la table de la cuisine.

---

### US-M06 : Voir avant de partir quels objets la caméra a vus

**En tant que** Omar, la main sur la poignée

**Je veux** voir d'un coup d'œil ce que la caméra a repéré

**Afin de** vérifier avant de fermer la porte.

**Scénario :**

Omar ouvre l'application en mettant ses chaussures. « DÉPART DÉTECTÉ À 08:31 », « Avant de partir ». Au centre, le
grand « 2/3 » dans l'anneau : deux arcs rouges, le troisième éteint. Dessous : « Le portefeuille n'apparaît pas dans
le champ. » La liste confirme : Téléphone, « VU » ; Clés, « VU » ; Portefeuille, « NON REPÉRÉ ». En bas, la carte
« DANS VOTRE AGENDA », « Rendez-vous à la banque », 10:00. Il pense : « La banque. Sans portefeuille, ça ne sert à
rien d'y aller. »

**Critères d'acceptation :**

- L'anneau compte un arc par objet suivi, allumé si l'objet est vu
- Les arcs allumés prennent la couleur de l'objet le moins sûr ; les arcs éteints sont `#2A2C30`
- La phrase d'état suit le tableau du §5.4 de la SPEC (un objet, plusieurs, tous vus, aucun départ, image inexploitable)
- Chaque état est écrit en toutes lettres à côté de son point de couleur
- La carte agenda n'apparaît que si un rendez-vous du jour est connu
- Au chargement, des squelettes occupent la place de l'anneau et des lignes

---

### US-M07 : Savoir en permanence si la caméra regarde

**En tant que** Omar, qui veut garder la main

**Je veux** voir sur l'accueil si la caméra est active, en pause, arrêtée ou injoignable

**Afin de** ne jamais être observé sans le savoir, ni croire à tort que la caméra veille.

**Scénario :**

En haut à droite de l'accueil, une pastille : un point vert qui respire lentement et « La caméra regarde l'entrée ».
Le soir où Omar reçoit des amis, il l'a mise en pause : la pastille dit « En pause jusqu'à 18:00 », point jaune fixe.
Le jour où le boîtier a été débranché pour le ménage, elle dit « Boîtier injoignable », point rouge.

**Critères d'acceptation :**

- Quatre états, avec leurs points et textes exacts du §5.4 de la SPEC
- Seul l'état « actif » est animé ; l'animation se coupe avec « Réduire les animations »
- La pastille change en moins de 3 s après un changement côté serveur, écran ouvert
- Un appui sur la pastille ouvre l'écran de pause

---

### US-M08 : Recevoir l'alerte au moment du départ

**En tant que** Omar, téléphone dans la poche

**Je veux** que le téléphone vibre avec un message clair dès que le départ est détecté

**Afin de** vérifier avant de fermer la porte, sans avoir ouvert l'application.

**Scénario :**

08:31. La porte s'ouvre, la caméra a vu deux objets sur trois, le backend a croisé avec le rendez-vous. Deux secondes
plus tard, le téléphone vibre. Sur l'écran : « LIFEWISE, maintenant. Pensez à vérifier votre portefeuille. Rendez-vous
à 10:00. Il n'apparaît pas dans le champ de la caméra. » Trois boutons sous le message. Omar ne se sent pas accusé : on
lui dit ce que la caméra a vu, pas qu'il a oublié quelque chose.

**Critères d'acceptation :**

- Une décision `alert: true` nouvelle produit une notification locale de la catégorie `alerte_depart`
- Titre et corps construits comme au §5.5 de la SPEC ; aucun texte ne dit « oublié »
- Une même décision reçue deux fois ne produit qu'une notification
- Un appui sur la notification ouvre le détail de l'alerte, avec les onglets dessous
- Délai entre la réception de la décision par le téléphone et l'affichage : moins de 3 s, application au premier plan

---

### US-M09 : Demander un rappel dans 5 minutes

**En tant que** Omar, qui n'a pas le temps de chercher tout de suite

**Je veux** être relancé dans 5 minutes

**Afin de** ne pas perdre l'information si je suis pressé.

**Scénario :**

Omar est en train de fermer à clé, les mains prises. Il appuie sur « Rappeler dans 5 min » sans ouvrir l'application.
La notification disparaît. À 08:36, elle revient. Cette fois, il remonte chercher le portefeuille.

**Critères d'acceptation :**

- L'action envoie un message `user.response` valide avec `action: "remind_5min"` et le `decision_id` de l'alerte
- L'action fonctionne sans ouvrir l'application quand le système le permet
- Sans réseau, la réponse est mise en file et renvoyée avec le même `id`
- Le rappel est produit par le backend comme une nouvelle décision ; l'application ne le programme pas elle-même
- Depuis le détail, le toast « Rappel prévu à 08:36. » confirme l'heure

---

### US-M10 : Répondre « Je l'ai »

**En tant que** Omar, qui a son portefeuille dans la poche de sa veste

**Je veux** dire que je l'ai

**Afin de** fermer l'alerte et que le système sache que la caméra s'est trompée de champ.

**Scénario :**

Mardi, même alerte, mais le portefeuille est dans la poche intérieure de sa veste. Omar appuie sur « Je l'ai ». Le
soir, dans l'onglet Alertes, la ligne de mardi dit « Vous l'aviez ».

**Critères d'acceptation :**

- L'action envoie `action: "confirm"` (valeur à ajouter au contrat, §10.4 de la SPEC)
- L'alerte est marquée répondue ; ses boutons disparaissent au profit de l'issue
- Toast « C'est noté. » quand la réponse est donnée depuis l'application
- L'objet passe à « Vu » sur l'accueil pour ce départ

---

### US-M11 : Ignorer une alerte

**En tant que** Omar, qui sait qu'il n'a pas besoin de ses clés aujourd'hui (son colocataire reste à la maison)

**Je veux** ignorer l'alerte

**Afin de** la fermer sans être relancé.

**Scénario :**

Jeudi, la caméra hésite sur les clés : la pastille est jaune, « À VÉRIFIER ». Omar appuie sur « Ignorer ». Plus rien
ne vient. Dans l'onglet Alertes : « Pensez à vérifier vos clés », « La caméra hésitait entre les clés et un badge. »,
« Ignorée ».

**Critères d'acceptation :**

- L'action envoie `action: "ignore"`
- Aucun rappel ne suit
- L'issue « Ignorée » et la phrase « Vous avez choisi d'ignorer. » apparaissent dans l'onglet Alertes et l'historique

---

### US-M12 : Comprendre pourquoi l'alerte est partie

**En tant que** Omar, un peu sceptique

**Je veux** voir ce qui a déclenché l'alerte

**Afin de** lui faire confiance, ou la contester.

**Scénario :**

Omar touche la notification. Le détail s'ouvre : pastille « NON REPÉRÉ », « Pensez à vérifier votre portefeuille »,
puis « La caméra ne l'a pas vu au moment du départ. Il est peut-être déjà dans votre sac. » Sous « POURQUOI CE
RAPPEL », une frise : 08:31, « Départ détecté », la porte s'est ouverte ; 08:31, « Image analysée sur le boîtier »,
avec trois petites pastilles, Téléphone et Clés en vert, Portefeuille en rouge ; 10:00, « Rendez-vous à la banque »,
« Le portefeuille vous y sera utile. » Il pense : « C'est logique. Ce n'est pas un gadget qui sonne au hasard. »

**Critères d'acceptation :**

- La frise est construite depuis la décision, ses observations et le rendez-vous lié ; rien n'est inventé si une donnée manque
- Sans rendez-vous lié, la troisième étape n'apparaît pas
- Les trois boutons de réponse sont en bas de l'écran ; une alerte déjà répondue montre son issue à la place
- Aucune image n'est affichée : elle reste sur le boîtier

---

### US-M13 : Corriger ce que la caméra a vu

**En tant que** Omar, dont le portefeuille était bien sur la console, caché derrière la lampe

**Je veux** dire à LIFEWISE qu'il s'est trompé

**Afin de** que les prochains rappels soient plus justes.

**Scénario :**

Dans le détail, Omar touche « Il était dans le champ ? Corriger l'observation ». Une feuille monte : « Qu'est-ce que la
caméra aurait dû voir ? » Pour le portefeuille, il choisit « Il était là ». « Envoyer la correction ». Toast : « Merci,
la correction est enregistrée. »

**Critères d'acceptation :**

- La feuille propose, pour chaque objet suivi, « Il était là » ou « Il n'était pas là »
- L'envoi appelle la route de correction avec l'identifiant de l'observation
- La correction est visible aussi dans l'application web (même route côté serveur)
- En cas d'échec réseau : « Pas de réseau. La réponse partira dès que possible. »

---

### US-M14 : Retrouver toutes mes alertes et leur issue

**En tant que** Omar, le soir dans le tram

**Je veux** voir l'alerte en attente et celles de la semaine

**Afin de** savoir ce que j'ai répondu et ce qui reste ouvert.

**Scénario :**

Onglet Alertes. « UNE ALERTE EN ATTENTE ». La carte de ce matin est en haut, avec ses trois boutons compacts : « Dans
5 min », « Je l'ai », « Ignorer ». Sous « CETTE SEMAINE », jeudi (clés, ignorée), mardi (portefeuille, « Vous
l'aviez »), et lundi 30, « La caméra a repris » après une pause.

**Critères d'acceptation :**

- Le surtitre compte les alertes en attente (« UNE ALERTE », « 2 ALERTES », « AUCUNE ALERTE EN ATTENTE »)
- Les issues suivent le tableau du §5.6 de la SPEC
- Une alerte sans réponse depuis 30 minutes affiche « Sans réponse »
- L'état vide affiche « Aucune alerte cette semaine. »

---

## EPIC 3 : COMPRENDRE SES MATINS

Au bout d'une semaine, Omar se demande à quoi ressemblent vraiment ses départs. Il accepte d'activer les habitudes.

---

### US-M15 : Voir mes sept derniers départs

**En tant que** Omar

**Je veux** voir mes départs de la semaine d'un coup d'œil

**Afin de** repérer mes habitudes.

**Scénario :**

Onglet Historique. Sept petits anneaux en ligne : mardi, mercredi, vendredi en vert, jeudi en jaune, samedi et
dimanche éteints avec « Aucun », lundi en vert avec 08:37. Dessous : « Départ habituel : 8 h 30, du lundi au
vendredi. » Puis les événements de lundi : 08:37 départ avec tous les objets, 08:33 sa réponse « dans 5 min », 08:31
le portefeuille non repéré.

**Critères d'acceptation :**

- Un mini-anneau par jour, à la couleur de l'issue du départ, « Aucun » sans départ
- Le jour courant a son abréviation en `#F4F4F2`
- La phrase d'habitude ne s'affiche qu'à partir de trois départs connus et si les habitudes sont activées
- Les événements sont groupés par jour, heure suspendue à gauche
- L'historique ne remonte pas au-delà de la conservation choisie

---

### US-M16 : Poser une question sur mes départs

**En tant que** Omar, curieux

**Je veux** demander en français comment se sont passés mes départs

**Afin de** recevoir une synthèse claire, qui me dit aussi ce qu'elle ne sait pas.

**Scénario :**

Omar touche « Demander à LIFEWISE » et tape : « Comment se sont passés mes départs cette semaine ? » Trois points
pulsent sous le symbole. Quatre secondes plus tard : « Vous êtes parti cinq fois, vers 8 h 32 en moyenne. Deux départs
ont demandé une vérification. » Un petit graphique place chaque départ autour du repère de 8:30, jeudi en jaune, lundi
en rouge. Puis le détail, et une ligne qui le surprend agréablement : « Certitude moyenne : samedi et dimanche, la
caméra n'a vu aucun départ. Je ne sais pas si vous êtes sorti. » Il pense : « Au moins, il ne fait pas semblant. »

**Critères d'acceptation :**

- La question fait de 3 à 300 caractères ; le bouton d'envoi est désactivé sinon
- L'attente est visible ; au-delà de 20 s : « Je n'ai pas pu répondre à temps. Réessayez dans un instant. » et « Réessayer »
- La réponse affiche toujours une ligne de certitude (sûre, moyenne ou faible) avec sa raison
- Le graphique n'apparaît que si la réponse porte une série
- Les suggestions envoient leur texte comme question
- Sans consentement aux habitudes, le champ est désactivé avec « Les synthèses demandent l'accès aux habitudes. » et « Activer »

---

## EPIC 4 : GARDER LA MAIN

Omar veut pouvoir couper, régler et effacer quand il le décide. C'est la condition pour qu'il accepte une caméra à
l'entrée.

---

### US-M17 : Mettre la caméra en pause

**En tant que** Omar, qui reçoit sa famille samedi

**Je veux** mettre la caméra en pause pour une durée choisie

**Afin de** que personne ne soit observé pendant ce temps.

**Scénario :**

Il touche la pastille verte de l'accueil. L'écran de pause s'ouvre, déjà actif : l'anneau entièrement éteint, l'icône
pause au centre, « La caméra est en pause jusqu'à 18:00 ». Il choisit « Demain » : le titre devient « jusqu'à demain
7:30 ». Il revient à l'accueil : pastille jaune, « En pause jusqu'à demain 7:30 ». Le lendemain matin, la caméra a
repris seule.

**Critères d'acceptation :**

- La pause démarre à l'ouverture de l'écran, jusqu'à 18:00 par défaut
- Le titre suit le choix : « 9:31 » (une heure), « 18:00 », « demain 7:30 » (début de la plage surveillée)
- « Reprendre maintenant » relance la collecte et ramène à l'accueil
- La reprise en fin de pause se fait côté serveur, sans action de l'utilisateur
- Aucune alerte n'est produite pendant la pause

---

### US-M18 : Arrêter la collecte

**En tant que** Omar, qui part une semaine en vacances

**Je veux** couper complètement la caméra et les capteurs

**Afin de** ne laisser aucune observation tourner sans raison.

**Scénario :**

Depuis la pause, il touche « Arrêter la collecte ». Une boîte : « Arrêter la collecte ? La caméra et les capteurs
restent coupés jusqu'à ce que vous les réactiviez. » Il confirme. L'accueil affiche « Collecte arrêtée », point gris.
À son retour, il rallume l'interrupteur « Caméra et capteurs » dans les réglages.

**Critères d'acceptation :**

- L'arrêt demande toujours une confirmation
- Après confirmation, le serveur passe `collecte_active` à faux ; la pastille de l'accueil devient « Collecte arrêtée »
- L'interrupteur des réglages reflète l'état et permet de relancer

---

### US-M19 : Régler les objets, la plage et la fréquence

**En tant que** Omar

**Je veux** choisir les objets cherchés, les heures surveillées et la fréquence des rappels

**Afin de** que les rappels collent à mes matins, pas à ceux d'un autre.

**Scénario :**

Onglet Réglages. Sous « OBJETS À CHERCHER », trois puces : Téléphone, Clés, Portefeuille, et un « Ajouter » en
pointillés. Sous « ALERTES », « Plage surveillée : 7:30 à 9:30, en semaine » et « Fréquence : une par départ, rappel à
5 min ». Il change la fréquence pour « Seulement si un rendez-vous est prévu ». La valeur change tout de suite.

**Critères d'acceptation :**

- Chaque modification part au serveur et s'affiche immédiatement
- En cas d'échec, l'ancienne valeur revient avec « Le réglage n'a pas pu être enregistré. »
- « Ajouter » ne propose que les objets que le modèle sait reconnaître (V1 : téléphone, clés, portefeuille)
- Un appui long sur une puce propose « Ne plus chercher cet objet »

---

### US-M20 : Effacer mon historique

**En tant que** Omar, qui veut repartir de zéro

**Je veux** effacer tout l'historique

**Afin de** supprimer mes données quand je le veux.

**Scénario :**

Réglages, « Effacer l'historique ». « Effacer tout l'historique ? Les départs, les alertes et vos réponses seront
supprimés du boîtier. Cette action ne peut pas être annulée. » Il appuie sur « Effacer », en rouge. Toast : « Historique
effacé. » L'onglet Historique affiche « Aucun départ enregistré pour l'instant. »

**Critères d'acceptation :**

- Confirmation obligatoire, bouton « Effacer » en `#FF3B4E`
- L'effacement est fait sur le serveur, pas seulement sur le téléphone
- Après effacement, l'historique et la liste des alertes passées sont vides

---

### US-M21 : Être prévenu si le boîtier ne répond plus

**En tant que** Omar, dont le boîtier a été débranché

**Je veux** le savoir tout de suite

**Afin de** ne pas croire que la caméra veille alors qu'elle est éteinte.

**Scénario :**

Le boîtier a été débranché pour passer l'aspirateur. Sur l'accueil, la pastille passe au rouge : « Boîtier
injoignable ». Dans les réglages, le point du boîtier est rouge aussi. Dès que le boîtier est rebranché, tout revient
au vert, sans qu'Omar ait à se relier.

**Critères d'acceptation :**

- Après trois appels sans réponse (environ 6 s), l'état « Boîtier injoignable » s'affiche
- Le retour à la normale est automatique dès qu'un appel réussit
- Un jeton refusé (401) ramène à la liaison avec « Le boîtier ne reconnaît plus ce téléphone. Reliez-le à nouveau. »

---

## EPIC 5 : LA DÉMONSTRATION

Jour de la soutenance. Salma a deux téléphones, un ordinateur qui fait tourner les modèles, et un plateau avec un
téléphone et un trousseau de clés. Pas de portefeuille : c'est voulu.

---

### US-M22 : Filmer une table et voir les objets détectés en direct

**En tant que** Salma, devant le jury

**Je veux** filmer le plateau et voir les objets encadrés en direct

**Afin de** montrer que nos modèles reconnaissent vraiment les objets.

**Scénario :**

Salma ouvre l'onglet Vision et pointe le téléphone vers le plateau. « Direct », point vert. En moins d'une seconde, un
cadre vert entoure le téléphone, « Téléphone 94 % », un autre les clés, « Clés 81 % ». La pastille de droite indique
« 0,5 s par image ». Sous le viseur : Téléphone 94 %, Clés 81 %, Portefeuille « non repéré ». Elle déplace les clés de
dix centimètres ; le cadre les suit. Un membre du jury hoche la tête.

**Critères d'acceptation :**

- Le direct envoie une image à la fois, la suivante après la réponse, toutes les 700 ms au plus vite
- Les cadres sont placés correctement malgré le recadrage du viseur
- Les scores sont des pourcentages entiers ; un objet sous le seuil est « non repéré »
- Le temps affiché est celui mesuré par le serveur
- Aucune image n'est enregistrée sur le téléphone
- Permission caméra refusée : « LIFEWISE a besoin de la caméra pour tester les modèles. » et « Autoriser la caméra »

---

### US-M23 : Changer de modèle de vision

**En tant que** Salma

**Je veux** passer de YOLO-World à Moondream2 puis à LLaVA

**Afin de** montrer pourquoi l'équipe vision a retenu un détecteur rapide.

**Scénario :**

Elle touche « Moondream2 ». Le mode passe à « Photo », les cadres disparaissent, un déclencheur blanc apparaît. Elle
prend la photo. Neuf secondes plus tard : une description entre guillemets, « Un téléphone noir et un trousseau de
clés sur un plateau rond. », et « 9,2 s par image ». Elle explique au jury que LLaVA décrit mieux encore, mais en une
minute et demie. Elle n'a pas besoin de le lancer : la note sous le viseur le dit.

**Critères d'acceptation :**

- YOLO-World est en mode Direct ; Moondream2 et LLaVA en mode Photo, avec déclencheur
- Pendant le calcul, le temps écoulé s'affiche en direct
- Un modèle non chargé affiche « Ce modèle n'est pas chargé sur l'ordinateur. » sans bloquer les autres
- Serveur muet : « Hors ligne » et « L'ordinateur de calcul ne répond pas. »

---

### US-M24 : Faire jouer la caméra du boîtier à un second téléphone

**En tant que** Salma, sans Raspberry Pi ce jour-là

**Je veux** poser un second téléphone face à la porte et le faire jouer le boîtier

**Afin de** jouer le scénario pilote complet malgré tout.

**Scénario :**

Sur le second téléphone, Salma choisit « La caméra du boîtier », tape le code affiché par l'ordinateur, et pose le
téléphone sur une pile de livres face à la porte de la salle. L'écran reste allumé : l'aperçu de la porte, « Caméra du
boîtier » avec son point vert, « EN ATTENTE ». Le texte du panneau rappelle que ce téléphone est relié à l'ordinateur,
qui analyse l'image et prévient l'autre téléphone.

**Critères d'acceptation :**

- Le rôle caméra mène à la liaison puis directement à l'écran caméra, sans onglets ni consentement utilisateur
- L'écran reste allumé tant que l'écran caméra est ouvert
- Le cadre « Personne » et « Porte ouverte » ne s'affichent que si le serveur les renvoie
- « Arrêter » demande confirmation et ramène à la bienvenue

---

### US-M25 : Simuler un départ de bout en bout

**En tant que** Salma

**Je veux** déclencher un départ à la demande

**Afin de** montrer toute la chaîne au jury, de la caméra au téléphone puis à l'historique.

**Scénario :**

Un camarade ouvre la porte, sac au dos, en passant devant le second téléphone. Salma touche « Simuler un départ ».
« DÉPART À 10:14 », pastille « IMAGE ENVOYÉE ». Trois secondes plus tard, le premier téléphone, qu'elle tient face au
jury, vibre : « Pensez à vérifier votre portefeuille ». Elle touche « Rappeler dans 5 min », ouvre l'historique et
montre la ligne qui vient de s'inscrire. Le jury a vu toute la chaîne, sans écran caché.

**Critères d'acceptation :**

- « Simuler un départ » envoie un `image.captured` valide (`source: "phone"`, nouvel `event_id`) avec l'image
- L'image est supprimée du téléphone après l'envoi
- Échec : « ÉCHEC DE L'ENVOI » et « Réessayer »
- Le premier téléphone reçoit l'alerte en moins de 5 s après l'envoi, réseau local et modèle YOLO-World
- La réponse donnée sur le premier téléphone apparaît dans l'historique
- Deux envois automatiques sont séparés d'au moins 30 s si la détection de mouvement est activée

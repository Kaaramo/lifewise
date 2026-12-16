# Tableau de bord : journal des décisions

Écarts entre la SPEC, le plan et ce que la construction a fait apparaître, avec leur motif.

## 07/12/2026, esquisses et lot 1

| Décision | Motif |
|---|---|
| Direction « salle de contrôle » : chaque onglet tient en un écran de 1440 × 900, en tuiles | Choisie par Karamo le 07/12 parmi trois structures, après une première esquisse jugée trop sage (« un dashboard de zinzin ») |
| La chaîne affichée en anneau de sept arcs à coupes droites, couleur selon l'état | Le geste du logo (l'anneau incomplet) devenu instrument ; se lit sans légende |
| Équipes : six tuiles et un panneau latéral au lieu d'un accordéon | La page ne s'allonge plus quand on ouvre une équipe ; l'ancre `#equipe-n` ouvre le panneau |
| Les dernières avancées restent sur la vue d'ensemble (trois), pas de bloc sur l'avancement | Elles tiennent dans une tuile ; l'avancement garde la frise, les livrables, les difficultés |
| Plus de surtitre au-dessus des titres ni de numéros dans le menu ; icônes à la place | Règles de finition du skill de design : un surtitre au-dessus d'un titre n'apporte rien |
| Le gris inactif `#5E6269` ne porte jamais de texte | 3,2:1 sur le fond, 2,9:1 sur la surface : sous le seuil de 4,5:1 |
| L'état d'un maillon se déduit de ses tâches (le schéma cite les tâches au lieu de porter un état) | Un seul changement dans `equipes.ts` met tout le site à jour (US-T12) |
| Graphique de la Vision redessiné dans la charte, mêmes chiffres ; figures d'origine dans la visionneuse | La figure matplotlib est sur fond blanc |
| Ollama nommé dans les technologies | La Vision et la Décision l'emploient pour leurs essais |
| `cacheComponents` et `partialPrefetching` du modèle Next.js 16.5 retirés | Non pris en charge avec `output: 'export'` (documentation embarquée, guide des exports statiques) |
| `agentRules: false` et `AGENTS.md` ignoré par Git | Le modèle crée ce fichier à chaque `next dev` ; aucune mention d'assistant dans le dépôt |
| Icône de branche Git pour les liens GitHub | lucide-react ne fournit plus d'icône de marque GitHub |
| Volet Data : 7 messages, 10 tables, 69 rendez-vous | Chiffres relevés dans le contrat, le schéma SQLite et l'agenda des branches de la Data |
| Mise en page de 1024 à 1279 px sur deux colonnes | Un vidéoprojecteur de salle est souvent à 1024 × 768 ; à trois colonnes, les noms d’équipes étaient tronqués (constaté dans le navigateur à 1024 × 768) |

## 08/12/2026, retouches après la première revue de Karamo

| Décision | Motif |
|---|---|
| En-tête retiré de la vue d'ensemble ; chaque page s'ouvre sur un titre qui la nomme et une phrase factuelle | « Pas de punchlines partout ; un ton professionnel » : les accroches sonnaient fabriquées et éclataient la lecture |
| Constats des tuiles réécrits en faits (« Aucun des trois modèles n'atteint la zone visée… ») | Même motif |
| Photos de dix membres intégrées (Téléchargements), recadrées au visage ; initiales pour Amine Sbah et Aymane Azaagag | Photos fournies par Karamo ; deux manquent |
| Photos exclues de Git (`public/medias/membres/`) | Le dépôt est public : une photo n'y entre pas sans l'accord de la personne |
| Page Équipes en organigramme : encadrant, deux responsables, six sous-équipes reliées par des filets | « Mettre les équipes en haut et hiérarchiser » |
| Avancement : diagramme de Gantt (phases, puis une rangée par sous-équipe, barres par semaine et par état, repère du 10/12) ; livrables, difficultés et suite dans un volet | Demande d'un Gantt ; la page tient en un écran |
| Les barres du Gantt prennent la classe `jalon` | `barre` était celle de la barre du haut sur téléphone : le conflit masquait le Gantt et déformait l'en-tête mobile |
| Avancement : tableau des tâches façon Trello en première position (À faire, En cours, Fait, À confirmer), filtre par sous-équipe ; le Gantt devient « Calendrier », barres réduites au numéro | Le Gantt jugé surchargé par Karamo (08/12) ; il proposait des colonnes « comme dans Trello » |
| Difficultés et prochaines étapes réunies dans une seule position, côte à côte | Quatre positions au lieu de cinq |
| Photos recadrées à la main sur la tête entière (cadre carré, marge d'une demi-tête) | « Que la tête de tout le monde soit bien cadrée et visible » ; le détecteur de visages d'OpenCV 5 demande un modèle à télécharger |
| États relevés sur les branches le 10/12 : 27 tâches faites, 9 en cours, 1 à faire, 8 présentées en séance ; contributions, dernières livraisons, livrables et avancées mis à jour (API commune, notifications ntfy, SQLite, pilote et mesures S4 du backend ; application web de Saïd ; politique de conservation et 157 images annotées de Data ; YOLO-World retenu par Vision) | Demande de Karamo du 10/12 : refléter le travail rendu le jour de la remise, sur un ton qui met en avant ce qui est fait |
| Les tâches IoT sans commit passent de « À confirmer » à « Présenté en séance » (« En séance » dans la tuile de la vue d'ensemble) | Le montage est montré au professeur à la remise ; « à confirmer » laissait croire à un retard |
| Difficultés renommées « Points d'attention », formulées comme la suite du travail ; volet « Suite du projet » | Ton plus positif demandé, sans rien affirmer de faux |
| Graphe Vision : la « zone visée » et la référence « répondre toujours clés » sont retirées, la plage « moins de 5 s par image » est mise en avant ; les mesures restent celles du notebook | Ne pas afficher de comparaison défavorable inutile ; les chiffres ne sont pas modifiés |
| IoT : 1.1 faite (matériel récupéré et inventorié), 1.2 et 1.3 en cours, contributions d'Adila et Mohamed écrites ; application mobile : 6.6 faite, livrable « Application mobile reliée » fait | Dit par Karamo le 10/12 pour l'IoT ; liaison à l'API commune prouvée contre le vrai backend le 10/12 |
| Équipes : organigramme de portraits, nom complet et photo agrandie (108 px) par membre ; tâches, contributions, dernières livraisons et panneau latéral retirés | Demande de Karamo du 10/12 ; le détail reste dans l'onglet Avancement |
| Application : volet « État de l'application » retiré ; « Voir le code » rejoint l'en-tête, à côté des parcours | Demande de Karamo du 10/12 |
| Architecture : maillon 3 cité sur les tâches 3.2 à 3.4 (l'analyse est réalisée, le passage au Raspberry Pi relève du maillon capteurs) ; maillons 6 et 7 faits depuis la liaison à l'API ; note sur l'historique du contrat retirée | Demande de Karamo du 10/12 |
| Ressources : deux blocs, Présentation (rapport complet, vidéo, présentation Canva, Drive, missions) et Développement ; charte, logo et contrat retirés ; le rapport servi est la version complète du 10/12 | Demande de Karamo du 10/12 ; la page servait encore la base de travail du 01/12 |
| Liens externes : tous s'ouvrent dans un nouvel onglet ; la navigation entre les pages du tableau de bord reste dans le même onglet | Déjà le cas, vérifié le 10/12 |
| Photos des membres et vidéo de présentation ajoutées au dépôt public | Choix de Karamo du 10/12 pour le déploiement sur Vercel depuis GitHub : sans elles, la construction s'arrête (photos vérifiées au chargement) ; les originaux restent hors du dépôt (`medias-sources/`) |
| Tableau de bord déployé sur Vercel, compte institutionnel, équipe « KS the dev », projet `lifewise-tableau-de-bord`, racine `05-application-web/code`, branche de production `karamo-sylla` | Demande de Karamo du 10/12 |
| Volet Vision refait sur les résultats GPU de l'équipe (12/12) : chaque modèle va du processeur au GPU, Moondream2 marqué retenu, figures GPU dans la visionneuse ; chaîne, avancement, fiche Vision et architecture alignés ; date d'état portée au 16/12 ; sur l'accueil, le petit graphique ne garde que les points GPU | La Vision a remplacé YOLO-World par Moondream2 sur GPU dans le cloud ; le tableau de bord ne doit pas contredire le rapport le jour de la présentation |
| Volet IoT ajouté en tête de Résultats (ordre de la chaîne) : photo du banc, mesures du banc, conclusions et trois figures tirées du rapport détaillé de la sous-équipe 1 ; fiche IoT, maillon Capteurs, avancement et architecture mis à jour (tâches 1.2, 1.3 et 1.8 faites ; 1.4, 1.5 et 1.7 en cours) | Le rapport IoT reçu le 16/12 documente un travail absent de GitHub ; le tableau de bord doit le montrer avec ce qui est validé et ce qui reste spécifié |
| Sous-équipe 6 suivie en deux lignes : « Application mobile » (6.4 à 6.7) et « Coordination » (6.1 à 6.3, 6.8), par un champ `volet` sur les tâches ; accueil, tableau des tâches et calendrier comptent les deux à part, l'organigramme garde la sous-équipe entière | Demande de Karamo du 16/12 : la progression de l'application mobile ne doit pas être mélangée avec celle de la coordination |
| Ligne « Coordination » renommée « Pilotage du projet » ; tâche 6.8 et livrable « Rapport LaTeX et guide final » passés à fait | Demande de Karamo du 16/12 : nom plus juste pour l'avancement d'ensemble ; rapport et présentation tenus pour remis |

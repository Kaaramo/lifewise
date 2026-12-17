/** Sous-équipes, membres et tâches (fiches de mission du 21/11 ; états relevés sur les branches le 10/12, Vision et IoT le 16/12). */
import type { SousEquipe } from './schemas';

export const sousEquipes: SousEquipe[] = [
  {
    "numero": 1,
    "nom": "IoT et matériel",
    "nomCourt": "IoT et matériel",
    "mission": "Monter le banc d'essai qui voit l'utilisateur partir : un Raspberry Pi, une caméra et des capteurs qui produisent des mesures et des images horodatées.",
    "derniereLivraison": "Banc caméra validé, fascicule de TP et rapport, 16 déc.",
    "membres": [
      {
        "nom": "Adila Yassir",
        "referent": true,
        "photo": "/medias/membres/adila-yassir.webp",
        "email": "adila.yassir@etu.uae.ac.ma",
        "telephone": "+212613208753",
        "branche": "adila-yassir",
        "commits": null,
        "contribution": "Monté et validé le banc Raspberry Pi 3 et caméra IMX219, écrit capture.py et le fascicule de TP, animé la formation au matériel et rédigé le rapport de la sous-équipe."
      },
      {
        "nom": "Mohamed Channa",
        "referent": false,
        "photo": "/medias/membres/mohamed-channa.webp",
        "email": "mohamed.channa@etu.uae.ac.ma",
        "telephone": "+212623821611",
        "branche": "mohamed-channa",
        "commits": null,
        "contribution": "Monté et validé le banc Raspberry Pi 3 et caméra IMX219 avec Adila, écrit le fascicule de TP et animé la formation au matériel."
      }
    ],
    "taches": [
      {
        "numero": "1.1",
        "libelle": "Récupérer le matériel au bureau du professeur et l'inventorier",
        "semaine": "S1",
        "etat": "fait"
      },
      {
        "numero": "1.2",
        "libelle": "Définir les caractéristiques de la nouvelle caméra, la choisir, étudier son branchement au Raspberry Pi",
        "semaine": "S1",
        "etat": "fait"
      },
      {
        "numero": "1.3",
        "libelle": "Installer le Raspberry Pi : système, Python, accès réseau, accès à distance",
        "semaine": "S2",
        "etat": "fait"
      },
      {
        "numero": "1.4",
        "libelle": "Brancher la caméra et les capteurs de mouvement, de porte et de luminosité",
        "semaine": "S2",
        "etat": "en_cours"
      },
      {
        "numero": "1.5",
        "libelle": "Déclencher la capture d'images sur l'indice de départ, quelle que soit la caméra branchée",
        "semaine": "S3",
        "etat": "en_cours"
      },
      {
        "numero": "1.6",
        "libelle": "Valider la liaison avec le téléphone (réseau local, Bluetooth si le matériel le permet)",
        "semaine": "S3",
        "etat": "a_confirmer"
      },
      {
        "numero": "1.7",
        "libelle": "Mesurer processeur, mémoire et temps de traitement sur le Raspberry Pi pendant la démonstration",
        "semaine": "S4",
        "etat": "en_cours"
      },
      {
        "numero": "1.8",
        "libelle": "Former les autres membres au matériel",
        "semaine": "demande",
        "etat": "fait"
      }
    ]
  },
  {
    "numero": 2,
    "nom": "Data",
    "nomCourt": "Data",
    "mission": "Fixer le langage commun de la chaîne et fournir les données sur lesquelles chaque maillon se prouve : contrat d'interface, prétraitement, scénarios annotés, base de l'historique.",
    "derniereLivraison": "Politique de conservation et rapport, 7 déc.",
    "membres": [
      {
        "nom": "Michel Sagesse Kolie",
        "referent": true,
        "photo": "/medias/membres/michel-sagesse-kolie.webp",
        "email": "michelsagesse.kolie@etu.uae.ac.ma",
        "telephone": "+212710871157",
        "branche": "michel-sagesse-kolie",
        "commits": 3,
        "contribution": "Écrit le prétraitement des images et ses tests, constitué le jeu de 157 images annotées et l'agenda simulé de 69 rendez-vous, rédigé la politique de conservation et de consentement."
      },
      {
        "nom": "Zakaria Tahiri",
        "referent": false,
        "photo": "/medias/membres/zakaria-tahiri.webp",
        "email": "tahiri.zakaria@etu.uae.ac.ma",
        "telephone": "+212665156994",
        "branche": "zakaria-tahiri",
        "commits": 2,
        "contribution": "Écrit le contrat d'interface 0.1.0, son schéma JSON, l'objet contexte et l'historique SQLite, avec leurs tests."
      },
      {
        "nom": "Amine Sbah",
        "referent": false,
        "photo": "/medias/membres/amine-sbah.webp",
        "email": "sbah.amine@etu.uae.ac.ma",
        "telephone": "+212631925508",
        "branche": "amine-sbah",
        "commits": null,
        "contribution": "Contribution présentée en séance."
      }
    ],
    "taches": [
      {
        "numero": "2.1",
        "libelle": "Écrire le contrat d'interface JSON avec un représentant de chaque sous-équipe, source de chaque image comprise",
        "semaine": "S1",
        "etat": "fait"
      },
      {
        "numero": "2.2",
        "libelle": "Constituer le jeu de scénarios : départs avec et sans téléphone, clés, portefeuille, pris avec plusieurs caméras, annotés",
        "semaine": "S1",
        "etat": "fait"
      },
      {
        "numero": "2.3",
        "libelle": "Ajouter un agenda simulé aux scénarios (le rendez-vous qui rend le départ important)",
        "semaine": "S1",
        "etat": "fait"
      },
      {
        "numero": "2.4",
        "libelle": "Écrire le prétraitement : horodatage, filtrage, normalisation, sélection des images utiles",
        "semaine": "S2",
        "etat": "fait"
      },
      {
        "numero": "2.5",
        "libelle": "Construire l'objet « contexte » : mesures récentes, qualité des données, événements connus",
        "semaine": "S2",
        "etat": "fait"
      },
      {
        "numero": "2.6",
        "libelle": "Concevoir le schéma SQLite de l'historique",
        "semaine": "S2",
        "etat": "fait"
      },
      {
        "numero": "2.7",
        "libelle": "Écrire la politique de conservation et de consentement : activation, suspension, suppression",
        "semaine": "S3",
        "etat": "fait"
      },
      {
        "numero": "2.8",
        "libelle": "Fournir la vérité terrain pour les mesures finales",
        "semaine": "S4",
        "etat": "en_cours"
      }
    ]
  },
  {
    "numero": 3,
    "nom": "Vision (VLM)",
    "nomCourt": "Vision (VLM)",
    "mission": "Dire, pour chaque image de départ, quels objets sont vus et avec quelle confiance.",
    "derniereLivraison": "Résultats sur GPU et choix de Moondream2, 12 déc.",
    "membres": [
      {
        "nom": "Bachirou Konate",
        "referent": true,
        "photo": "/medias/membres/bachirou-konate.webp",
        "email": "bachirouk14@gmail.com",
        "telephone": "+212669808627",
        "branche": "bachirou-konate",
        "commits": 4,
        "contribution": "Mené les deux protocoles d'exploration de Moondream2, LLaVA 7B et YOLO-World, annoté les vingt images, écrit l'évaluation chiffrée et les chapitres Vision du rapport ; proposé le champ status du contrat et le relais vers le cloud."
      },
      {
        "nom": "Yasser Nadi",
        "referent": false,
        "photo": "/medias/membres/yasser-nadi.webp",
        "email": "yasser.nadi2004@gmail.com",
        "telephone": "+212606547263",
        "branche": "yasser-nadi",
        "commits": 6,
        "contribution": "Relancé les trois modèles sur GPU, mesuré les gains de temps, choisi Moondream2 et fixé son seuil de confiance à 0,55."
      }
    ],
    "taches": [
      {
        "numero": "3.1",
        "libelle": "Installer et faire tourner Moondream2 et LLaVA quantifié sur ordinateur",
        "semaine": "S1",
        "etat": "fait"
      },
      {
        "numero": "3.2",
        "libelle": "Tester un détecteur léger type YOLO pour les objets simples",
        "semaine": "S2",
        "etat": "fait"
      },
      {
        "numero": "3.3",
        "libelle": "Évaluer les trois options sur le jeu de scénarios : objets bien vus, manqués, inventés, selon la caméra",
        "semaine": "S2",
        "etat": "fait"
      },
      {
        "numero": "3.4",
        "libelle": "Choisir le modèle sur la qualité, la mémoire, la latence et la licence",
        "semaine": "S2",
        "etat": "fait"
      },
      {
        "numero": "3.5",
        "libelle": "Faire tourner le modèle retenu sur les deux montages : téléphone et ordinateur, Raspberry Pi en local (quantifié si nécessaire)",
        "semaine": "S3",
        "etat": "en_cours"
      },
      {
        "numero": "3.6",
        "libelle": "Mesurer ce que coûte le passage au Raspberry Pi : latence, mémoire, qualité",
        "semaine": "S3",
        "etat": "a_faire"
      },
      {
        "numero": "3.7",
        "libelle": "Documenter les limites du champ visuel et les erreurs de reconnaissance",
        "semaine": "S4",
        "etat": "en_cours"
      }
    ]
  },
  {
    "numero": 4,
    "nom": "Décision et backend",
    "nomCourt": "Décision et backend",
    "mission": "Transformer ce qui est vu et ce qui est connu en une décision justifiée, puis la rendre accessible aux deux applications.",
    "derniereLivraison": "API commune et notifications, 10 déc.",
    "membres": [
      {
        "nom": "Adnane Qassiri",
        "referent": true,
        "photo": "/medias/membres/adnane-qassiri.webp",
        "email": "qassiri.adnane@etu.uae.ac.ma",
        "telephone": "+212642434828",
        "branche": "adnane-qassiri",
        "commits": 2,
        "contribution": "Comparé Phi-4 Mini, Qwen3 4B et Ministral 3B, écrit le pipeline hybride règles et modèle, intégré le contrat d'interface et l'outil de mesure du scénario pilote."
      },
      {
        "nom": "Aymane Azaagag",
        "referent": false,
        "photo": "/medias/membres/aymane-azaagag.webp",
        "email": null,
        "telephone": null,
        "branche": "aymane-azaagag",
        "commits": 2,
        "contribution": "Écrit le moteur de règles et ses 22 tests, puis l'API commune FastAPI : notifications ntfy sur le téléphone, rappels et historique SQLite."
      }
    ],
    "taches": [
      {
        "numero": "4.1",
        "libelle": "Écrire les règles de validation du scénario pilote",
        "semaine": "S1",
        "etat": "fait"
      },
      {
        "numero": "4.2",
        "libelle": "Comparer des petits modèles de langage (Phi, Qwen, Mistral) sur les scénarios",
        "semaine": "S2",
        "etat": "fait"
      },
      {
        "numero": "4.3",
        "libelle": "Produire la décision et sa justification concise au format du contrat",
        "semaine": "S2",
        "etat": "fait"
      },
      {
        "numero": "4.4",
        "libelle": "Écrire le service qui enchaîne les modules, de l'image à la décision",
        "semaine": "S2",
        "etat": "fait"
      },
      {
        "numero": "4.5",
        "libelle": "Publier l'API commune : notifications, réponses (rappeler dans 5 min, ignorer), historique, réglages",
        "semaine": "S3",
        "etat": "fait"
      },
      {
        "numero": "4.6",
        "libelle": "Choisir avec le mobile le mode d'envoi de la notification, puis le mettre en place",
        "semaine": "S3",
        "etat": "fait"
      },
      {
        "numero": "4.7",
        "libelle": "Inscrire chaque événement et la réponse de l'utilisateur dans SQLite",
        "semaine": "S3",
        "etat": "fait"
      },
      {
        "numero": "4.8",
        "libelle": "Mesurer décisions correctes, fausses alertes et latence de bout en bout",
        "semaine": "S4",
        "etat": "en_cours"
      }
    ]
  },
  {
    "numero": 5,
    "nom": "Application web",
    "nomCourt": "Application web",
    "mission": "Donner à l'utilisateur un tableau de bord web où il consulte son historique, comprend ses indicateurs et règle son assistant.",
    "derniereLivraison": "Application web de l'utilisateur, 9 déc.",
    "membres": [
      {
        "nom": "Saïd Jadli",
        "referent": true,
        "photo": "/medias/membres/said-jadli.webp",
        "email": "jadli.said@etu.uae.ac.ma",
        "telephone": "+212613989853",
        "branche": "said-jadli",
        "commits": 2,
        "contribution": "Écrit l'application web de l'utilisateur : historique avec correction, indicateurs, réglages et suppression, testée sur ordinateur et sur téléphone."
      },
      {
        "nom": "Aymane Hayoun",
        "referent": false,
        "photo": "/medias/membres/aymane-hayoun.webp",
        "email": "hayoun.aymane@etu.uae.ac.ma",
        "telephone": "+212654859928",
        "branche": "aymane-hayoun",
        "commits": null,
        "contribution": "Contribution présentée en séance."
      }
    ],
    "taches": [
      {
        "numero": "5.1",
        "libelle": "Maquetter les écrans dans la charte LIFEWISE : historique, indicateurs, réglages",
        "semaine": "S1",
        "etat": "fait"
      },
      {
        "numero": "5.2",
        "libelle": "Mettre en place le projet web et le relier à l'API, sur données simulées d'abord",
        "semaine": "S2",
        "etat": "en_cours"
      },
      {
        "numero": "5.3",
        "libelle": "Écrire l'historique consultable, avec correction d'une observation",
        "semaine": "S3",
        "etat": "fait"
      },
      {
        "numero": "5.4",
        "libelle": "Écrire les indicateurs du sujet : types d'alertes, routines, taux d'alertes jugées utiles",
        "semaine": "S3",
        "etat": "fait"
      },
      {
        "numero": "5.5",
        "libelle": "Écrire les réglages : fréquence des alertes, plages de fonctionnement, suppression de l'historique",
        "semaine": "S4",
        "etat": "fait"
      },
      {
        "numero": "5.6",
        "libelle": "Préparer l'accès au projet en ligne via un serveur",
        "semaine": "S4",
        "etat": "en_cours"
      }
    ]
  },
  {
    "numero": 6,
    "nom": "Application mobile et coordination",
    "nomCourt": "Application mobile",
    "mission": "Porter l'alerte jusqu'à la main de l'utilisateur, et faire tenir la chaîne entière jusqu'à la démonstration.",
    "derniereLivraison": "Application reliée à l'API commune, 10 déc.",
    "membres": [
      {
        "nom": "Karamo Sylla",
        "referent": true,
        "photo": "/medias/membres/karamo-sylla.webp",
        "email": "contactkaramo@gmail.com",
        "telephone": "+212664953048",
        "branche": "karamo-sylla",
        "commits": 32,
        "contribution": "Écrit l'application mobile, l'a reliée à l'API commune et écrit ce tableau de bord ; coordonné les équipes, monté le dépôt, le guide, le rapport, la charte et la vidéo."
      }
    ],
    "taches": [
      {
        "numero": "6.1",
        "libelle": "Ouvrir le dépôt GitHub, y inviter les douze, publier le guide de création des branches",
        "semaine": "avant",
        "etat": "fait",
        "volet": "coordination"
      },
      {
        "numero": "6.2",
        "libelle": "Annoncer les équipes et les missions",
        "semaine": "avant",
        "etat": "fait",
        "volet": "coordination"
      },
      {
        "numero": "6.3",
        "libelle": "Remettre au professeur la première version du guide PPT",
        "semaine": "S1",
        "etat": "fait",
        "volet": "coordination"
      },
      {
        "numero": "6.4",
        "libelle": "Écrire l'application mobile : accueil, notifications, historique, réglages, arrêt de la collecte",
        "semaine": "S2",
        "etat": "fait"
      },
      {
        "numero": "6.5",
        "libelle": "Si le montage par téléphone est retenu, envoyer une photo prise par l'application à la chaîne",
        "semaine": "S3",
        "etat": "fait"
      },
      {
        "numero": "6.6",
        "libelle": "Relier la notification et les réponses à l'API",
        "semaine": "S3",
        "etat": "fait"
      },
      {
        "numero": "6.7",
        "libelle": "Intégrer la chaîne de bout en bout et conduire la démonstration du scénario pilote",
        "semaine": "S4",
        "etat": "en_cours"
      },
      {
        "numero": "6.8",
        "libelle": "Assembler le rapport LaTeX et le guide PPT, tenir le planning et l'avancement",
        "semaine": "fin",
        "etat": "fait",
        "volet": "coordination"
      }
    ]
  },
];

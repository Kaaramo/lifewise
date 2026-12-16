/** Avancement : journal, livrables (guide p. 49), difficultés et suite (relevé des branches du 10/12, Vision et IoT mis à jour le 16/12). */
import type { Avancee, Livrable } from './schemas';

const GITHUB = 'https://github.com/Kaaramo/lifewise';

export const avancees: Avancee[] = [
  { date: '2026-12-16', personne: 'Adila', quoi: 'Rapport IoT : banc Raspberry Pi 3 et caméra IMX219 validé, fascicule de TP et formation au matériel.', lien: { libelle: 'Voir', url: `${GITHUB}/tree/main/01-iot-materiel/documents` } },
  { date: '2026-12-12', personne: 'Yasser', quoi: 'Modèles de vision relancés sur GPU : Moondream2 retenu, seuil fixé à 0,55.', lien: { libelle: 'Voir', url: `${GITHUB}/tree/main/03-vision` } },
  { date: '2026-12-10', personne: 'Karamo', quoi: 'Application mobile reliée à l’API commune : alertes, réponses, historique, corrections et réglages.', lien: { libelle: 'Voir', url: `${GITHUB}/tree/karamo-sylla/06-application-mobile` } },
  { date: '2026-12-10', personne: 'Adila', quoi: "Matériel récupéré et inventorié avec Mohamed, montage du boîtier lancé." },
  { date: '2026-12-10', personne: 'Adnane', quoi: 'Contrat intégré au backend et mesure du scénario pilote prête.', lien: { libelle: 'Voir', url: `${GITHUB}/tree/adnane-qassiri/04-decision-backend` } },
  { date: '2026-12-10', personne: 'Karamo', quoi: 'Tableau de bord du projet.', lien: { libelle: 'Voir', url: `${GITHUB}/tree/karamo-sylla/05-application-web` } },
  { date: '2026-12-09', personne: 'Aymane A.', quoi: 'API commune, notifications sur le téléphone et historique SQLite.', lien: { libelle: 'Voir', url: `${GITHUB}/tree/aymane-azaagag/04-decision-backend` } },
  { date: '2026-12-09', personne: 'Saïd', quoi: "Application web : historique, indicateurs et réglages.", lien: { libelle: 'Voir', url: `${GITHUB}/tree/said-jadli/05-application-web` } },
  { date: '2026-12-07', personne: 'Michel', quoi: 'Politique de conservation et de consentement, sections Data du rapport.', lien: { libelle: 'Voir', url: `${GITHUB}/tree/michel-sagesse-kolie/02-data` } },
  { date: '2026-12-06', personne: 'Karamo', quoi: 'Application mobile : treize écrans et un mode démonstration.', lien: { libelle: 'Voir', url: `${GITHUB}/tree/karamo-sylla/06-application-mobile` } },
  { date: '2026-12-04', personne: 'Michel', quoi: 'Photos des scénarios de départ déposées sur le Drive.', lien: { libelle: 'Voir', url: 'https://drive.google.com/drive/folders/1mpS7uLtcumDGc5CbD9npc4G5hhVoh2PU' } },
  { date: '2026-12-03', personne: 'Bachirou', quoi: 'Évaluation chiffrée de trois modèles de vision.', lien: { libelle: 'Voir', url: `${GITHUB}/tree/bachirou-konate/03-vision` } },
  { date: '2026-12-03', personne: 'Adnane', quoi: 'Comparatif de trois petits modèles de langage.', lien: { libelle: 'Voir', url: `${GITHUB}/tree/adnane-qassiri/04-decision-backend` } },
  { date: '2026-12-02', personne: 'Zakaria', quoi: 'Objet contexte et historique SQLite, avec leurs tests.', lien: { libelle: 'Voir', url: `${GITHUB}/tree/zakaria-tahiri/02-data` } },
  { date: '2026-12-02', personne: 'Michel', quoi: 'Prétraitement des images et ses tests.', lien: { libelle: 'Voir', url: `${GITHUB}/tree/michel-sagesse-kolie/02-data` } },
];

export const livrables: Livrable[] = [
  { nom: "Contrat d'interface JSON", equipe: 'Data', echeance: 'S1', etat: 'fait' },
  { nom: 'Jeu de scénarios annotés', equipe: 'Data', echeance: 'S1', etat: 'fait' },
  { nom: 'Choix de la caméra', equipe: 'IoT et matériel', echeance: 'S1', etat: 'fait' },
  { nom: 'Guide du projet, version 1', equipe: 'Coordination', echeance: 'S1', etat: 'fait' },
  { nom: 'Choix du modèle de vision', equipe: 'Vision', echeance: 'S2', etat: 'fait' },
  { nom: 'Chaîne complète sur ordinateur', equipe: 'Décision et backend', echeance: 'S2', etat: 'fait' },
  { nom: 'API documentée', equipe: 'Décision et backend', echeance: 'S2, puis S3', etat: 'fait' },
  { nom: 'Chaîne sur le Raspberry Pi', equipe: 'IoT et Vision', echeance: 'S3', etat: 'en_cours' },
  { nom: 'Application mobile reliée', equipe: 'Application mobile', echeance: 'S3', etat: 'fait' },
  { nom: 'Tableau de bord web', equipe: 'Application web', echeance: 'S3 à S4', etat: 'fait' },
  { nom: 'Démonstration filmée du scénario pilote', equipe: 'Coordination', echeance: 'S4', etat: 'a_faire' },
  { nom: 'Rapport LaTeX et guide final', equipe: 'Toutes', echeance: 'Fin', etat: 'fait' },
];

export const difficultes = [
  "Le portefeuille reste l'objet le plus difficile : Moondream2 n'en trouve qu'un sur dix, et son seuil de 0,55 est à vérifier sur un autre jeu d'images.",
  "Le délai complet, du Raspberry Pi au GPU dans le cloud puis retour, reste à mesurer avec le montage de l'équipe IoT.",
  "Le Raspberry Pi 3 n'a qu'un gigaoctet de mémoire : il capte et relaie l'image, et ses capteurs de départ restent à câbler.",
];

export const prochainesEtapes = [
  "Brancher l'application web sur l'API commune et essayer l'application mobile sur le téléphone avec le backend.",
  "Mesurer la chaîne sur le Raspberry Pi avec l'équipe IoT.",
  'Filmer la démonstration du scénario pilote.',
  'Câbler les capteurs de porte, de mouvement et de luminosité, et déclencher la capture sur le départ.',
  'Présenter le projet et remettre le rapport et la présentation au professeur.',
];

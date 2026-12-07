/** Avancement : journal, livrables (guide p. 49), difficultés et suite (état des lieux du 07/12). */
import type { Avancee, Livrable } from './schemas';

const GITHUB = 'https://github.com/Kaaramo/lifewise';

export const avancees: Avancee[] = [
  { date: '2026-12-06', personne: 'Karamo', quoi: 'Application mobile : treize écrans et un mode démonstration.', lien: { libelle: 'Voir', url: `${GITHUB}/tree/karamo-sylla/06-application-mobile` } },
  { date: '2026-12-04', personne: 'Michel', quoi: 'Photos des scénarios de départ déposées sur le Drive.', lien: { libelle: 'Voir', url: 'https://drive.google.com/drive/folders/1mpS7uLtcumDGc5CbD9npc4G5hhVoh2PU' } },
  { date: '2026-12-03', personne: 'Bachirou', quoi: 'Évaluation chiffrée de trois modèles de vision.', lien: { libelle: 'Voir', url: `${GITHUB}/tree/bachirou-konate/03-vision` } },
  { date: '2026-12-03', personne: 'Adnane', quoi: 'Comparatif de trois petits modèles de langage.', lien: { libelle: 'Voir', url: `${GITHUB}/tree/adnane-qassiri/04-decision-backend` } },
  { date: '2026-12-02', personne: 'Zakaria', quoi: 'Objet contexte et historique SQLite, avec leurs tests.', lien: { libelle: 'Voir', url: `${GITHUB}/tree/zakaria-tahiri/02-data` } },
  { date: '2026-12-02', personne: 'Michel', quoi: 'Prétraitement des images et ses tests.', lien: { libelle: 'Voir', url: `${GITHUB}/tree/michel-sagesse-kolie/02-data` } },
];

export const livrables: Livrable[] = [
  { nom: "Contrat d'interface JSON", equipe: 'Data', echeance: 'S1', etat: 'en_cours' },
  { nom: 'Jeu de scénarios annotés', equipe: 'Data', echeance: 'S1', etat: 'en_cours' },
  { nom: 'Choix de la caméra', equipe: 'IoT et matériel', echeance: 'S1', etat: 'a_confirmer' },
  { nom: 'Guide du projet, version 1', equipe: 'Coordination', echeance: 'S1', etat: 'en_cours' },
  { nom: 'Choix du modèle de vision', equipe: 'Vision', echeance: 'S2', etat: 'en_cours' },
  { nom: 'Chaîne complète sur ordinateur', equipe: 'Décision et backend', echeance: 'S2', etat: 'en_cours' },
  { nom: 'API documentée', equipe: 'Décision et backend', echeance: 'S2, puis S3', etat: 'en_cours' },
  { nom: 'Chaîne sur le Raspberry Pi', equipe: 'IoT et Vision', echeance: 'S3', etat: 'a_faire' },
  { nom: 'Application mobile reliée', equipe: 'Application mobile', echeance: 'S3', etat: 'en_cours' },
  { nom: 'Tableau de bord web', equipe: 'Application web', echeance: 'S3 à S4', etat: 'en_cours' },
  { nom: 'Démonstration filmée du scénario pilote', equipe: 'Coordination', echeance: 'S4', etat: 'a_faire' },
  { nom: 'Rapport LaTeX et guide final', equipe: 'Toutes', echeance: 'Fin', etat: 'en_cours' },
];

export const difficultes = [
  "Le contrat d'interface n'est pas encore validé par les six référents.",
  'Aucun modèle de vision ne voit bien les clés et le portefeuille dans la limite de 5 s.',
  "Les maillons tournent chacun de leur côté : l'API qui les relie reste à écrire.",
  "Le banc d'essai IoT n'est pas encore présenté.",
];

export const prochainesEtapes = [
  'Valider le contrat 0.1.0 avec les six référents.',
  "Écrire l'API du backend et y brancher l'application mobile.",
  'Améliorer YOLO-World sur les clés et le portefeuille, puis le mesurer sur le Raspberry Pi.',
  'Fusionner le travail des branches dans main.',
  'Remplir les chapitres du rapport et les espaces du guide.',
];

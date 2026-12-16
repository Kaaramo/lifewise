/**
 * Résultats des équipes, recopiés tels quels : IoT (rapport détaillé de la sous-équipe 1, reçu le 16/12,
 * `01-iot-materiel/documents/`), Vision (tableaux sur GPU et sur processeur du chapitre 5 de l'équipe,
 * `03-vision/rapport/chapitre-5.tex`, branche yasser-nadi du 12/12), Décision (`04-decision-backend/documents/BILAN_S2.md`, branche adnane-qassiri), Data (branche
 * zakaria-tahiri et michel-sagesse-kolie).
 */
import type { ModeleDecision, ModeleVision } from './schemas';

export const vision: ModeleVision[] = [
  { nom: 'Moondream2', precision: 0.55, rappel: 0.42, f1: 0.48, inventes: 26, tempsMedian: 0.56, cpu: { f1: 0.47, tempsMedian: 7.65 }, retenu: true },
  { nom: 'LLaVA 7B', precision: 0.5, rappel: 0.58, f1: 0.54, inventes: 44, tempsMedian: 2.18, cpu: { f1: 0.59, tempsMedian: 81.41 }, retenu: false },
  { nom: 'YOLO-World', precision: 0.4, rappel: 0.08, f1: 0.13, inventes: 9, tempsMedian: 0.0085, cpu: { f1: 0.13, tempsMedian: 0.48 }, retenu: false },
];

/** Référence de l'équipe : répondre toujours « clés » (F1 0,43). */
export const referenceVision = 0.43;

export const decision: ModeleDecision[] = [
  {
    nom: 'Phi-4 Mini',
    seulJustes: 38.9,
    seulJsonValide: 94.4,
    seulLatence: 925,
    hybrideConformes: 100,
    hybrideInterdites: 0,
    hybrideLatence: 665,
    retenu: true,
  },
  {
    nom: 'Qwen3 4B',
    seulJustes: 38.9,
    seulJsonValide: 100,
    seulLatence: 563,
    hybrideConformes: 100,
    hybrideInterdites: 0,
    hybrideLatence: 798,
    retenu: false,
  },
  {
    nom: 'Ministral 3B',
    seulJustes: 22.2,
    seulJsonValide: 61.1,
    seulLatence: 647,
    hybrideConformes: 50,
    hybrideInterdites: 25,
    hybrideLatence: 841,
    retenu: false,
  },
];

export const data = [
  {
    titre: "Contrat d'interface 0.1.0",
    texte: 'Sept messages, un schéma JSON qui refuse tout champ inconnu, un exemple de chaîne complète.',
    lien: 'https://github.com/Kaaramo/lifewise/blob/zakaria-tahiri/docs/contrat-interface.md',
  },
  {
    titre: 'Historique SQLite',
    texte:
      "Chaque événement relié à son image, son contexte, ses détections, sa décision et la réponse de l'utilisateur ; une correction garde la valeur d'origine.",
    lien: 'https://github.com/Kaaramo/lifewise/tree/zakaria-tahiri/02-data/code',
  },
  {
    titre: 'Jeu de scénarios',
    texte: "157 images de départs annotées (téléphone, clés, portefeuille, lumière, caméra) ; agenda simulé de 69 rendez-vous.",
    lien: 'https://github.com/Kaaramo/lifewise/tree/michel-sagesse-kolie/02-data/donnees',
  },
] as const;

/** Banc d'essai de la sous-équipe IoT : ce qui est mesuré ou validé sur le banc, puis ce qui reste spécifié. */
export const iot = {
  banc: [
    ['Carte', 'Raspberry Pi 3, 1 Go de RAM'],
    ['Caméra', 'Sony IMX219, 8 MP, port CSI'],
    ['Système', 'Raspberry Pi OS Lite, sans écran, SSH'],
    ['Cadence observée', '2,5 à 3,5 s par image'],
    ['Poids d’une image', '1,5 à 3,5 Mo'],
    ['Carte microSD 16 Go', 'pleine après 3 500 à 8 000 images'],
  ],
  conclusions: [
    'Le banc caméra est monté et validé sur les sept critères du fascicule de TP ; la séance de formation l’a fait monter aux autres sous-équipes.',
    'Aucun modèle de vision ne tient dans le gigaoctet du Raspberry Pi 3 : la carte capte et relaie l’image, la vision tourne sur GPU.',
    'Les capteurs de porte, de mouvement et de luminosité sont spécifiés, pas encore câblés ; les mesures sur la carte se font à la démonstration.',
  ],
} as const;


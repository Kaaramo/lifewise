/**
 * Résultats des équipes, recopiés tels quels : Vision (`03-vision/documents/evaluation/metriques.csv`, branche
 * bachirou-konate), Décision (`04-decision-backend/documents/BILAN_S2.md`, branche adnane-qassiri), Data (branche
 * zakaria-tahiri et michel-sagesse-kolie).
 */
import type { ModeleDecision, ModeleVision } from './schemas';

export const vision: ModeleVision[] = [
  { nom: 'LLaVA 7B', precision: 0.53, rappel: 0.65, f1: 0.59, inventes: 44, tempsMedian: 81.4 },
  { nom: 'Moondream2', precision: 0.52, rappel: 0.42, f1: 0.47, inventes: 29, tempsMedian: 7.7 },
  { nom: 'YOLO-World', precision: 0.4, rappel: 0.08, f1: 0.13, inventes: 9, tempsMedian: 0.48 },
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

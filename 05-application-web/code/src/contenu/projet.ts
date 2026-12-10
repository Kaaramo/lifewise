/** Faits du projet et ressources (SPEC §5.9). `commits` : `git rev-list --count --all` après `git fetch --all`. */
import type { Projet } from './schemas';

const GITHUB = 'https://github.com/Kaaramo/lifewise';

export const projet: Projet = {
  dateEtat: '2026-12-10',
  remise: 'Remise du jeudi 10 décembre',
  presentationFinale: 'Présentation finale, semaine du 14',
  chiffres: { membres: 12, sousEquipes: 6, modeles: 6, commits: 46 },
  ressources: [
    {
      groupe: 'presenter',
      titre: 'Rapport',
      description: 'Le rapport complet, 68 pages, sur le modèle LaTeX du professeur.',
      type: 'PDF',
      icone: 'file-text',
      url: '/medias/lifewise-rapport.pdf',
    },
    {
      groupe: 'presenter',
      titre: 'Vidéo de présentation',
      description: 'Le scénario pilote raconté en 1 min 55, avec voix off.',
      type: 'Vidéo',
      icone: 'play',
      url: '/medias/lifewise-presentation-v2.mp4',
    },
    {
      groupe: 'presenter',
      titre: 'Application mobile en ligne',
      description: 'La version web de l’application, en mode démonstration, à ouvrir au format téléphone.',
      type: 'Web',
      icone: 'smartphone',
      url: 'https://lifewise-application-mobile.vercel.app',
    },
    {
      groupe: 'presenter',
      titre: 'Présentation du projet',
      description: 'Les diapositives de la présentation, sur Canva.',
      type: 'Canva',
      icone: 'presentation',
      url: 'https://www.canva.com/d/835vGws9bZ9jzDZ',
    },
    {
      groupe: 'presenter',
      titre: 'Drive du groupe',
      description: 'Documents du professeur, photos des scénarios, comptes rendus.',
      type: 'Drive',
      icone: 'folder-open',
      url: 'https://drive.google.com/drive/folders/1mpS7uLtcumDGc5CbD9npc4G5hhVoh2PU',
    },
    {
      groupe: 'presenter',
      titre: 'Missions des sous-équipes',
      description: 'La répartition, les règles communes et une page par sous-équipe.',
      type: 'PDF',
      icone: 'users',
      url: '/medias/lifewise-missions.pdf',
    },
    {
      groupe: 'construire',
      titre: 'Dépôt GitHub',
      description: 'Le code de toutes les sous-équipes, une branche par membre.',
      type: 'GitHub',
      icone: 'github',
      url: GITHUB,
    },
    {
      groupe: 'construire',
      titre: 'Notebooks de la Vision',
      description: "Les deux protocoles d'exploration et l'évaluation chiffrée.",
      type: 'GitHub',
      icone: 'notebook-pen',
      url: `${GITHUB}/tree/bachirou-konate/03-vision/code`,
    },
    {
      groupe: 'construire',
      titre: 'Bilan de la Décision',
      description: 'Le comparatif des petits modèles de langage et le pipeline hybride.',
      type: 'GitHub',
      icone: 'braces',
      url: `${GITHUB}/blob/adnane-qassiri/04-decision-backend/documents/BILAN_S2.md`,
    },
    {
      groupe: 'construire',
      titre: "Code de l'application mobile",
      description: "L'application Expo, ses treize écrans et son mode démonstration.",
      type: 'GitHub',
      icone: 'smartphone',
      url: `${GITHUB}/tree/karamo-sylla/06-application-mobile/code`,
    },
  ],
};

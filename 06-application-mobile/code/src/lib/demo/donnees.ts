/**
 * Données du scénario pilote, reprises des maquettes : Omar part à 08:31, le portefeuille n'apparaît pas dans le champ,
 * il a rendez-vous à la banque à 10:00. Les dates sont calculées depuis le jour courant pour que « Aujourd'hui » reste
 * vrai quel que soit le jour de la démonstration. Personne et rendez-vous inventés.
 */
import type {
  AlertePassee,
  AnalyseVision,
  Decision,
  ElementAlertes,
  EtatServeur,
  Historique,
  Label,
  ModeleVision,
  Reglages,
  ReponseQuestion,
} from '../contrat/schemas';

/** Date ISO (UTC) d'une heure locale, `decalageJours` jours avant aujourd'hui. */
export function isoLocal(heure: string, decalageJours = 0, maintenant = new Date()): string {
  const [h, m] = heure.split(':').map(Number);
  const d = new Date(maintenant.getFullYear(), maintenant.getMonth(), maintenant.getDate() - decalageJours, h, m, 0);
  return d.toISOString().replace(/\.\d{3}Z$/, 'Z');
}

/** Date locale (AAAA-MM-JJ) d'un jour passé. */
export function dateLocale(decalageJours = 0, maintenant = new Date()): string {
  const d = new Date(maintenant.getFullYear(), maintenant.getMonth(), maintenant.getDate() - decalageJours);
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const jj = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${mm}-${jj}`;
}

/** Jours écoulés depuis le dernier `jourSemaine` (0 = dimanche) strictement avant aujourd'hui : 1 à 7. */
export function joursDepuis(jourSemaine: number, maintenant = new Date()): number {
  const ecart = (maintenant.getDay() - jourSemaine + 7) % 7;
  return ecart === 0 ? 7 : ecart;
}

export const OBJETS: Label[] = ['phone', 'keys', 'wallet'];

export function decisionDuJour(maintenant = new Date()): Decision {
  return {
    schema_version: '0.1.0',
    id: 'msg_decision_demo',
    type: 'decision.created',
    timestamp: isoLocal('08:31', 0, maintenant),
    source: 'backend',
    event_id: 'evt_demo_0042',
    context_id: 'msg_contexte_demo',
    observation_ids: ['msg_objets_vus_demo'],
    status: 'evaluated',
    alert: true,
    missing_objects: ['wallet'],
    message: 'Pensez à vérifier votre portefeuille avant de partir.',
    justification:
      "La porte est ouverte, un mouvement est détecté et le portefeuille attendu n'apparaît pas sur l'image. Un rendez-vous est prévu à 10:00.",
  };
}

export function rendezVousDuJour(maintenant = new Date()) {
  return { titre: 'Rendez-vous à la banque', heure: isoLocal('10:00', 0, maintenant) };
}

export function etatInitial(maintenant = new Date()): EtatServeur {
  return {
    collecte: 'active',
    pause_jusqua: null,
    objets_suivis: OBJETS,
    decision_du_jour: decisionDuJour(maintenant),
    observations: [
      { label: 'phone', etat: 'vu' },
      { label: 'keys', etat: 'vu' },
      { label: 'wallet', etat: 'non_repere' },
    ],
    rendez_vous: rendezVousDuJour(maintenant),
  };
}

function decisionPassee(id: string, label: Label, heure: string, jours: number, maintenant: Date): Decision {
  const possessif = label === 'keys' ? 'vos clés' : label === 'wallet' ? 'votre portefeuille' : 'votre téléphone';
  return {
    ...decisionDuJour(maintenant),
    id,
    event_id: `evt_${id}`,
    timestamp: isoLocal(heure, jours, maintenant),
    missing_objects: [label],
    message: `Pensez à vérifier ${possessif} avant de partir.`,
  };
}

/** Alertes de la semaine (maquette « Alertes ») : jeudi les clés, mardi le portefeuille, lundi la reprise. */
export function alertesInitiales(maintenant = new Date()): ElementAlertes[] {
  const j = joursDepuis(4, maintenant);
  const m = joursDepuis(2, maintenant);
  const jeudi: AlertePassee = {
    decision: decisionPassee('msg_jeudi', 'keys', '08:41', j, maintenant),
    reponse: 'ignore',
    repondue_a: isoLocal('08:42', j, maintenant),
    detail: 'La caméra hésitait entre les clés et un badge.',
    observations: [
      { label: 'phone', etat: 'vu' },
      { label: 'keys', etat: 'a_verifier' },
      { label: 'wallet', etat: 'vu' },
    ],
    rendez_vous: null,
  };
  const mardi: AlertePassee = {
    decision: decisionPassee('msg_mardi', 'wallet', '08:27', m, maintenant),
    reponse: 'confirm',
    repondue_a: isoLocal('08:28', m, maintenant),
    detail: 'Il était dans votre poche.',
    observations: [
      { label: 'phone', etat: 'vu' },
      { label: 'keys', etat: 'vu' },
      { label: 'wallet', etat: 'non_repere' },
    ],
    rendez_vous: null,
  };
  return [
    jeudi,
    mardi,
    {
      type: 'collecte',
      id: 'evt_reprise',
      heure: isoLocal('12:10', m + 1, maintenant),
      titre: 'La caméra a repris',
      detail: 'Après une pause commencée à 9:00.',
    },
  ];
}

export function alerteDuJour(maintenant = new Date()): AlertePassee {
  const etat = etatInitial(maintenant);
  return {
    decision: decisionDuJour(maintenant),
    reponse: null,
    repondue_a: null,
    observations: etat.observations,
    rendez_vous: etat.rendez_vous,
  };
}

/** Historique de la maquette : sept jours, départ habituel, événements groupés par jour. */
export function historiqueInitial(maintenant = new Date()): Historique {
  // Départs par jour de la semaine (maquette) ; aujourd'hui, le départ de 08:37 du scénario pilote.
  const parJour: Record<number, [string | null, Historique['jours'][number]['etat']]> = {
    1: ['08:37', 'vu'],
    2: ['08:29', 'vu'],
    3: ['08:33', 'vu'],
    4: ['08:41', 'a_verifier'],
    5: ['08:30', 'vu'],
    6: [null, null],
    0: [null, null],
  };
  return {
    jours: Array.from({ length: 7 }, (_, i) => {
      const recul = 6 - i;
      const jour = new Date(maintenant.getFullYear(), maintenant.getMonth(), maintenant.getDate() - recul).getDay();
      const [depart, etat] = recul === 0 ? (['08:37', 'vu'] as const) : parJour[jour];
      return { date: dateLocale(recul, maintenant), depart, etat };
    }),
    habitude: { heure: '08:30', jours: [1, 2, 3, 4, 5] },
    evenements: [
      {
        id: 'ev1',
        heure: isoLocal('08:37', 0, maintenant),
        titre: 'Départ, tous les objets vus',
        detail: 'Le portefeuille est apparu dans le champ.',
        etat: 'vu',
      },
      {
        id: 'ev2',
        heure: isoLocal('08:33', 0, maintenant),
        titre: 'Vous avez répondu : dans 5 min',
        detail: 'Rappel prévu à 08:36.',
        etat: 'neutre',
      },
      {
        id: 'ev3',
        heure: isoLocal('08:31', 0, maintenant),
        titre: 'Portefeuille non repéré',
        detail: 'Rendez-vous à la banque à 10:00.',
        etat: 'non_repere',
      },
      {
        id: 'ev4',
        heure: isoLocal('08:41', joursDepuis(4, maintenant), maintenant),
        titre: 'Clés à vérifier',
        detail: "Vous avez choisi d'ignorer.",
        etat: 'a_verifier',
      },
    ],
  };
}

export function reglagesInitiaux(maintenant = new Date()): Reglages {
  return {
    consentements: {
      camera: true,
      capteurs: true,
      agenda: true,
      habitudes: true,
      horodatage: isoLocal('20:00', 8, maintenant),
    },
    conservation: 'jamais',
    objets: OBJETS,
    plage: { debut: '07:30', fin: '09:30', jours: [1, 2, 3, 4, 5] },
    frequence: 'chaque_depart',
    collecte_active: true,
    pause_jusqua: null,
  };
}

export const reponseQuestion: ReponseQuestion = {
  synthese: 'Vous êtes parti cinq fois, vers 8 h 32 en moyenne. Deux départs ont demandé une vérification.',
  detail:
    "Jeudi, la caméra hésitait sur les clés. Lundi, le portefeuille n'était pas dans le champ, et vous l'avez pris à 08:37.",
  certitude: 'moyenne',
  raison_certitude: "samedi et dimanche, la caméra n'a vu aucun départ. Je ne sais pas si vous êtes sorti.",
  serie: [
    { jour: 'Mar', heure: '8:29', etat: 'vu' },
    { jour: 'Mer', heure: '8:33', etat: 'vu' },
    { jour: 'Jeu', heure: '8:41', etat: 'a_verifier' },
    { jour: 'Ven', heure: '8:30', etat: 'vu' },
    { jour: 'Lun', heure: '8:37', etat: 'non_repere' },
  ],
  suggestions: ['Quel objet est le plus souvent à vérifier ?', 'Et le lundi ?'],
};

/** Résultats du laboratoire vision (maquette « Vision ») ; cadres normalisés dans l'image. */
export const analyses: Record<ModeleVision, AnalyseVision> = {
  'yolo-world': {
    modele: 'yolo-world',
    duree_ms: 480,
    seuil: 0.35,
    objets: [
      { label: 'phone', confidence: 0.936, cadre: { x: 0.144, y: 0.628, l: 0.267, h: 0.139 } },
      { label: 'keys', confidence: 0.81, cadre: { x: 0.421, y: 0.649, l: 0.185, h: 0.128 } },
      { label: 'wallet', confidence: 0.12 },
    ],
  },
  moondream2: {
    modele: 'moondream2',
    duree_ms: 9200,
    seuil: 0.5,
    description: 'Un téléphone noir et un trousseau de clés sur un plateau rond.',
    objets: [{ label: 'phone' }, { label: 'keys' }],
  },
  'llava-7b': {
    modele: 'llava-7b',
    duree_ms: 92400,
    seuil: 0.5,
    description:
      "Un téléphone noir posé à côté d'un trousseau de deux clés, sur un plateau rond en bois clair. Aucun portefeuille n'est visible.",
    objets: [{ label: 'phone' }, { label: 'keys' }],
  },
};

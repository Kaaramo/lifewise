/** Interface unique de toutes les données de l'application (plan, tâche 4 ; SPEC §10). */
import type {
  ElementAlertes,
  AnalyseVision,
  Decision,
  EtatServeur,
  Historique,
  ImageCapturee,
  Label,
  ModeleVision,
  Reglages,
  ReponseQuestion,
  ReponseUtilisateur,
} from '../contrat/schemas';
import type { Role } from '../stockage';

export type CodeErreurApi = 'injoignable' | 'delai' | 'non_autorise' | 'code_refuse' | 'invalide' | 'indisponible';

export class ErreurApi extends Error {
  readonly code: CodeErreurApi;

  constructor(code: CodeErreurApi, message?: string) {
    super(message ?? code);
    this.name = 'ErreurApi';
    this.code = code;
  }
}

export function estErreurApi(e: unknown, code?: CodeErreurApi): e is ErreurApi {
  return e instanceof ErreurApi && (code === undefined || e.code === code);
}

export interface ResultatImage {
  /** Score de la personne détectée sur l'image (0 à 1), si le serveur le renvoie. */
  personne?: number;
  porteOuverte?: boolean;
  /** Cadre normalisé (0 à 1) de la personne dans l'image envoyée. */
  cadrePersonne?: { x: number; y: number; l: number; h: number };
}

export interface ApiLifewise {
  /** Joignabilité du serveur, sans jeton. Ne lève jamais. */
  sante(hote?: string): Promise<boolean>;
  relier(code: string, role: Role, hote?: string): Promise<{ jeton: string; nomBoitier: string }>;
  etat(): Promise<EtatServeur>;
  alertesEnAttente(): Promise<Decision[]>;
  alertes(jours: number): Promise<ElementAlertes[]>;
  repondre(m: ReponseUtilisateur): Promise<void>;
  historique(jours: number): Promise<Historique>;
  reglages(): Promise<Reglages>;
  modifierReglages(p: Partial<Reglages>): Promise<Reglages>;
  effacerHistorique(): Promise<void>;
  corriger(observationId: string, c: { label: Label; present: boolean }[]): Promise<void>;
  question(q: string): Promise<ReponseQuestion>;
  envoyerImage(uri: string, m: ImageCapturee): Promise<ResultatImage>;
  analyser(uri: string, modele: ModeleVision): Promise<AnalyseVision>;
}

/** Délais en millisecondes (SPEC §10.2). */
export const DELAIS = {
  defaut: 5_000,
  image: 10_000,
  direct: 10_000,
  photo: 150_000,
  question: 20_000,
} as const;

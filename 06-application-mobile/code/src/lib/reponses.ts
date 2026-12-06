/**
 * Réponses aux alertes et file hors réseau (SPEC §5.5, §10.2). Une réponse qui ne part pas est gardée dans
 * AsyncStorage et renvoyée au retour du réseau avec le MÊME `id` : le backend ne l'applique qu'une fois.
 */
import NetInfo from '@react-native-community/netinfo';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Crypto from 'expo-crypto';

import { api, estErreurApi } from './api';
import {
  reponseUtilisateurSchema,
  type Action,
  type Decision,
  type ReponseUtilisateur,
} from './contrat/schemas';

const CLE_FILE = 'lifewise.file_reponses';
const CLE_REPONDUES = 'lifewise.reponses_donnees';

export interface ReponseLocale {
  action: Action;
  timestamp: string;
}

type Auditeur = (decisionId: string, action: Action) => void;
const auditeurs = new Set<Auditeur>();

/** Prévient les autres modules (notifications, magasin des alertes) qu'une décision a reçu sa réponse. */
export function surReponse(a: Auditeur): () => void {
  auditeurs.add(a);
  return () => {
    auditeurs.delete(a);
  };
}

export function construireReponse(d: Decision, a: Action, maintenant: Date = new Date()): ReponseUtilisateur {
  return {
    schema_version: '0.1.0',
    id: Crypto.randomUUID(),
    type: 'user.response',
    timestamp: maintenant.toISOString(),
    source: 'mobile',
    event_id: d.event_id,
    decision_id: d.id,
    action: a,
  };
}

async function lireFile(): Promise<ReponseUtilisateur[]> {
  const brut = await AsyncStorage.getItem(CLE_FILE);
  if (!brut) return [];
  try {
    const liste: unknown = JSON.parse(brut);
    if (!Array.isArray(liste)) return [];
    return liste.flatMap((m) => {
      const r = reponseUtilisateurSchema.safeParse(m);
      return r.success ? [r.data] : [];
    });
  } catch {
    return [];
  }
}

async function ecrireFile(file: ReponseUtilisateur[]): Promise<void> {
  await AsyncStorage.setItem(CLE_FILE, JSON.stringify(file));
}

async function lireRepondues(): Promise<Record<string, ReponseLocale>> {
  const brut = await AsyncStorage.getItem(CLE_REPONDUES);
  if (!brut) return {};
  try {
    return JSON.parse(brut) as Record<string, ReponseLocale>;
  } catch {
    return {};
  }
}

async function marquerRepondue(m: ReponseUtilisateur): Promise<void> {
  const repondues = await lireRepondues();
  repondues[m.decision_id] = { action: m.action, timestamp: m.timestamp };
  await AsyncStorage.setItem(CLE_REPONDUES, JSON.stringify(repondues));
  auditeurs.forEach((a) => a(m.decision_id, m.action));
}

function erreurReseau(e: unknown): boolean {
  return estErreurApi(e, 'injoignable') || estErreurApi(e, 'delai');
}

/**
 * Envoie la réponse. Hors réseau, elle part en file et la décision est tout de même marquée répondue sur le
 * téléphone : l'utilisateur a répondu, l'écran le montre.
 */
export async function repondre(d: Decision, a: Action): Promise<'envoyee' | 'en_file'> {
  const m = construireReponse(d, a);
  reponseUtilisateurSchema.parse(m);
  try {
    await api().repondre(m);
    await marquerRepondue(m);
    return 'envoyee';
  } catch (e) {
    if (!erreurReseau(e)) throw e;
    const file = await lireFile();
    await ecrireFile([...file.filter((x) => x.decision_id !== m.decision_id), m]);
    await marquerRepondue(m);
    return 'en_file';
  }
}

let renvoiEnCours: Promise<number> | null = null;

/** Renvoie les réponses en attente, dans l'ordre. S'arrête au premier échec réseau. Un seul renvoi à la fois. */
export function viderFile(): Promise<number> {
  if (renvoiEnCours) return renvoiEnCours;
  renvoiEnCours = (async () => {
    let envoyees = 0;
    try {
      let file = await lireFile();
      while (file.length > 0) {
        const [premiere, ...reste] = file;
        try {
          await api().repondre(premiere);
          envoyees += 1;
        } catch (e) {
          if (erreurReseau(e)) break;
          // Refus définitif (message invalide, liaison perdue) : il ne passera jamais, on le retire de la file.
        }
        file = reste;
        await ecrireFile(file);
      }
    } finally {
      renvoiEnCours = null;
    }
    return envoyees;
  })();
  return renvoiEnCours;
}

export async function estRepondue(decisionId: string): Promise<boolean> {
  return (await lireRepondues())[decisionId] !== undefined;
}

export async function reponseDonnee(decisionId: string): Promise<ReponseLocale | null> {
  return (await lireRepondues())[decisionId] ?? null;
}

export async function reponsesEnFile(): Promise<number> {
  return (await lireFile()).length;
}

/** Renvoie la file au démarrage puis à chaque retour du réseau. Renvoie la fonction d'arrêt. */
export function demarrerRenvoi(): () => void {
  void viderFile();
  return NetInfo.addEventListener((etat) => {
    if (etat.isConnected) void viderFile();
  });
}

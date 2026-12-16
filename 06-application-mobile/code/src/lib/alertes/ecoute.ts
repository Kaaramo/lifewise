/**
 * Écoute des alertes (SPEC §10.3) : `GET /alerts?statut=en_attente` toutes les 2 s (1 s pendant 60 s après un départ
 * simulé), seulement au premier plan. Chaque décision nouvelle et valide déclenche une notification locale. Trois
 * appels consécutifs sans réponse font passer le boîtier à « injoignable » ; le premier appel réussi le rétablit.
 */
import { AppState, type AppStateStatus } from 'react-native';

import { api } from '../api';
import { decisionSchema, type Decision } from '../contrat/schemas';
import { presenterAlerte } from '../notifications';
import { estRepondue, surReponse } from '../reponses';
import { definirConnexion, definirEnAttente, retirerDecision, type EtatConnexion } from './magasin';

export type { EtatConnexion } from './magasin';

export const INTERVALLE = 2_000;
export const INTERVALLE_RAPIDE = 1_000;
export const DUREE_RAPIDE = 60_000;
export const ECHECS_AVANT_INJOIGNABLE = 3;

let rapideJusqua = 0;

/** Passe l'écoute à une seconde pendant une minute (départ simulé, SPEC §10.3). */
export function accelerer(maintenant = Date.now()): void {
  rapideJusqua = maintenant + DUREE_RAPIDE;
}

function intervalleCourant(): number {
  return Date.now() < rapideJusqua ? INTERVALLE_RAPIDE : INTERVALLE;
}

async function rendezVousDe(d: Decision): Promise<{ heure: string } | null> {
  try {
    const e = await api().etat();
    return e.decision_du_jour?.id === d.id && e.rendez_vous ? { heure: e.rendez_vous.heure } : null;
  } catch {
    return null;
  }
}

/** Un passage : lit les alertes, valide chacune, notifie les nouvelles. Lève si le boîtier ne répond pas. */
export async function passage(): Promise<Decision[]> {
  const brutes: unknown[] = await api().alertesEnAttente();
  const valides: Decision[] = [];
  for (const brute of brutes) {
    const r = decisionSchema.safeParse(brute);
    if (!r.success || !r.data.alert) continue;
    if (await estRepondue(r.data.id)) continue;
    valides.push(r.data);
  }
  for (const d of valides) {
    await presenterAlerte(d, await rendezVousDe(d));
  }
  definirEnAttente(valides);
  return valides;
}

/**
 * Démarre l'écoute. Le premier passage part tout de suite. Renvoie la fonction d'arrêt.
 * `rappel` reçoit chaque changement de joignabilité.
 */
export function demarrerEcoute(rappel: (etat: EtatConnexion) => void = () => {}): () => void {
  let arrete = false;
  let minuteur: ReturnType<typeof setTimeout> | null = null;
  let echecs = 0;
  let premierPlan = AppState.currentState !== 'background';
  let enCours = false;

  function signaler(e: EtatConnexion) {
    definirConnexion(e);
    rappel(e);
  }

  async function tourner() {
    minuteur = null;
    if (arrete || !premierPlan || enCours) return;
    enCours = true;
    try {
      await passage();
      echecs = 0;
      signaler('joignable');
    } catch {
      echecs += 1;
      if (echecs >= ECHECS_AVANT_INJOIGNABLE) signaler('injoignable');
    } finally {
      enCours = false;
    }
    planifier();
  }

  function planifier() {
    if (arrete || !premierPlan || minuteur) return;
    minuteur = setTimeout(() => void tourner(), intervalleCourant());
  }

  const abonnement = AppState.addEventListener('change', (s: AppStateStatus) => {
    const avant = premierPlan;
    premierPlan = s === 'active';
    if (!premierPlan && minuteur) {
      clearTimeout(minuteur);
      minuteur = null;
    }
    if (premierPlan && !avant) void tourner();
  });

  const desabonnerReponses = surReponse((decisionId) => retirerDecision(decisionId));

  void tourner();

  return () => {
    arrete = true;
    if (minuteur) clearTimeout(minuteur);
    abonnement.remove();
    desabonnerReponses();
  };
}

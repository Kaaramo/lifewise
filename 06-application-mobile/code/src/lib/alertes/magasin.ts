/** Magasin partagé des alertes en attente et de la joignabilité du boîtier (accueil, onglet Alertes, réglages). */
import { useSyncExternalStore } from 'react';

import type { Decision } from '../contrat/schemas';

export type EtatConnexion = 'joignable' | 'injoignable';

interface EtatMagasin {
  enAttente: Decision[];
  connexion: EtatConnexion;
  /** Incrémenté à chaque passage réussi : les écrans s'en servent pour se rafraîchir. */
  version: number;
}

let etat: EtatMagasin = { enAttente: [], connexion: 'joignable', version: 0 };
const auditeurs = new Set<() => void>();

function publier(suivant: EtatMagasin): void {
  etat = suivant;
  auditeurs.forEach((a) => a());
}

export function lireMagasin(): EtatMagasin {
  return etat;
}

export function definirEnAttente(enAttente: Decision[]): void {
  const memes =
    enAttente.length === etat.enAttente.length && enAttente.every((d, i) => d.id === etat.enAttente[i]?.id);
  publier({ ...etat, enAttente: memes ? etat.enAttente : enAttente, version: etat.version + 1 });
}

export function retirerDecision(decisionId: string): void {
  publier({ ...etat, enAttente: etat.enAttente.filter((d) => d.id !== decisionId), version: etat.version + 1 });
}

export function definirConnexion(connexion: EtatConnexion): void {
  if (connexion !== etat.connexion) publier({ ...etat, connexion });
}

export function reinitialiserMagasin(): void {
  publier({ enAttente: [], connexion: 'joignable', version: 0 });
}

function abonner(a: () => void): () => void {
  auditeurs.add(a);
  return () => {
    auditeurs.delete(a);
  };
}

export function useAlertes(): EtatMagasin {
  return useSyncExternalStore(abonner, lireMagasin, lireMagasin);
}

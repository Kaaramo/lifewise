/**
 * Découverte et fin de liaison (SPEC §5.3, §7). Pas de balayage du réseau en V1 : l'adresse mémorisée, puis
 * l'adresse de démonstration de `app.json`.
 */
import { router } from 'expo-router';

import { api, extra } from './api';
import { adresseServeurSchema } from './contrat/schemas';
import { demanderNotifications } from './permissions';
import {
  consentementsEnvoyes,
  enregistrerLiaison,
  lireConservation,
  lireEtatLocal,
  marquerConsentementsEnvoyes,
  type Role,
} from './stockage';

export const DELAI_RECHERCHE = 5_000;

export function candidatsDecouverte(memorise: string | null, parDefaut: string | undefined): string[] {
  return [memorise, parDefaut].filter((h, i, l): h is string => Boolean(h) && l.indexOf(h) === i);
}

/** Premier hôte qui répond à /sante, ou null. */
export async function decouvrir(): Promise<string | null> {
  const etat = await lireEtatLocal();
  for (const hote of candidatsDecouverte(etat.serveur, extra().serveurParDefaut)) {
    if (await api().sante(hote)) return hote;
  }
  return null;
}

export function adresseValide(adresse: string): boolean {
  return adresseServeurSchema.safeParse({ adresse: adresse.trim() }).success;
}

/** « http://192.168.1.24:8000 » → « 192.168.1.24 ». */
export function hoteAffiche(adresse: string): string {
  return adresse.replace(/^https?:\/\//, '').replace(/:\d+$/, '');
}

/** Envoie les consentements enregistrés à l'étape 1, une fois la liaison faite (SPEC §5.2). Sans bloquer. */
export async function envoyerConsentements(): Promise<void> {
  if (await consentementsEnvoyes()) return;
  const etat = await lireEtatLocal();
  if (!etat.consentements) return;
  try {
    await api().modifierReglages({ consentements: etat.consentements, conservation: await lireConservation() });
    await marquerConsentementsEnvoyes();
  } catch {
    // Renvoyés au prochain lancement : `envoyerConsentements` est rappelé par l'accueil.
  }
}

/** Relie, mémorise le jeton, puis ouvre l'écran du rôle sans retour possible vers l'entrée. */
export async function relierEtEntrer(code: string, role: Role, hote: string): Promise<void> {
  const { jeton, nomBoitier } = await api().relier(code, role, hote);
  await enregistrerLiaison(hote, jeton, nomBoitier);
  if (router.canDismiss()) router.dismissAll();
  if (role === 'camera') {
    router.replace('/camera-boitier');
    return;
  }
  await envoyerConsentements();
  await demanderNotifications();
  router.replace('/(onglets)/accueil');
}

/**
 * Stockage local (SPEC §4.12) : rôle, consentements, adresse du serveur dans AsyncStorage ; jeton de liaison chiffré
 * dans expo-secure-store. Le jeton n'est jamais écrit dans les journaux.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

import { consentementsSchema, conservationSchema, type Consentements, type Conservation } from './contrat/schemas';

export type Role = 'utilisateur' | 'camera';

export interface EtatLocal {
  role: Role | null;
  consentements: Consentements | null;
  jeton: string | null;
  serveur: string | null;
}

export const CLES = {
  role: 'lifewise.role',
  consentements: 'lifewise.consentements',
  conservation: 'lifewise.conservation',
  serveur: 'lifewise.serveur',
  nomBoitier: 'lifewise.nom_boitier',
  jeton: 'lifewise.jeton',
  consentementsEnvoyes: 'lifewise.consentements_envoyes',
} as const;

/** Le web (rendu de vérification) n'a pas de trousseau : le jeton y passe par AsyncStorage. */
const trousseauDisponible = Platform.OS !== 'web';

async function lireJeton(): Promise<string | null> {
  if (!trousseauDisponible) return AsyncStorage.getItem(CLES.jeton);
  return SecureStore.getItemAsync(CLES.jeton);
}

async function ecrireJeton(jeton: string): Promise<void> {
  if (!trousseauDisponible) {
    await AsyncStorage.setItem(CLES.jeton, jeton);
    return;
  }
  await SecureStore.setItemAsync(CLES.jeton, jeton);
}

async function effacerJeton(): Promise<void> {
  if (!trousseauDisponible) {
    await AsyncStorage.removeItem(CLES.jeton);
    return;
  }
  await SecureStore.deleteItemAsync(CLES.jeton);
}

function lireJson<T>(brut: string | null, valider: (v: unknown) => T | null): T | null {
  if (!brut) return null;
  try {
    return valider(JSON.parse(brut));
  } catch {
    return null;
  }
}

export async function lireEtatLocal(): Promise<EtatLocal> {
  const [role, consentements, serveur, jeton] = await Promise.all([
    AsyncStorage.getItem(CLES.role),
    AsyncStorage.getItem(CLES.consentements),
    AsyncStorage.getItem(CLES.serveur),
    lireJeton(),
  ]);
  return {
    role: role === 'utilisateur' || role === 'camera' ? role : null,
    consentements: lireJson(consentements, (v) => {
      const r = consentementsSchema.safeParse(v);
      return r.success ? r.data : null;
    }),
    jeton,
    serveur,
  };
}

export async function enregistrerRole(role: Role): Promise<void> {
  await AsyncStorage.setItem(CLES.role, role);
}

export async function enregistrerConsentements(c: Consentements, conservation: Conservation): Promise<void> {
  await AsyncStorage.multiSet([
    [CLES.consentements, JSON.stringify(c)],
    [CLES.conservation, conservation],
  ]);
  await AsyncStorage.removeItem(CLES.consentementsEnvoyes);
}

export async function lireConservation(): Promise<Conservation> {
  const brut = await AsyncStorage.getItem(CLES.conservation);
  const r = conservationSchema.safeParse(brut);
  return r.success ? r.data : 'jamais';
}

/** Vrai quand les consentements ont déjà été envoyés au serveur après la liaison. */
export async function consentementsEnvoyes(): Promise<boolean> {
  return (await AsyncStorage.getItem(CLES.consentementsEnvoyes)) === 'oui';
}

export async function marquerConsentementsEnvoyes(): Promise<void> {
  await AsyncStorage.setItem(CLES.consentementsEnvoyes, 'oui');
}

/** Adresse mémorisée, sans liaison : la découverte l'essaie en premier (SPEC §5.3). */
export async function enregistrerServeur(serveur: string): Promise<void> {
  await AsyncStorage.setItem(CLES.serveur, serveur);
}

export async function enregistrerLiaison(serveur: string, jeton: string, nomBoitier?: string): Promise<void> {
  await AsyncStorage.setItem(CLES.serveur, serveur);
  if (nomBoitier) await AsyncStorage.setItem(CLES.nomBoitier, nomBoitier);
  await ecrireJeton(jeton);
}

/** Efface le jeton ; l'adresse reste mémorisée pour se relier plus vite. */
export async function oublierLiaison(): Promise<void> {
  await effacerJeton();
}

/** Retour à zéro du rôle caméra (« Arrêter ») : rôle et jeton effacés. */
export async function oublierRole(): Promise<void> {
  await AsyncStorage.removeItem(CLES.role);
  await effacerJeton();
}

export async function lireNomBoitier(): Promise<string | null> {
  return AsyncStorage.getItem(CLES.nomBoitier);
}

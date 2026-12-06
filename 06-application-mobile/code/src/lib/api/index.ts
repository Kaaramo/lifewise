/** Choix de l'implémentation : démonstration en mémoire ou serveur local (SPEC §16, `extra.modeDemo`). */
import Constants from 'expo-constants';

import { creerApiDemo } from './demo';
import { creerApiHttp } from './http';
import type { ApiLifewise } from './types';

export { surLiaisonPerdue } from './evenements';
export { ErreurApi, estErreurApi, DELAIS } from './types';
export type { ApiLifewise, CodeErreurApi, ResultatImage } from './types';

interface Extra {
  modeDemo?: boolean;
  serveurParDefaut?: string;
  detectionMouvement?: boolean;
  BLUETOOTH_LIAISON?: boolean;
}

export function extra(): Extra {
  return (Constants.expoConfig?.extra ?? {}) as Extra;
}

export function modeDemo(): boolean {
  return extra().modeDemo === true || process.env.EXPO_PUBLIC_MODE_DEMO === '1';
}

let instance: ApiLifewise | null = null;

export function api(): ApiLifewise {
  if (!instance) instance = modeDemo() ? creerApiDemo() : creerApiHttp();
  return instance;
}

/** Pour les tests : remplace l'implémentation courante. */
export function definirApi(a: ApiLifewise | null): void {
  instance = a;
}

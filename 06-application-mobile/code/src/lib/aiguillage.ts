/** Aiguillage au démarrage selon l'état local (SPEC §7). Fonction pure, testée à part. */
import type { EtatLocal } from './stockage';

export type Destination =
  | '/bienvenue'
  | '/consentement'
  | '/relier'
  | '/relier?role=camera'
  | '/(onglets)/accueil'
  | '/camera-boitier';

export function destinationDemarrage(e: EtatLocal): Destination {
  const relie = Boolean(e.jeton && e.serveur);
  if (e.role === 'camera') return relie ? '/camera-boitier' : '/relier?role=camera';
  if (e.role === 'utilisateur') {
    if (!e.consentements) return '/consentement';
    return relie ? '/(onglets)/accueil' : '/relier';
  }
  return '/bienvenue';
}

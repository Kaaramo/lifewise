/**
 * Modification d'un réglage (SPEC §5.10) : l'écran change tout de suite ; si l'enregistrement échoue, l'ancienne
 * valeur revient avec « Le réglage n'a pas pu être enregistré. ».
 */
import { afficherToast } from '../components/toast';
import { textes } from '../textes';
import { api } from './api';
import type { Reglages } from './contrat/schemas';

export async function modifierAvecRetour<K extends keyof Reglages>(
  cle: K,
  valeur: Reglages[K],
  courant: Reglages,
): Promise<Reglages> {
  try {
    return await api().modifierReglages({ [cle]: valeur } as Partial<Reglages>);
  } catch {
    afficherToast(textes.commun.reglageNonEnregistre);
    return courant;
  }
}

/** Plusieurs champs d'un coup (pause et arrêt de la collecte). */
export async function modifierPlusieursAvecRetour(p: Partial<Reglages>, courant: Reglages): Promise<Reglages> {
  try {
    return await api().modifierReglages(p);
  } catch {
    afficherToast(textes.commun.reglageNonEnregistre);
    return courant;
  }
}

/** Ajoute ou retire 15 minutes à une heure « 7:30 », bornée à la journée. */
export function decalerHeure(hhmm: string, minutes: number): string {
  const [h, m] = hhmm.split(':').map(Number);
  const total = Math.min(23 * 60 + 45, Math.max(0, h * 60 + m + minutes));
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
}

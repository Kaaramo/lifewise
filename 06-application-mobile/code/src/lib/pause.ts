/** Durées de pause (SPEC §5.11) : une heure, jusqu'à 18:00, ou jusqu'au début de la plage surveillée de demain. */
import type { Plage } from './contrat/schemas';
import { heureCourte } from './heures';

export type ChoixPause = 'heure' | 'soir' | 'demain';

export const HEURE_DU_SOIR = '18:00';

function aHeure(base: Date, hhmm: string, decalageJours = 0): Date {
  const [h, m] = hhmm.split(':').map(Number);
  return new Date(base.getFullYear(), base.getMonth(), base.getDate() + decalageJours, h, m, 0, 0);
}

export function finDePause(choix: ChoixPause, maintenant: Date, plage: Pick<Plage, 'debut'> & Partial<Plage>): Date {
  if (choix === 'heure') return new Date(maintenant.getTime() + 3_600_000);
  if (choix === 'soir') {
    const soir = aHeure(maintenant, HEURE_DU_SOIR);
    return soir.getTime() > maintenant.getTime() ? soir : aHeure(maintenant, HEURE_DU_SOIR, 1);
  }
  return aHeure(maintenant, plage.debut, 1);
}

/** « 9:31 », « 18:00 », « demain 7:30 ». */
export function libelleFin(choix: ChoixPause, fin: Date): string {
  return choix === 'demain' ? `demain ${heureCourte(fin)}` : heureCourte(fin);
}

/** Retrouve le choix qui a produit une fin de pause, pour l'afficher actif à la réouverture de l'écran. */
export function choixDepuisFin(fin: Date, maintenant: Date, plage: Pick<Plage, 'debut'> & Partial<Plage>): ChoixPause | null {
  const choix: ChoixPause[] = ['soir', 'demain'];
  return choix.find((c) => finDePause(c, maintenant, plage).getTime() === fin.getTime()) ?? null;
}

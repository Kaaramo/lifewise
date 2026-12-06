/**
 * Heures et jours affichés. Le contrat est en UTC ; tout s'affiche dans le fuseau du téléphone.
 * Données : « 08:31 ». Phrases de synthèse : « 8 h 30 ». Durées de pause : « 9:31 ».
 */

const JOURS_COURTS = ['DIM', 'LUN', 'MAR', 'MER', 'JEU', 'VEN', 'SAM'] as const;
const JOURS_LONGS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'] as const;
const MOIS = [
  'janvier', 'février', 'mars', 'avril', 'mai', 'juin',
  'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre',
] as const;

function deuxChiffres(n: number): string {
  return n < 10 ? `0${n}` : String(n);
}

function enDate(valeur: string | Date): Date {
  return valeur instanceof Date ? valeur : new Date(valeur);
}

/** « 2026-12-07T07:31:00Z » vu depuis le Maroc → « 08:31 ». */
export function heureLocale(isoUtc: string | Date): string {
  const d = enDate(isoUtc);
  if (Number.isNaN(d.getTime())) return '';
  return `${deuxChiffres(d.getHours())}:${deuxChiffres(d.getMinutes())}`;
}

/** Heure sans zéro initial : « 9:31 », « 18:00 ». */
export function heureCourte(valeur: string | Date): string {
  const d = enDate(valeur);
  if (Number.isNaN(d.getTime())) return '';
  return `${d.getHours()}:${deuxChiffres(d.getMinutes())}`;
}

/** « 08:30 » → « 8 h 30 » ; « 10:05 » → « 10 h 05 ». Espaces insécables : l'heure ne se coupe jamais en fin de ligne. */
export function heureSynthese(hhmm: string): string {
  const m = /^(\d{1,2}):(\d{2})$/.exec(hhmm.trim());
  if (!m) return hhmm;
  return `${Number(m[1])} h ${m[2]}`;
}

/** « 8:30 » ou « 08:30 » → minutes depuis minuit. */
export function minutesDuJour(hhmm: string): number | null {
  const m = /^(\d{1,2}):(\d{2})$/.exec(hhmm.trim());
  if (!m) return null;
  return Number(m[1]) * 60 + Number(m[2]);
}

/** Abréviation du jour en capitales : « MAR ». */
export function jourCourt(iso: string | Date): string {
  const d = enDate(iso);
  if (Number.isNaN(d.getTime())) return '';
  return JOURS_COURTS[d.getDay()];
}

/** « jeudi 3 décembre ». */
export function jourLong(iso: string | Date): string {
  const d = enDate(iso);
  if (Number.isNaN(d.getTime())) return '';
  return `${JOURS_LONGS[d.getDay()]} ${d.getDate()} ${MOIS[d.getMonth()]}`;
}

/** Vrai si les deux dates tombent le même jour, dans le fuseau du téléphone. */
export function memeJour(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

/** Ajoute des minutes à une date ISO et renvoie l'heure locale : utile pour « Rappel prévu à 08:36. ». */
export function heurePlusMinutes(iso: string | Date, minutes: number): string {
  const d = enDate(iso);
  return heureLocale(new Date(d.getTime() + minutes * 60_000));
}

/** Fin d'une pause lisible : « 18:00 » le jour même, « demain 7:30 » le lendemain, sinon « jeudi 3 décembre 7:30 ». */
export function finLisible(fin: string | Date, maintenant: Date = new Date()): string {
  const d = enDate(fin);
  if (Number.isNaN(d.getTime())) return '';
  if (memeJour(d, maintenant)) return heureCourte(d);
  const demain = new Date(maintenant.getFullYear(), maintenant.getMonth(), maintenant.getDate() + 1);
  if (memeJour(d, demain)) return `demain ${heureCourte(d)}`;
  return `${jourLong(d)} ${heureCourte(d)}`;
}

/** « 2026-12-08 » → date locale de ce jour (sans décalage de fuseau). */
export function dateDuJour(aaaaMmJj: string): Date {
  const [a, m, j] = aaaaMmJj.split('-').map(Number);
  return new Date(a, (m ?? 1) - 1, j ?? 1);
}

const NOMS_JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'] as const;

/**
 * Jours de la semaine en mots. `style` « plage » : « en semaine » ; « habitude » : « du lundi au vendredi ».
 * Hors des cas courants, la liste des jours : « lundi, mercredi et vendredi ».
 */
export function joursEnTexte(jours: number[], style: 'plage' | 'habitude'): string {
  const tries = [...new Set(jours)].sort((a, b) => a - b);
  const cle = tries.join(',');
  if (cle === '1,2,3,4,5') return style === 'plage' ? 'en semaine' : 'du lundi au vendredi';
  if (cle === '0,1,2,3,4,5,6') return 'tous les jours';
  if (cle === '0,6') return 'le week-end';
  const noms = [...tries.filter((j) => j !== 0), ...tries.filter((j) => j === 0)].map((j) => NOMS_JOURS[j]);
  if (noms.length <= 1) return noms[0] ?? '';
  return `${noms.slice(0, -1).join(', ')} et ${noms[noms.length - 1]}`;
}

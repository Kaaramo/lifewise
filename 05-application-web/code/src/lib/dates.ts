/** Dates affichées en français (« 10 décembre 2026 », « 3 déc. »). */
const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
const MOIS_COURTS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];

function lire(iso: string): [number, number, number] {
  const [a, m, j] = iso.split('-').map(Number);
  return [a, m - 1, j];
}

export function dateLongue(iso: string): string {
  const [a, m, j] = lire(iso);
  return `${j} ${MOIS[m]} ${a}`;
}

export function dateCourte(iso: string): string {
  const [, m, j] = lire(iso);
  return `${j} ${MOIS_COURTS[m]}`;
}

export function virgule(x: number, decimales = 2): string {
  return x.toFixed(decimales).replace('.', ',');
}

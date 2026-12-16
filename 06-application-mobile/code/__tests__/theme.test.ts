import { textes } from '@/textes';
import { couleurs } from '@/theme/couleurs';
import { typo } from '@/theme/typo';

/** Rassemble toutes les chaînes de textes, y compris celles produites par les fonctions. */
function toutesLesChaines(valeur: unknown, acc: string[] = []): string[] {
  if (typeof valeur === 'string') acc.push(valeur);
  else if (typeof valeur === 'function') {
    const f = valeur as (...a: unknown[]) => unknown;
    const r = f.length === 2 ? f('le portefeuille', 2) : f('08:31');
    toutesLesChaines(r, acc);
  } else if (Array.isArray(valeur)) valeur.forEach((v) => toutesLesChaines(v, acc));
  else if (valeur && typeof valeur === 'object') Object.values(valeur).forEach((v) => toutesLesChaines(v, acc));
  return acc;
}

test('jetons de la charte', () => {
  expect(couleurs.fond).toBe('#0A0A0B');
  expect(couleurs.marque).toBe('#FF7A1A');
  expect(couleurs.nonRepere).toBe('#FF3B4E');
  expect(couleurs.pisteAnneau).toBe('#121315');
});

test('aucun texte sous 13 px hors surtitre et onglet', () => {
  for (const [nom, s] of Object.entries(typo)) {
    if (!['surtitre', 'onglet'].includes(nom)) expect(s.fontSize).toBeGreaterThanOrEqual(13);
    else expect(s.fontSize).toBeGreaterThanOrEqual(12);
  }
});

test('aucun mot interdit dans les textes', () => {
  expect(JSON.stringify(textes)).not.toMatch(/oublié|perdu|surveillance|—/i);
  for (const t of toutesLesChaines(textes)) expect(t).not.toMatch(/oubli|perdu|surveillance|—/i);
});

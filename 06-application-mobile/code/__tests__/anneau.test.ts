import { compteVus, couleursAnneau, etatMoinsSur, tailleAnneau } from '@/lib/anneau';

test('le moins sûr colore les arcs', () =>
  expect(couleursAnneau([{ etat: 'vu' }, { etat: 'vu' }, { etat: 'non_repere' }])).toEqual([
    '#FF3B4E',
    '#FF3B4E',
    '#2A2C30',
  ]));

test('tous vus', () =>
  expect(couleursAnneau([{ etat: 'vu' }, { etat: 'vu' }, { etat: 'vu' }])).toEqual(['#2BD67B', '#2BD67B', '#2BD67B']));

test('à vérifier compte comme vu mais colore en jaune', () =>
  expect(couleursAnneau([{ etat: 'vu' }, { etat: 'a_verifier' }, { etat: 'vu' }])).toEqual([
    '#FFC233',
    '#FFC233',
    '#FFC233',
  ]));

test('deux objets suivis : le troisième arc reste éteint', () =>
  expect(couleursAnneau([{ etat: 'vu' }, { etat: 'vu' }])).toEqual(['#2BD67B', '#2BD67B', '#2A2C30']));

test('aucun objet : tout éteint', () => expect(couleursAnneau([])).toEqual(['#2A2C30', '#2A2C30', '#2A2C30']));

test('compte', () => expect(compteVus([{ etat: 'vu' }, { etat: 'vu' }, { etat: 'non_repere' }])).toEqual({ vus: 2, suivis: 3 }));

test('moins sûr', () => expect(etatMoinsSur([{ etat: 'a_verifier' }, { etat: 'non_repere' }])).toBe('non_repere'));

test('petit écran', () => {
  expect(tailleAnneau(360)).toBe(208);
  expect(tailleAnneau(390)).toBe(232);
});

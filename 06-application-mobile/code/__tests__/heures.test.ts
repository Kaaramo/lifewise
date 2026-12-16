/*
 * Les tests tournent dans un fuseau UTC+1 constant (jest.fuseau.js). Le contrat est en UTC ; l'application affiche
 * dans le fuseau du téléphone.
 */
import { finLisible, heureCourte, heureLocale, heureSynthese, jourCourt, jourLong } from '@/lib/heures';

test('le fuseau d\'essai est bien appliqué', () => {
  expect(new Date('2026-12-07T07:31:00Z').getTimezoneOffset()).toBe(-60);
});

test('heure locale : 07:31 UTC s\'affiche 08:31 à UTC+1', () => {
  expect(heureLocale('2026-12-07T07:31:00Z')).toBe('08:31');
});

test('heure de synthèse', () => {
  expect(heureSynthese('08:30')).toBe('8 h 30');
  expect(heureSynthese('10:05')).toBe('10 h 05');
});

test('heure courte sans zéro initial', () => {
  expect(heureCourte('2026-12-07T08:31:00Z')).toBe('9:31');
  expect(heureCourte('2026-12-07T17:00:00Z')).toBe('18:00');
});

test('jours', () => {
  expect(jourCourt('2026-12-08T08:00:00Z')).toBe('MAR');
  expect(jourLong('2026-12-03T08:00:00Z')).toBe('jeudi 3 décembre');
});

test('fin de pause lisible', () => {
  const lundi = new Date('2026-12-07T08:31:00+01:00');
  expect(finLisible('2026-12-07T17:00:00Z', lundi)).toBe('18:00');
  expect(finLisible('2026-12-08T06:30:00Z', lundi)).toBe('demain 7:30');
});

test('date invalide', () => {
  expect(heureLocale('pas une date')).toBe('');
});

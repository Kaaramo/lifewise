import { heureCourte, heureLocale, heureSynthese, jourCourt, jourLong } from '@/lib/heures';

const tzInitial = process.env.TZ;
afterEach(() => {
  process.env.TZ = tzInitial;
});

test('heure locale au Maroc', () => {
  process.env.TZ = 'Africa/Casablanca';
  expect(heureLocale('2026-12-07T07:31:00Z')).toBe('08:31');
});

test('heure locale en UTC', () => {
  process.env.TZ = 'UTC';
  expect(heureLocale('2026-12-07T07:31:00Z')).toBe('07:31');
});

test('heure de synthèse', () => {
  expect(heureSynthese('08:30')).toBe('8 h 30');
  expect(heureSynthese('10:05')).toBe('10 h 05');
});

test('heure courte sans zéro initial', () => {
  process.env.TZ = 'UTC';
  expect(heureCourte('2026-12-07T09:31:00Z')).toBe('9:31');
  expect(heureCourte('2026-12-07T18:00:00Z')).toBe('18:00');
});

test('jours', () => {
  process.env.TZ = 'UTC';
  expect(jourCourt('2026-12-08T08:00:00Z')).toBe('MAR');
  expect(jourLong('2026-12-03T08:00:00Z')).toBe('jeudi 3 décembre');
});

test('date invalide', () => {
  expect(heureLocale('pas une date')).toBe('');
});

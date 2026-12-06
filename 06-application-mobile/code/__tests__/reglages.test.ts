import { afficherToast } from '@/components/toast';
import { definirApi, ErreurApi, type ApiLifewise } from '@/lib/api';
import type { Reglages } from '@/lib/contrat/schemas';
import { reglagesInitiaux } from '@/lib/demo/donnees';
import { choixDepuisFin, finDePause, libelleFin } from '@/lib/pause';
import { decalerHeure, modifierAvecRetour } from '@/lib/reglages';

jest.mock('@/components/toast', () => ({ afficherToast: jest.fn() }));

process.env.TZ = 'Africa/Casablanca';

const plage = { debut: '07:30', fin: '09:30', jours: [1, 2, 3, 4, 5] };
const lundi831 = new Date('2026-12-07T08:31:00+01:00');
const reglagesPilote: Reglages = reglagesInitiaux(lundi831);

let rejette = false;
const apiSimulee = {
  modifierReglages: jest.fn(async (p: Partial<Reglages>) => {
    if (rejette) throw new ErreurApi('injoignable');
    return { ...reglagesPilote, ...p };
  }),
} as unknown as ApiLifewise;

function apiRejette(_code: 'injoignable') {
  rejette = true;
}

beforeEach(() => {
  rejette = false;
  (afficherToast as jest.Mock).mockClear();
  definirApi(apiSimulee);
});

test('une heure', () => expect(libelleFin('heure', finDePause('heure', lundi831, plage))).toBe('9:31'));

test('le soir', () => expect(libelleFin('soir', finDePause('soir', lundi831, plage))).toBe('18:00'));

test('demain au début de la plage', () =>
  expect(libelleFin('demain', finDePause('demain', lundi831, { debut: '07:30', fin: '09:30', jours: [1, 2, 3, 4, 5] }))).toBe(
    'demain 7:30',
  ));

test('« 18:00 » demandé après 18 h : le lendemain', () => {
  const soir = new Date('2026-12-07T19:10:00+01:00');
  expect(finDePause('soir', soir, plage).getDate()).toBe(8);
});

test('le choix se retrouve depuis la fin', () =>
  expect(choixDepuisFin(finDePause('demain', lundi831, plage), lundi831, plage)).toBe('demain'));

test('retour à l\'ancienne valeur', async () => {
  apiRejette('injoignable');
  const r = await modifierAvecRetour('conservation', '7j', reglagesPilote);
  expect(r.conservation).toBe('jamais');
  expect(afficherToast).toHaveBeenCalledWith("Le réglage n'a pas pu être enregistré.");
});

test('enregistrement réussi', async () => {
  const r = await modifierAvecRetour('frequence', 'si_rendez_vous', reglagesPilote);
  expect(r.frequence).toBe('si_rendez_vous');
  expect(afficherToast).not.toHaveBeenCalled();
});

test('pas de 15 minutes', () => {
  expect(decalerHeure('07:30', 15)).toBe('07:45');
  expect(decalerHeure('00:00', -15)).toBe('00:00');
});

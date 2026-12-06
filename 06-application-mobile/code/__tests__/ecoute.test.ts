import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';

import { demarrerEcoute, INTERVALLE } from '@/lib/alertes/ecoute';
import { lireMagasin, reinitialiserMagasin } from '@/lib/alertes/magasin';
import { definirApi, ErreurApi, type ApiLifewise } from '@/lib/api';
import { fixtures } from '@/lib/contrat/fixtures';

jest.mock('expo-notifications', () => ({
  scheduleNotificationAsync: jest.fn(() => Promise.resolve('notif-1')),
  DEFAULT_ACTION_IDENTIFIER: 'expo.modules.notifications.actions.DEFAULT',
}));
jest.mock('expo-crypto', () => ({ randomUUID: () => '00000000-0000-4000-8000-000000000001' }));

const { scheduleNotificationAsync } = Notifications as jest.Mocked<typeof Notifications>;

let alertes: unknown[] = [];
let injoignable = false;

const apiSimulee = {
  alertesEnAttente: jest.fn(async () => {
    if (injoignable) throw new ErreurApi('injoignable');
    return alertes;
  }),
  etat: jest.fn(async () => {
    throw new ErreurApi('injoignable');
  }),
} as unknown as ApiLifewise;

function apiAlertes(a: unknown[]) {
  alertes = a;
}
function apiRejette(_code: 'injoignable') {
  injoignable = true;
}
/** Un passage de l'écoute. */
async function tic() {
  await jest.advanceTimersByTimeAsync(INTERVALLE);
}

let arreter: (() => void) | null = null;

beforeEach(async () => {
  jest.useFakeTimers();
  alertes = [];
  injoignable = false;
  scheduleNotificationAsync.mockClear();
  await AsyncStorage.clear();
  reinitialiserMagasin();
  definirApi(apiSimulee);
});

afterEach(() => {
  arreter?.();
  arreter = null;
  jest.useRealTimers();
});

test('une seule notification par décision', async () => {
  apiAlertes([fixtures.decision]);
  arreter = demarrerEcoute();
  await tic();
  await tic();
  expect(scheduleNotificationAsync).toHaveBeenCalledTimes(1);
  expect(lireMagasin().enAttente.map((d) => d.id)).toEqual(['msg_decision']);
});

test('décision invalide ignorée', async () => {
  apiAlertes([{ ...fixtures.decision, missing_objects: [] }, { ...fixtures.decision, champ: 'inconnu' }]);
  arreter = demarrerEcoute();
  await tic();
  expect(scheduleNotificationAsync).not.toHaveBeenCalled();
  expect(lireMagasin().enAttente).toEqual([]);
});

test('injoignable après trois échecs', async () => {
  const r = jest.fn();
  apiRejette('injoignable');
  arreter = demarrerEcoute(r); // premier passage immédiat : premier échec
  await jest.advanceTimersByTimeAsync(0);
  await tic(); // deuxième échec
  expect(r).not.toHaveBeenCalledWith('injoignable');
  await tic(); // troisième échec
  expect(r).toHaveBeenCalledWith('injoignable');
  expect(lireMagasin().connexion).toBe('injoignable');
});

test('le premier appel réussi rétablit le boîtier', async () => {
  const r = jest.fn();
  apiRejette('injoignable');
  arreter = demarrerEcoute(r);
  await jest.advanceTimersByTimeAsync(0);
  await tic();
  await tic();
  injoignable = false;
  await tic();
  expect(r).toHaveBeenLastCalledWith('joignable');
  expect(lireMagasin().connexion).toBe('joignable');
});

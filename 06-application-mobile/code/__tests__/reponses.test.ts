import AsyncStorage from '@react-native-async-storage/async-storage';

import { definirApi, ErreurApi, type ApiLifewise } from '@/lib/api';
import { fixtures } from '@/lib/contrat/fixtures';
import { reponseUtilisateurSchema, type ReponseUtilisateur } from '@/lib/contrat/schemas';
import { construireReponse, estRepondue, repondre, viderFile } from '@/lib/reponses';

jest.mock('expo-crypto', () => {
  let n = 0;
  return {
    randomUUID: () => {
      n += 1;
      return `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
    },
  };
});

const envois: ReponseUtilisateur[] = [];
let accepte = true;

const apiSimulee = {
  repondre: jest.fn(async (m: ReponseUtilisateur) => {
    if (!accepte) throw new ErreurApi('injoignable');
    envois.push(m);
  }),
} as unknown as ApiLifewise;

function apiRejette(_code: 'injoignable') {
  accepte = false;
}
function apiAccepte() {
  accepte = true;
}
function dernierEnvoi(): ReponseUtilisateur {
  return envois[envois.length - 1];
}
async function fileLue(): Promise<ReponseUtilisateur[]> {
  return JSON.parse((await AsyncStorage.getItem('lifewise.file_reponses')) ?? '[]') as ReponseUtilisateur[];
}

beforeEach(async () => {
  await AsyncStorage.clear();
  envois.length = 0;
  accepte = true;
  definirApi(apiSimulee);
});

test('message conforme', () =>
  expect(reponseUtilisateurSchema.safeParse(construireReponse(fixtures.decision, 'confirm')).success).toBe(true));

test('le message reprend la décision', () => {
  const m = construireReponse(fixtures.decision, 'remind_5min', new Date('2026-12-07T07:33:00Z'));
  expect(m).toMatchObject({ decision_id: 'msg_decision', event_id: 'evt_0042', source: 'mobile', action: 'remind_5min' });
  expect(m.timestamp).toBe('2026-12-07T07:33:00.000Z');
});

test('hors réseau : mise en file', async () => {
  apiRejette('injoignable');
  expect(await repondre(fixtures.decision, 'ignore')).toBe('en_file');
  expect(await fileLue()).toHaveLength(1);
});

test('renvoi avec le même id, une seule fois', async () => {
  apiRejette('injoignable');
  await repondre(fixtures.decision, 'remind_5min');
  const id = (await fileLue())[0].id;
  apiAccepte();
  expect(await viderFile()).toBe(1);
  expect(dernierEnvoi().id).toBe(id);
  expect(await viderFile()).toBe(0);
  expect(envois).toHaveLength(1);
});

test('deux renvois simultanés n\'envoient qu\'une fois', async () => {
  apiRejette('injoignable');
  await repondre(fixtures.decision, 'confirm');
  apiAccepte();
  const [a, b] = await Promise.all([viderFile(), viderFile()]);
  expect(a + b).toBeGreaterThanOrEqual(1);
  expect(envois).toHaveLength(1);
});

test('déjà répondue', async () => {
  apiAccepte();
  await repondre(fixtures.decision, 'confirm');
  expect(await estRepondue(fixtures.decision.id)).toBe(true);
});

test('répondue même hors réseau', async () => {
  apiRejette('injoignable');
  await repondre(fixtures.decision, 'ignore');
  expect(await estRepondue(fixtures.decision.id)).toBe(true);
});

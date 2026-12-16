import { fixtures } from '@/lib/contrat/fixtures';
import { creerApiHttp } from '@/lib/api/http';
import { oublierLiaison } from '@/lib/stockage';

jest.mock('@/lib/stockage', () => ({
  lireEtatLocal: jest.fn(() =>
    Promise.resolve({ role: 'utilisateur', consentements: null, jeton: 'jeton-test', serveur: 'http://192.168.1.24:8000' }),
  ),
  oublierLiaison: jest.fn(() => Promise.resolve()),
}));

const http = creerApiHttp();
const fetchSimule = jest.fn();
global.fetch = fetchSimule as unknown as typeof fetch;

function reponse(statut: number, corps?: unknown): Response {
  return {
    ok: statut >= 200 && statut < 300,
    status: statut,
    text: () => Promise.resolve(corps === undefined ? '' : JSON.stringify(corps)),
  } as Response;
}

function mockFetch(statut: number, corps?: unknown) {
  fetchSimule.mockImplementation(() => Promise.resolve(reponse(statut, corps)));
}
function mockFetchRejet() {
  fetchSimule.mockImplementation(() => Promise.reject(new TypeError('Network request failed')));
}
/** Un serveur qui répond après `ms` millisecondes, et qui respecte l'annulation. */
function mockFetchLent(ms: number) {
  fetchSimule.mockImplementation(
    (_url: string, init: RequestInit) =>
      new Promise((resoudre, rejeter) => {
        const t = setTimeout(() => resoudre(reponse(200, {})), ms);
        init.signal?.addEventListener('abort', () => {
          clearTimeout(t);
          rejeter(new Error('Aborted'));
        });
      }),
  );
}

beforeEach(() => {
  fetchSimule.mockReset();
  jest.useRealTimers();
});

test('réseau coupé', async () => {
  mockFetchRejet();
  await expect(http.sante()).resolves.toBe(false);
  await expect(http.etat()).rejects.toMatchObject({ code: 'injoignable' });
});

test('délai dépassé', async () => {
  jest.useFakeTimers();
  mockFetchLent(6000);
  const p = http.etat();
  const attente = expect(p).rejects.toMatchObject({ code: 'delai' });
  await jest.advanceTimersByTimeAsync(5001);
  await attente;
});

test('401 oublie la liaison', async () => {
  mockFetch(401);
  await expect(http.etat()).rejects.toMatchObject({ code: 'non_autorise' });
  expect(oublierLiaison).toHaveBeenCalled();
});

test('code refusé à la liaison', async () => {
  mockFetch(401);
  await expect(http.relier('000000', 'utilisateur')).rejects.toMatchObject({ code: 'code_refuse' });
});

test('réponse hors schéma', async () => {
  mockFetch(200, { collecte: 'bizarre' });
  await expect(http.etat()).rejects.toMatchObject({ code: 'invalide' });
});

test('503 vision', async () => {
  mockFetch(503);
  await expect(http.analyser('f', 'llava-7b')).rejects.toMatchObject({ code: 'indisponible' });
});

test('jeton envoyé en Bearer, sauf pour la santé', async () => {
  mockFetch(200, {});
  await http.sante();
  expect((fetchSimule.mock.calls[0][1] as RequestInit).headers).not.toHaveProperty('Authorization');
  mockFetch(200, []);
  await http.alertesEnAttente();
  expect(fetchSimule.mock.calls[1][0]).toBe('http://192.168.1.24:8000/api/v1/alerts?statut=en_attente');
  expect((fetchSimule.mock.calls[1][1] as RequestInit).headers).toMatchObject({ Authorization: 'Bearer jeton-test' });
});

test('une décision invalide est ignorée, les autres gardées', async () => {
  mockFetch(200, [fixtures.decision, { ...fixtures.decision, id: 'x', missing_objects: [] }, { pas: 'une décision' }]);
  const liste = await http.alertesEnAttente();
  expect(liste.map((d) => d.id)).toEqual(['msg_decision']);
});

test('la réponse part sur la route de la décision', async () => {
  mockFetch(204);
  await http.repondre(fixtures.reponse);
  expect(fetchSimule.mock.calls[0][0]).toBe('http://192.168.1.24:8000/api/v1/alerts/msg_decision/responses');
  expect(JSON.parse((fetchSimule.mock.calls[0][1] as RequestInit).body as string)).toEqual(fixtures.reponse);
});

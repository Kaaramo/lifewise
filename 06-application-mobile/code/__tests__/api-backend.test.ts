import AsyncStorage from '@react-native-async-storage/async-storage';

import {
  CLE_COMPLEMENT,
  actionDepuis,
  actionVers,
  creerApiBackend,
  decisionDepuisAlerte,
  historiqueDepuis,
  requeteReglages,
  type ElementHistorique,
} from '@/lib/api/backend';
import { decisionSchema, historiqueSchema, reglagesSchema } from '@/lib/contrat/schemas';

jest.mock('@/lib/stockage', () => ({
  lireEtatLocal: jest.fn(() =>
    Promise.resolve({ role: 'utilisateur', consentements: null, jeton: null, serveur: 'http://192.168.1.24:8000' }),
  ),
  lireConservation: jest.fn(() => Promise.resolve('24h')),
}));

const SERVEUR = 'http://192.168.1.24:8000/api/v1';

/** Formes exactes renvoyées par l'API commune (models.py, database.py). */
const alerte = {
  id: 'alt_1a2b3c4d5e6f',
  decision_id: 'dec_9f2a1c3b4d5e',
  event_id: 'evt-004',
  item: 'wallet',
  message: 'Pensez à vérifier votre portefeuille avant de partir.',
  justification: "Un départ a été détecté et le portefeuille n'a pas été reconnu dans l'image analysée.",
  reason_code: 'NOT_RECOGNIZED',
  status: 'pending',
  remind_at: null,
  reminder_sent: false,
  last_action: null,
  responded_at: null,
  created_at: '2026-12-09T21:30:00.123456Z',
  updated_at: '2026-12-09T21:30:00.123456Z',
};

function ligne(p: Partial<ElementHistorique> & { created_at: string; event_id: string }): ElementHistorique {
  return {
    decision_id: `dec-${p.event_id}`,
    observations: [],
    decision: 'no_alert',
    status: 'evaluated',
    alert: false,
    missing_objects: [],
    responses: [],
    ...p,
  };
}

const reglagesBackend = {
  collection_enabled: true,
  collection_active: true,
  consent_granted: true,
  frequency: 'normal',
  alert_min_interval_seconds: null,
  active_start: '07:30',
  active_end: '09:30',
  timezone: 'Africa/Casablanca',
  expected_items: ['phone', 'keys', 'wallet'],
  notification_channel: 'ntfy',
  ntfy_server_url: 'https://ntfy.sh',
  ntfy_topic: 'lifewise-alertes-demo',
  webhook_url: null,
};

const fetchSimule = jest.fn();
global.fetch = fetchSimule as unknown as typeof fetch;

function reponse(statut: number, corps?: unknown): Response {
  return {
    ok: statut >= 200 && statut < 300,
    status: statut,
    text: () => Promise.resolve(corps === undefined ? '' : JSON.stringify(corps)),
  } as Response;
}

/** Serveur simulé : chaque route répond par la fonction donnée. */
function serveur(routes: Record<string, (init: RequestInit) => [number, unknown?]>) {
  fetchSimule.mockImplementation((url: string, init: RequestInit) => {
    const chemin = url.replace(SERVEUR, '');
    const cle = `${init.method ?? 'GET'} ${chemin.split('?')[0]}`;
    const route = routes[cle];
    if (!route) return Promise.resolve(reponse(404, { detail: cle }));
    const [statut, corps] = route(init);
    return Promise.resolve(reponse(statut, corps));
  });
}

beforeEach(async () => {
  fetchSimule.mockReset();
  await AsyncStorage.clear();
});

describe('traductions', () => {
  test("une alerte du backend devient une décision valide du contrat, l'événement servant à la correction", () => {
    const d = decisionDepuisAlerte(alerte as never);
    expect(decisionSchema.safeParse(d).success).toBe(true);
    expect(d).toMatchObject({ id: 'dec_9f2a1c3b4d5e', event_id: 'evt-004', missing_objects: ['wallet'], observation_ids: ['evt-004'] });
    expect(d!.timestamp).toBe('2026-12-09T21:30:00.123Z');
  });

  test("une alerte qui ne cite aucun objet suivi n'est pas présentée", () => {
    expect(decisionDepuisAlerte({ ...alerte, item: 'badge' } as never)).toBeNull();
  });

  test('les actions passent dans les deux sens', () => {
    expect(actionDepuis('remind_in_5_minutes')).toBe('remind_5min');
    expect(actionDepuis('ignore')).toBe('ignore');
    expect(actionDepuis('confirm')).toBe('confirm');
    expect(actionDepuis(null)).toBeNull();
    expect(actionVers('confirm')).toBe('confirm');
    expect(actionVers('ignore')).toBe('ignore');
    expect(actionVers('remind_5min')).toBe('remind_5min');
  });

  test("« Je l'ai » apparaît comme tel dans l'historique", () => {
    const maintenant = new Date(2026, 11, 16, 21, 0);
    const iso = (h: number, m: number) => new Date(2026, 11, 16, h, m).toISOString();
    const h = historiqueDepuis(
      [
        ligne({
          event_id: 'e-confirm',
          created_at: iso(20, 56),
          decision: 'verification_recommended',
          alert: true,
          item: 'keys',
          missing_objects: ['keys'],
          responses: [{ id: 'r-confirm', canonical_action: 'confirm', responded_at: iso(20, 58), remind_at: null }],
        }),
      ],
      7,
      maintenant,
    );
    expect(h.evenements.map((e) => e.titre)).toContain("Vous avez répondu : je l'ai");
  });

  test("l'historique garde un départ par jour, ses réponses et l'habitude dès trois départs", () => {
    const maintenant = new Date(2026, 11, 10, 12, 0);
    const iso = (j: number, h: number, m: number) => new Date(2026, 11, j, h, m).toISOString();
    const h = historiqueDepuis(
      [
        ligne({
          event_id: 'e3',
          created_at: iso(10, 8, 31),
          decision: 'verification_recommended',
          alert: true,
          item: 'wallet',
          missing_objects: ['wallet'],
          justification: 'Le portefeuille n’a pas été reconnu.',
          responses: [{ id: 'r1', canonical_action: 'remind_5min', responded_at: iso(10, 8, 33), remind_at: iso(10, 8, 38) }],
        }),
        ligne({ event_id: 'e2', created_at: iso(9, 8, 29) }),
        ligne({ event_id: 'e1', created_at: iso(8, 8, 40) }),
      ],
      7,
      maintenant,
    );
    expect(historiqueSchema.safeParse(h).success).toBe(true);
    expect(h.jours).toHaveLength(7);
    expect(h.jours[6]).toEqual({ date: '2026-12-10', depart: '08:31', etat: 'a_verifier' });
    expect(h.jours[5]).toMatchObject({ depart: '08:29', etat: 'vu' });
    expect(h.habitude).toEqual({ heure: '08:31', jours: [2, 3, 4] });
    expect(h.evenements.map((e) => e.titre)).toEqual([
      'Vous avez répondu : dans 5 min',
      'Portefeuille à vérifier',
      'Départ, tous les objets vus',
      'Départ, tous les objets vus',
    ]);
    expect(h.evenements[0].detail).toBe('Rappel prévu à 08:38.');
  });

  test('les réglages partiels deviennent la requête PATCH du backend', () => {
    expect(
      requeteReglages({
        collecte_active: false,
        pause_jusqua: '2026-12-10T10:00:00.000Z',
        objets: ['keys'],
        frequence: 'si_rendez_vous',
        plage: { debut: '7:30', fin: '09:30', jours: [1, 2] },
      }),
    ).toEqual({
      expected_items: ['keys'],
      frequency: 'reduced',
      active_start: '07:30',
      active_end: '09:30',
    });
  });
});

describe('client', () => {
  const api = creerApiBackend();

  test('la santé passe par /health et la liaison vérifie que le backend répond', async () => {
    serveur({ 'GET /health': () => [200, { status: 'ok' }] });
    await expect(api.sante()).resolves.toBe(true);
    await expect(api.relier('123456', 'utilisateur', 'http://192.168.1.24:8000')).resolves.toMatchObject({ nomBoitier: 'Serveur LIFEWISE' });
    await expect(api.relier('12', 'utilisateur', 'http://192.168.1.24:8000')).rejects.toMatchObject({ code: 'code_refuse' });
  });

  test('les alertes en attente sont lues sur /alerts?status=pending', async () => {
    serveur({ 'GET /alerts': () => [200, { count: 1, items: [alerte] }] });
    const liste = await api.alertesEnAttente();
    expect(liste).toHaveLength(1);
    expect(fetchSimule.mock.calls[0][0]).toContain('/alerts?limit=200&status=pending');
  });

  test('la réponse part sur /responses au format user.response 0.1.0', async () => {
    let corps: Record<string, unknown> = {};
    serveur({
      'POST /responses': (init) => {
        corps = JSON.parse(String(init.body));
        return [200, {}];
      },
    });
    await api.repondre({
      schema_version: '0.1.0',
      id: 'rep-1',
      type: 'user.response',
      timestamp: '2026-12-10T08:33:00.000Z',
      source: 'mobile',
      event_id: 'evt-004',
      decision_id: 'dec_9f2a1c3b4d5e',
      action: 'confirm',
    });
    expect(corps).toMatchObject({ type: 'user.response', source: 'mobile', decision_id: 'dec_9f2a1c3b4d5e', action: 'confirm' });
  });

  test('la pause est envoyée au backend et sa fin gardée sur le téléphone', async () => {
    let reglages = { ...reglagesBackend };
    serveur({
      'GET /settings': () => [200, reglages],
      'PATCH /settings': (init) => {
        reglages = { ...reglages, ...JSON.parse(String(init.body)) };
        return [200, reglages];
      },
    });
    const fin = new Date(Date.now() + 3_600_000).toISOString();
    const r = await api.modifierReglages({ pause_jusqua: fin });
    expect(reglagesSchema.safeParse(r).success).toBe(true);
    expect(reglages.collection_enabled).toBe(false);
    expect(r.pause_jusqua).toBe(fin);
    expect(r.collecte_active).toBe(true);
    expect(r.conservation).toBe('24h');
    expect(JSON.parse((await AsyncStorage.getItem(CLE_COMPLEMENT))!)).toMatchObject({ pause_jusqua: fin });
  });

  test('une pause échue rouvre la collecte', async () => {
    await AsyncStorage.setItem(CLE_COMPLEMENT, JSON.stringify({ pause_jusqua: '2026-01-01T00:00:00.000Z' }));
    let reglages = { ...reglagesBackend, collection_enabled: false };
    serveur({
      'GET /settings': () => [200, reglages],
      'PATCH /settings': (init) => {
        reglages = { ...reglages, ...JSON.parse(String(init.body)) };
        return [200, reglages];
      },
    });
    const r = await api.reglages();
    expect(r.pause_jusqua).toBeNull();
    expect(reglages.collection_enabled).toBe(true);
  });

  test("un arrêt choisi sur le téléphone ferme la collecte et n'est pas pris pour une pause", async () => {
    let reglages = { ...reglagesBackend };
    serveur({
      'GET /settings': () => [200, reglages],
      'PATCH /settings': (init) => {
        reglages = { ...reglages, ...JSON.parse(String(init.body)) };
        return [200, reglages];
      },
      'GET /history': () => [200, { count: 0, items: [] }],
    });
    const r = await api.modifierReglages({ collecte_active: false });
    expect(reglages.collection_enabled).toBe(false);
    expect(r.collecte_active).toBe(false);
    expect((await api.etat()).collecte).toBe('arretee');
  });

  test('une correction envoie un état par objet sur la route de l’événement', async () => {
    const corps: unknown[] = [];
    serveur({
      'POST /history/evt-004/corrections': (init) => {
        corps.push(JSON.parse(String(init.body)));
        return [200, {}];
      },
    });
    await api.corriger('evt-004', [
      { label: 'wallet', present: true },
      { label: 'keys', present: false },
    ]);
    expect(corps).toEqual([
      { label: 'wallet', state: 'seen' },
      { label: 'keys', state: 'not_seen' },
    ]);
  });

  test("l'état du jour reprend la dernière alerte et l'état de chaque objet suivi", async () => {
    const maintenant = new Date().toISOString();
    serveur({
      'GET /settings': () => [200, reglagesBackend],
      'GET /history': () => [
        200,
        {
          count: 1,
          items: [
            ligne({
              event_id: 'evt-9',
              created_at: maintenant,
              decision: 'verification_recommended',
              alert: true,
              item: 'wallet',
              missing_objects: ['wallet'],
              message: 'Pensez à vérifier votre portefeuille.',
              observations: [{ label: 'keys' }, { label: 'phone' }],
            }),
          ],
        },
      ],
    });
    const e = await api.etat();
    expect(e.collecte).toBe('active');
    expect(e.decision_du_jour?.missing_objects).toEqual(['wallet']);
    expect(e.observations).toEqual([
      { label: 'phone', etat: 'vu' },
      { label: 'keys', etat: 'vu' },
      { label: 'wallet', etat: 'non_repere' },
    ]);
  });

  test("une correction sur un objet que la vision n'a pas vu est écartée, les autres passent", async () => {
    serveur({
      'POST /history/evt-004/corrections': (init) => (JSON.parse(String(init.body)).label === 'wallet' ? [404, {}] : [200, {}]),
    });
    await expect(api.corriger('evt-004', [{ label: 'wallet', present: true }, { label: 'keys', present: true }])).resolves.toBeUndefined();
    await expect(api.corriger('evt-004', [{ label: 'wallet', present: true }])).rejects.toMatchObject({ code: 'invalide' });
  });

  test('les routes que le backend n’offre pas encore répondent « indisponible »', async () => {
    await expect(api.question('Où sont mes clés ?')).rejects.toMatchObject({ code: 'indisponible' });
    await expect(api.analyser('file://x.jpg', 'yolo-world')).rejects.toMatchObject({ code: 'indisponible' });
  });

  test('une réponse hors schéma devient une erreur « invalide »', async () => {
    serveur({ 'GET /settings': () => [200, { inattendu: true }] });
    await expect(api.reglages()).rejects.toMatchObject({ code: 'invalide' });
  });
});

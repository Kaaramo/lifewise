/**
 * Intégration avec le vrai backend (sous-équipe 4). Ignoré par défaut : il tourne seulement si
 * LIFEWISE_BACKEND_URL désigne un backend démarré, avec une plage horaire ouverte et au moins une alerte en attente.
 * Exemple : LIFEWISE_BACKEND_URL=http://127.0.0.1:8000 npx jest api-backend-reel
 */
import { creerApiBackend } from '@/lib/api/backend';
import { alertePasseeSchema, etatServeurSchema, historiqueSchema, reglagesSchema } from '@/lib/contrat/schemas';

const URL_BACKEND = process.env.LIFEWISE_BACKEND_URL;

jest.mock('@/lib/stockage', () => ({
  lireEtatLocal: jest.fn(() =>
    Promise.resolve({ role: 'utilisateur', consentements: null, jeton: null, serveur: process.env.LIFEWISE_BACKEND_URL }),
  ),
  lireConservation: jest.fn(() => Promise.resolve('24h')),
}));

/** jest-expo simule `fetch` : ce test parle au vrai backend par le module http de Node. */
function fetchReel(url: string, init: RequestInit = {}): Promise<Response> {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const http = require('node:http') as typeof import('node:http');
  return new Promise((resoudre, rejeter) => {
    const requete = http.request(url, { method: init.method ?? 'GET', headers: init.headers as Record<string, string> }, (r) => {
      let corps = '';
      r.setEncoding('utf8');
      r.on('data', (morceau: string) => (corps += morceau));
      r.on('end', () => {
        const statut = r.statusCode ?? 0;
        resoudre({ ok: statut >= 200 && statut < 300, status: statut, text: () => Promise.resolve(corps) } as Response);
      });
    });
    requete.on('error', rejeter);
    if (typeof init.body === 'string') requete.write(init.body);
    requete.end();
  });
}

if (URL_BACKEND) global.fetch = fetchReel as unknown as typeof fetch;

const decrire = URL_BACKEND ? describe : describe.skip;

decrire('avec le vrai backend', () => {
  const api = creerApiBackend();

  test('santé, état, réglages, alertes, réponse, correction et historique', async () => {
    expect(await api.sante()).toBe(true);

    const reglages = await api.reglages();
    expect(reglagesSchema.safeParse(reglages).success).toBe(true);

    const enAttente = await api.alertesEnAttente();
    expect(enAttente.length).toBeGreaterThan(0);
    const alerte = enAttente[0];

    const etat = await api.etat();
    expect(etatServeurSchema.safeParse(etat).success).toBe(true);
    expect(etat.decision_du_jour?.alert).toBe(true);

    await api.repondre({
      schema_version: '0.1.0',
      id: `rep-${Date.now()}`,
      type: 'user.response',
      timestamp: new Date().toISOString(),
      source: 'mobile',
      event_id: alerte.event_id,
      decision_id: alerte.id,
      action: 'remind_5min',
    });
    expect((await api.alertesEnAttente()).map((d) => d.id)).not.toContain(alerte.id);

    const passees = await api.alertes(7);
    const repondue = passees.find((a) => 'decision' in a && a.decision.id === alerte.id);
    expect(alertePasseeSchema.safeParse(repondue).success).toBe(true);
    expect(repondue && 'reponse' in repondue ? repondue.reponse : null).toBe('remind_5min');

    await api.corriger(alerte.observation_ids[0], [
      { label: alerte.missing_objects[0], present: true },
      { label: 'keys', present: false },
    ]);

    const historique = await api.historique(7);
    expect(historiqueSchema.safeParse(historique).success).toBe(true);
    expect(historique.evenements.some((e) => e.titre === 'Vous avez répondu : dans 5 min')).toBe(true);

    const pause = new Date(Date.now() + 3_600_000).toISOString();
    expect((await api.modifierReglages({ pause_jusqua: pause })).pause_jusqua).toBe(pause);
    expect((await api.etat()).collecte).toBe('pause');
    expect((await api.modifierReglages({ pause_jusqua: null })).pause_jusqua).toBeNull();
    expect((await api.etat()).collecte).toBe('active');
  });
});

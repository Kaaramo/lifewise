import { definirApi, ErreurApi, type ApiLifewise } from '@/lib/api';
import { construireImageCapturee, envoyerDepart, mouvementDetecte, peutEnvoyerAuto } from '@/lib/capture';
import { imageCaptureeSchema, type ImageCapturee } from '@/lib/contrat/schemas';
import { supprimerFichier } from '@/lib/fichiers';

jest.mock('expo-crypto', () => ({ randomUUID: () => '00000000-0000-4000-8000-000000000042' }));
jest.mock('@/lib/fichiers', () => ({
  reduire: jest.fn(async (uri: string) => ({ uri: `${uri}.reduite.jpg`, largeur: 1280, hauteur: 960 })),
  supprimerFichier: jest.fn(),
}));

let rejette = false;
const envoyes: ImageCapturee[] = [];
const apiSimulee = {
  envoyerImage: jest.fn(async (_uri: string, m: ImageCapturee) => {
    if (rejette) throw new ErreurApi('injoignable');
    envoyes.push(m);
    return { personne: 0.97, porteOuverte: true };
  }),
} as unknown as ApiLifewise;

function apiAccepte() {
  rejette = false;
}
function capture(uri: string) {
  return async () => ({ uri, largeur: 4032, hauteur: 3024 });
}

beforeEach(() => {
  rejette = false;
  envoyes.length = 0;
  (supprimerFichier as jest.Mock).mockClear();
  definirApi(apiSimulee);
});

test('message conforme', () =>
  expect(
    imageCaptureeSchema.safeParse(
      construireImageCapturee({ uri: 'f', largeur: 1280, hauteur: 960, maintenant: new Date('2026-12-07T09:14:00Z') }),
    ).success,
  ).toBe(true));

test('source téléphone et identifiants dérivés de l\'horodatage', () => {
  const m = construireImageCapturee({ uri: 'f', largeur: 1280, hauteur: 960, maintenant: new Date('2026-12-07T09:14:00Z') });
  const t = new Date('2026-12-07T09:14:00Z').getTime();
  expect(m).toMatchObject({ source: 'phone', event_id: `evt_${t}`, image_path: `phone/img_${t}.jpg` });
});

test('image supprimée après envoi', async () => {
  apiAccepte();
  const r = await envoyerDepart(capture('file:///c.jpg'));
  expect(supprimerFichier).toHaveBeenCalledWith('file:///c.jpg');
  expect(supprimerFichier).toHaveBeenCalledWith('file:///c.jpg.reduite.jpg');
  expect(r).toMatchObject({ personne: 0.97, porteOuverte: true, image: { l: 1280, h: 960 } });
  expect(envoyes[0]).toMatchObject({ width: 1280, height: 960, source: 'phone' });
});

test('image supprimée aussi après un échec', async () => {
  rejette = true;
  await expect(envoyerDepart(capture('file:///d.jpg'))).rejects.toMatchObject({ code: 'injoignable' });
  expect(supprimerFichier).toHaveBeenCalledWith('file:///d.jpg');
});

test('30 s entre deux envois automatiques', () => {
  const t = new Date('2026-12-07T09:14:00Z');
  expect(peutEnvoyerAuto(t, new Date(+t + 29000))).toBe(false);
  expect(peutEnvoyerAuto(t, new Date(+t + 30000))).toBe(true);
  expect(peutEnvoyerAuto(null, t)).toBe(true);
});

test('mouvement : écart de poids au-delà du seuil', () => {
  expect(mouvementDetecte(null, 1000)).toBe(false);
  expect(mouvementDetecte(1000, 1050)).toBe(false);
  expect(mouvementDetecte(1000, 1300)).toBe(true);
});

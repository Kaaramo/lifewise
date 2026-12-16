import { definirApi, ErreurApi, type ApiLifewise } from '@/lib/api';
import type { AnalyseVision } from '@/lib/contrat/schemas';
import { analyses } from '@/lib/demo/donnees';
import { supprimerFichier } from '@/lib/fichiers';
import { analyserPhoto, boucleDirect } from '@/lib/vision/direct';
import { etiquetteDessous, formatDuree, formatScore, versViseur } from '@/lib/vision/geometrie';

import { deferred, flush } from '../outils-test/utilitaires';

jest.mock('@/lib/fichiers', () => ({
  reduire: jest.fn(async (uri: string) => ({ uri: `${uri}.reduite.jpg`, largeur: 640, hauteur: 480 })),
  supprimerFichier: jest.fn(),
}));

const espaces = (s: string) => s.replace(/ /g, ' ');

test('recadrage cover', () =>
  expect(versViseur({ x: 0.189, y: 0.645, l: 0.258, h: 0.128 }, { l: 900, h: 977 }, { l: 390, h: 476 })).toMatchObject({
    gauche: expect.closeTo(58.7, 0),
    haut: expect.closeTo(307, 0),
  }));

test('durées', () => {
  expect(espaces(formatDuree(480))).toBe('0,5 s');
  expect(espaces(formatDuree(9200))).toBe('9,2 s');
  expect(espaces(formatDuree(92400))).toBe('92 s');
});

test('score', () => expect(espaces(formatScore(0.936))).toBe('94 %'));

test('étiquette sous le cadre quand elle sortirait du viseur', () => {
  expect(etiquetteDessous({ gauche: 10, haut: 5, largeur: 100, hauteur: 60 }, [])).toBe(true);
  expect(etiquetteDessous({ gauche: 10, haut: 200, largeur: 100, hauteur: 60 }, [])).toBe(false);
});

test('une seule requête en vol', async () => {
  jest.useFakeTimers();
  const lente = deferred<AnalyseVision>();
  const analyser = jest.fn(() => lente.promise);
  const boucle = boucleDirect(async () => 'f', analyser, () => {});
  await jest.advanceTimersByTimeAsync(3000);
  await flush();
  expect(analyser).toHaveBeenCalledTimes(1);
  boucle.arreter();
  jest.useRealTimers();
});

test('la suivante part après la réponse', async () => {
  jest.useFakeTimers();
  const analyser = jest.fn(async () => analyses['yolo-world']);
  const recu = jest.fn();
  const boucle = boucleDirect(async () => 'f', analyser, recu, 700);
  await jest.advanceTimersByTimeAsync(2200);
  boucle.arreter();
  expect(analyser.mock.calls.length).toBeGreaterThanOrEqual(3);
  expect(analyser.mock.calls.length).toBeLessThanOrEqual(4);
  expect(recu).toHaveBeenCalled();
  jest.useRealTimers();
});

test('aucune image gardée', async () => {
  definirApi({ analyser: jest.fn(async () => analyses.moondream2) } as unknown as ApiLifewise);
  await analyserPhoto('file:///tmp/x.jpg', 'moondream2');
  expect(supprimerFichier).toHaveBeenCalledWith('file:///tmp/x.jpg');
  expect(supprimerFichier).toHaveBeenCalledWith('file:///tmp/x.jpg.reduite.jpg');
});

test('aucune image gardée, même en cas d\'échec', async () => {
  (supprimerFichier as jest.Mock).mockClear();
  definirApi({
    analyser: jest.fn(async () => {
      throw new ErreurApi('indisponible');
    }),
  } as unknown as ApiLifewise);
  await expect(analyserPhoto('file:///tmp/y.jpg', 'llava-7b')).rejects.toMatchObject({ code: 'indisponible' });
  expect(supprimerFichier).toHaveBeenCalledWith('file:///tmp/y.jpg');
});

import { act, render, screen } from '@testing-library/react-native';

import { Intro, INTRO_DUREE, INTRO_FONDU } from '@/components/intro';

beforeEach(() => jest.useFakeTimers());
afterEach(() => jest.useRealTimers());

async function avancer(ms: number) {
  await act(async () => {
    jest.advanceTimersByTime(ms);
  });
}

test('l\'entrée est posée dès le premier rendu, cachée aux lecteurs d\'écran', async () => {
  await render(<Intro pret onFin={jest.fn()} />);
  expect(screen.getByTestId('intro', { includeHiddenElements: true })).toBeTruthy();
  expect(screen.queryByTestId('intro')).toBeNull();
});

test('affichage plein, puis fondu, puis fin', async () => {
  const fin = jest.fn();
  await render(<Intro pret onFin={fin} />);
  await avancer(INTRO_DUREE - 1);
  expect(fin).not.toHaveBeenCalled();
  await avancer(1);
  await avancer(INTRO_FONDU - 1);
  expect(fin).not.toHaveBeenCalled();
  await avancer(1);
  expect(fin).toHaveBeenCalledTimes(1);
});

test('la sortie attend que l\'application soit prête', async () => {
  const fin = jest.fn();
  const { rerender } = await render(<Intro pret={false} onFin={fin} />);
  await avancer(INTRO_DUREE + INTRO_FONDU + 2000);
  expect(fin).not.toHaveBeenCalled();
  await rerender(<Intro pret onFin={fin} />);
  await avancer(INTRO_FONDU);
  expect(fin).toHaveBeenCalledTimes(1);
});

test('ouverte depuis une alerte : elle s\'efface sans attendre la fin du geste', async () => {
  const fin = jest.fn();
  await render(<Intro pret abreger onFin={fin} />);
  await avancer(INTRO_FONDU);
  expect(fin).toHaveBeenCalledTimes(1);
});

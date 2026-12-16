import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, fireEvent, render, screen } from '@testing-library/react-native';

import Bienvenue from '@/app/bienvenue';
import Consentement from '@/app/consentement';
import Relier from '@/app/relier';
import { definirApi, ErreurApi, type ApiLifewise, type CodeErreurApi } from '@/lib/api';

jest.mock('expo-router', () => jest.requireActual('../outils-test/routeur').moduleRouteur());
jest.mock('expo-haptics', () => ({ selectionAsync: jest.fn(() => Promise.resolve()) }));
jest.mock('expo-calendar/legacy', () => ({ requestCalendarPermissionsAsync: jest.fn(() => Promise.resolve({ granted: true })) }));
jest.mock('expo-notifications', () => ({
  getPermissionsAsync: jest.fn(() => Promise.resolve({ granted: true, canAskAgain: true })),
  requestPermissionsAsync: jest.fn(() => Promise.resolve({ granted: true })),
}));

let sante = true;
let erreurRelier: CodeErreurApi | null = null;

const apiSimulee = {
  sante: jest.fn(async () => sante),
  relier: jest.fn(async () => {
    if (erreurRelier) throw new ErreurApi(erreurRelier);
    return { jeton: 'j', nomBoitier: "Boîtier de l'entrée" };
  }),
  modifierReglages: jest.fn(async () => ({})),
} as unknown as ApiLifewise;

function apiSante(v: boolean) {
  sante = v;
}
function apiRejette(code: CodeErreurApi) {
  erreurRelier = code;
}
async function saisirCode(code: string) {
  await fireEvent.changeText(screen.getByTestId('champ-code'), code);
}
async function appuyer(nom: string) {
  await fireEvent.press(screen.getByRole('button', { name: nom }));
}

beforeEach(async () => {
  jest.useRealTimers();
  sante = true;
  erreurRelier = null;
  await AsyncStorage.clear();
  await AsyncStorage.setItem('lifewise.serveur', 'http://192.168.1.24:8000');
  definirApi(apiSimulee);
});

test('« Mon téléphone » par défaut', async () => {
  await render(<Bienvenue />);
  expect(screen.getByRole('radio', { name: /Mon téléphone/, checked: true })).toBeTruthy();
});

test('habitudes éteintes par défaut', async () => {
  await render(<Consentement />);
  expect(screen.getByRole('switch', { name: 'Habitudes de la semaine', checked: false })).toBeTruthy();
  expect(screen.getByRole('switch', { name: "Caméra de l'entrée", checked: true })).toBeTruthy();
  expect(screen.getByRole('radio', { name: 'Jamais', checked: true })).toBeTruthy();
});

test('bouton inactif avant 6 chiffres', async () => {
  await render(<Relier />);
  await screen.findByText("Boîtier de l'entrée");
  await saisirCode('48291');
  expect(screen.getByRole('button', { name: 'Relier ce boîtier' })).toBeDisabled();
});

test('seuls les chiffres entrent dans le code', async () => {
  await render(<Relier />);
  await screen.findByText("Boîtier de l'entrée");
  await saisirCode('48a2 913');
  expect(screen.getByTestId('champ-code').props.value).toBe('482913');
});

test('code refusé', async () => {
  apiRejette('code_refuse');
  await render(<Relier />);
  await screen.findByText("Boîtier de l'entrée");
  await saisirCode('000000');
  await appuyer('Relier ce boîtier');
  expect(await screen.findByText("Ce code ne correspond pas. Vérifiez l'écran du boîtier.")).toBeTruthy();
  expect(screen.getByTestId('champ-code').props.value).toBe('');
});

test('aucun boîtier après 5 s', async () => {
  jest.useFakeTimers();
  apiSante(false);
  await render(<Relier />);
  await act(async () => {
    await jest.advanceTimersByTimeAsync(5000);
  });
  expect(await screen.findByText('Aucun boîtier trouvé sur ce réseau.')).toBeTruthy();
});

test('adresse manuelle validée avant tout appel', async () => {
  apiSante(false);
  await render(<Relier />);
  await screen.findByText('Aucun boîtier trouvé sur ce réseau.');
  (apiSimulee.sante as jest.Mock).mockClear();
  await appuyer("Saisir l'adresse à la main");
  await fireEvent.changeText(screen.getByLabelText('Adresse du boîtier'), '192.168.0');
  await appuyer('Chercher à cette adresse');
  expect(screen.getByText('Adresse invalide. Exemple : http://192.168.1.24:8000')).toBeTruthy();
  expect(apiSimulee.sante).not.toHaveBeenCalled();
});

import AsyncStorage from '@react-native-async-storage/async-storage';
import { render, screen } from '@testing-library/react-native';

import DetailAlerte from '@/app/alertes/[id]';
import { definirApi, type ApiLifewise } from '@/lib/api';
import { fixtures } from '@/lib/contrat/fixtures';
import type { Action, AlertePassee, EtatServeur } from '@/lib/contrat/schemas';
import { etatInitial } from '@/lib/demo/donnees';
import { issue, jourAlerte, phraseRendezVous, surtitreAlertes, texteDetail } from '@/lib/issues';

import { parametres } from '../outils-test/routeur';

jest.mock('expo-router', () => jest.requireActual('../outils-test/routeur').moduleRouteur());
jest.mock('expo-notifications', () => ({ DEFAULT_ACTION_IDENTIFIER: 'defaut' }));
jest.mock('expo-crypto', () => ({ randomUUID: () => '00000000-0000-4000-8000-000000000001' }));

process.env.TZ = 'Africa/Casablanca';

const plus31min = new Date(new Date(fixtures.decision.timestamp).getTime() + 31 * 60_000);

test.each([
  ['confirm', "Vous l'aviez"],
  ['ignore', 'Ignorée'],
  ['remind_5min', 'Rappel envoyé'],
])('issue %s', (a, texte) =>
  expect(issue({ decision: fixtures.decision, reponse: a as Action, repondue_a: '2026-12-07T07:33:00Z' }, new Date()).courte).toBe(
    texte,
  ));

test('rappel : l\'heure du rappel dans la phrase', () =>
  expect(issue({ decision: fixtures.decision, reponse: 'remind_5min', repondue_a: '2026-12-07T07:33:00Z' }, new Date()).phrase).toBe(
    'Rappel envoyé à 08:38.',
  ));

test('sans réponse après 30 min', () =>
  expect(issue({ decision: fixtures.decision, reponse: null, repondue_a: null }, plus31min).courte).toBe('Sans réponse'));

test('en attente depuis moins de 30 min : pas d\'issue', () =>
  expect(issue({ decision: fixtures.decision, reponse: null, repondue_a: null }, new Date(fixtures.decision.timestamp)).courte).toBe(''));

test('surtitre', () => {
  expect(surtitreAlertes(0)).toBe('AUCUNE ALERTE EN ATTENTE');
  expect(surtitreAlertes(1)).toBe('UNE ALERTE EN ATTENTE');
  expect(surtitreAlertes(2)).toBe('2 ALERTES EN ATTENTE');
});

test('jours de la liste', () => {
  const lundi = new Date('2026-12-07T19:00:00+01:00');
  expect(jourAlerte('2026-12-03T07:41:00Z', lundi)).toBe('Jeudi');
  expect(jourAlerte('2026-11-30T11:10:00Z', lundi)).toBe('Lundi 30');
  expect(jourAlerte('2026-12-07T07:31:00Z', lundi)).toBe("Aujourd'hui");
});

test('accords', () => {
  expect(texteDetail({ ...fixtures.decision, missing_objects: ['keys'] })).toMatch(/^La caméra ne les a pas vues/);
  expect(phraseRendezVous(['wallet'])).toBe('Le portefeuille vous y sera utile.');
  expect(phraseRendezVous(['keys'])).toBe('Les clés vous y seront utiles.');
});

/* ------------------------------- écran de détail ------------------------------- */

let alertePassee: AlertePassee;
let etat: EtatServeur;

const apiSimulee = {
  alertes: jest.fn(async () => [alertePassee]),
  etat: jest.fn(async () => etat),
} as unknown as ApiLifewise;

function reponduAvec(a: Action) {
  alertePassee = { ...alertePassee, reponse: a, repondue_a: '2026-12-07T07:33:00Z' };
}
function etatSansRdv() {
  etat = { ...etat, rendez_vous: null };
  alertePassee = { ...alertePassee, rendez_vous: null };
}

beforeEach(async () => {
  await AsyncStorage.clear();
  etat = etatInitial();
  alertePassee = {
    decision: etat.decision_du_jour!,
    reponse: null,
    repondue_a: null,
    observations: etat.observations,
    rendez_vous: etat.rendez_vous,
  };
  parametres.valeur = { id: etat.decision_du_jour!.id };
  definirApi(apiSimulee);
});

test('la frise montre le rendez-vous lié', async () => {
  await render(<DetailAlerte />);
  expect(await screen.findByText('Rendez-vous à la banque')).toBeTruthy();
  expect(screen.getByText('Le portefeuille vous y sera utile.')).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Rappeler dans 5 min' })).toBeTruthy();
});

test('alerte répondue : plus de boutons', async () => {
  reponduAvec('ignore');
  await render(<DetailAlerte />);
  expect(await screen.findByText("Vous avez choisi d'ignorer.")).toBeTruthy();
  expect(screen.queryByText('Rappeler dans 5 min')).toBeNull();
});

test('sans rendez-vous, pas de troisième étape', async () => {
  etatSansRdv();
  await render(<DetailAlerte />);
  await screen.findByText('Départ détecté');
  expect(screen.queryByText(/Rendez-vous/)).toBeNull();
});

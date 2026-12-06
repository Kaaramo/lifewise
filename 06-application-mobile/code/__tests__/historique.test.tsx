import { fireEvent, render, screen } from '@testing-library/react-native';

import Historique from '@/app/(onglets)/historique';
import Demander from '@/app/historique/demander';
import { positionPoint } from '@/components/graphique-departs';
import { definirApi, ErreurApi, type ApiLifewise, type CodeErreurApi } from '@/lib/api';
import type { Historique as DonneesHistorique, Reglages, ReponseQuestion } from '@/lib/contrat/schemas';
import { historiqueInitial, reglagesInitiaux, reponseQuestion as reponsePilote } from '@/lib/demo/donnees';
import { joursEnTexte } from '@/lib/heures';

jest.mock('expo-router', () => jest.requireActual('../outils-test/routeur').moduleRouteur());

/** Données de la maquette vues un lundi : samedi et dimanche sans départ. */
const LUNDI = new Date('2026-12-07T09:00:00+01:00');

let historique: DonneesHistorique;
let reglages: Reglages;
let reponse: ReponseQuestion;
let erreurQuestion: CodeErreurApi | null;

const apiSimulee = {
  historique: jest.fn(async () => historique),
  reglages: jest.fn(async () => reglages),
  question: jest.fn(async () => {
    if (erreurQuestion) throw new ErreurApi(erreurQuestion);
    return reponse;
  }),
} as unknown as ApiLifewise;

function historiqueAvec(departs: number) {
  const h = historiqueInitial(LUNDI);
  let restants = departs;
  historique = {
    ...h,
    jours: h.jours.map((j) => {
      if (j.depart && restants > 0) {
        restants -= 1;
        return j;
      }
      return { ...j, depart: null, etat: null };
    }),
  };
}
function historiquePilote() {
  historique = historiqueInitial(LUNDI);
}
function reglagesAvec(c: Partial<Reglages['consentements']>) {
  reglages = { ...reglages, consentements: { ...reglages.consentements, ...c } };
}
function reponseQuestion(r: Partial<ReponseQuestion>) {
  reponse = { ...reponsePilote, ...r };
}
function apiRejette(code: CodeErreurApi) {
  erreurQuestion = code;
}
async function saisir(texte: string) {
  await fireEvent.changeText(screen.getByLabelText('Posez une question sur vos départs'), texte);
}
async function envoyer(texte: string) {
  await saisir(texte);
  await fireEvent.press(screen.getByRole('button', { name: 'Envoyer' }));
}

beforeEach(() => {
  historiquePilote();
  reglages = reglagesInitiaux();
  reponse = reponsePilote;
  erreurQuestion = null;
  definirApi(apiSimulee);
});

test('position sur l\'axe de 8:20 à 8:45', () => {
  expect(positionPoint('8:30', '8:30')).toBeCloseTo(0.4);
  expect(positionPoint('8:29', '8:30')).toBeCloseTo(0.36);
  expect(positionPoint('9:10', '8:30')).toBe(1);
  expect(positionPoint('7:50', '8:30')).toBe(0);
});

test('jours en mots', () => {
  expect(joursEnTexte([1, 2, 3, 4, 5], 'habitude')).toBe('du lundi au vendredi');
  expect(joursEnTexte([1, 2, 3, 4, 5], 'plage')).toBe('en semaine');
  expect(joursEnTexte([1, 3, 5], 'plage')).toBe('lundi, mercredi et vendredi');
});

test('habitude affichée à partir de trois départs', async () => {
  await render(<Historique />);
  expect(await screen.findByText('Départ habituel : 8 h 30, du lundi au vendredi.')).toBeTruthy();
});

test('habitude masquée sous trois départs', async () => {
  historiqueAvec(2);
  await render(<Historique />);
  await screen.findByText('Historique');
  await screen.findAllByText('Aucun');
  expect(screen.queryByText(/Départ habituel/)).toBeNull();
});

test('« Aucun » sans départ', async () => {
  historiquePilote();
  await render(<Historique />);
  expect((await screen.findAllByText('Aucun')).length).toBe(2);
});

test('habitudes refusées : invitation à les activer', async () => {
  reglagesAvec({ habitudes: false });
  await render(<Historique />);
  expect(await screen.findByText('Activez les habitudes dans les réglages pour voir votre départ habituel.')).toBeTruthy();
});

test('question trop courte', async () => {
  await render(<Demander />);
  await saisir('Ok');
  expect(screen.getByRole('button', { name: 'Envoyer' })).toBeDisabled();
});

test('ligne de certitude toujours présente', async () => {
  reponseQuestion({ certitude: 'moyenne', raison_certitude: "samedi et dimanche, la caméra n'a vu aucun départ." });
  await render(<Demander />);
  await envoyer('Comment se sont passés mes départs ?');
  expect(await screen.findByText(/^Certitude moyenne :/)).toBeTruthy();
});

test('pas de graphique sans série', async () => {
  reponseQuestion({ serie: undefined });
  await render(<Demander />);
  await envoyer('Et le lundi ?');
  await screen.findByText(/^Certitude/);
  expect(screen.queryByText('HEURE DE DÉPART')).toBeNull();
});

test('délai de 20 s', async () => {
  apiRejette('delai');
  await render(<Demander />);
  await envoyer('Et le lundi ?');
  expect(await screen.findByText("Je n'ai pas pu répondre à temps. Réessayez dans un instant.")).toBeTruthy();
});

test('habitudes refusées', async () => {
  reglagesAvec({ habitudes: false });
  await render(<Demander />);
  expect(await screen.findByText("Les synthèses demandent l'accès aux habitudes.")).toBeTruthy();
});

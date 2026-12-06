import { etatPastille, situationAccueil } from '@/lib/accueil';
import type { EtatConnexion } from '@/lib/alertes/magasin';
import type { EtatServeur } from '@/lib/contrat/schemas';
import { etatInitial } from '@/lib/demo/donnees';

process.env.TZ = 'Africa/Casablanca';

const lundi = new Date('2026-12-07T09:00:00+01:00');
const etatPilote: EtatServeur = etatInitial(lundi);
const etatTousVus: EtatServeur = {
  ...etatPilote,
  observations: etatPilote.observations.map((o) => ({ ...o, etat: 'vu' })),
};
const etatSansDepart: EtatServeur = { ...etatPilote, decision_du_jour: null, observations: [] };
const etatInsuffisant: EtatServeur = {
  ...etatPilote,
  observations: [],
  decision_du_jour: {
    ...etatPilote.decision_du_jour!,
    status: 'insufficient_data',
    alert: false,
    missing_objects: [],
    justification: "L'image du départ est trop sombre pour être analysée.",
  },
};

test('un objet non repéré', () =>
  expect(situationAccueil(etatPilote, true)).toMatchObject({
    surtitre: 'DÉPART DÉTECTÉ À 08:31',
    titre: 'Avant de partir',
    phrase: "Le portefeuille n'apparaît pas dans le champ.",
    anneau: 'objets',
  }));

test('plusieurs objets non repérés', () => {
  const e: EtatServeur = {
    ...etatPilote,
    observations: etatPilote.observations.map((o) => (o.label === 'phone' ? o : { ...o, etat: 'non_repere' })),
  };
  expect(situationAccueil(e, true).phrase).toBe("2 objets n'apparaissent pas dans le champ.");
});

test('tous vus', () => expect(situationAccueil(etatTousVus, true).titre).toBe('Prêt à partir'));

test('aucun départ', () =>
  expect(situationAccueil(etatSansDepart, true)).toMatchObject({ titre: 'Rien à signaler', anneau: 'eteint' }));

test('données insuffisantes', () => {
  const s = situationAccueil(etatInsuffisant, true);
  expect(s.titre).toBe('Image inexploitable');
  expect(s.phrase).toBe("L'image du départ est trop sombre pour être analysée.");
});

test('caméra coupée', () =>
  expect(situationAccueil(etatPilote, false)).toMatchObject({ titre: 'La caméra est coupée', anneau: 'aucun' }));

test.each([
  ['active', 'joignable', "La caméra regarde l'entrée"],
  ['pause', 'joignable', "En pause jusqu'à 18:00"],
  ['arretee', 'joignable', 'Collecte arrêtée'],
  ['active', 'injoignable', 'Boîtier injoignable'],
])('pastille %s %s', (c, k, texte) =>
  expect(
    etatPastille({ ...etatPilote, collecte: c, pause_jusqua: '2026-12-07T17:00:00Z' } as EtatServeur, k as EtatConnexion, lundi)
      ?.texte,
  ).toBe(texte));

test('pause jusqu\'au lendemain', () =>
  expect(
    etatPastille({ ...etatPilote, collecte: 'pause', pause_jusqua: '2026-12-08T06:30:00Z' }, 'joignable', lundi)?.texte,
  ).toBe("En pause jusqu'à demain 7:30"));

test('seule la caméra active est animée', () => {
  expect(etatPastille(etatPilote, 'joignable', lundi)?.anime).toBe(true);
  expect(etatPastille(etatPilote, 'injoignable', lundi)?.anime).toBe(false);
});

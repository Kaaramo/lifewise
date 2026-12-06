import { destinationDemarrage } from '@/lib/aiguillage';
import type { Consentements } from '@/lib/contrat/schemas';
import type { EtatLocal } from '@/lib/stockage';

const C: Consentements = {
  camera: true,
  capteurs: true,
  agenda: true,
  habitudes: false,
  horodatage: '2026-12-06T20:00:00Z',
};

test.each([
  [{ role: null, consentements: null, jeton: null, serveur: null }, '/bienvenue'],
  [{ role: 'utilisateur', consentements: null, jeton: null, serveur: null }, '/consentement'],
  [{ role: 'utilisateur', consentements: C, jeton: null, serveur: null }, '/relier'],
  [{ role: 'utilisateur', consentements: C, jeton: 'j', serveur: 's' }, '/(onglets)/accueil'],
  [{ role: 'camera', consentements: null, jeton: null, serveur: null }, '/relier?role=camera'],
  [{ role: 'camera', consentements: null, jeton: 'j', serveur: 's' }, '/camera-boitier'],
  [{ role: 'utilisateur', consentements: C, jeton: 'j', serveur: null }, '/relier'],
])('aiguillage %#', (etat, attendu) => expect(destinationDemarrage(etat as EtatLocal)).toBe(attendu));

/**
 * Logique de l'anneau de vérification (SPEC §5.0) : un arc par objet suivi, allumé s'il est vu (« à vérifier » compte
 * comme vu). Les arcs allumés prennent la couleur de l'objet le moins sûr : non repéré > à vérifier > vu.
 */
import type { EtatObjet } from './contrat/schemas';
import { couleurs } from '../theme/couleurs';

export const NOMBRE_ARCS = 3;

const priorite: Record<EtatObjet, number> = { non_repere: 2, a_verifier: 1, vu: 0 };
const couleurDe: Record<EtatObjet, string> = {
  non_repere: couleurs.nonRepere,
  a_verifier: couleurs.aVerifier,
  vu: couleurs.vu,
};

export function etatMoinsSur(objets: { etat: EtatObjet }[]): EtatObjet | null {
  if (objets.length === 0) return null;
  return objets.reduce<EtatObjet>((pire, o) => (priorite[o.etat] > priorite[pire] ? o.etat : pire), 'vu');
}

export function compteVus(objets: { etat: EtatObjet }[]): { vus: number; suivis: number } {
  return { vus: objets.filter((o) => o.etat !== 'non_repere').length, suivis: objets.length };
}

export function couleursAnneau(objets: { etat: EtatObjet }[]): string[] {
  const pire = etatMoinsSur(objets);
  const { vus } = compteVus(objets);
  return Array.from({ length: NOMBRE_ARCS }, (_, i) => (pire && i < vus ? couleurDe[pire] : couleurs.filet));
}

/** Trois arcs éteints : aucun départ, image inexploitable, pause. */
export const ANNEAU_ETEINT: string[] = Array.from({ length: NOMBRE_ARCS }, () => couleurs.filet);

/** 208 px sous 390 px de large (SPEC §13), 232 px sinon. */
export function tailleAnneau(largeurEcran: number): number {
  return largeurEcran < 390 ? 208 : 232;
}

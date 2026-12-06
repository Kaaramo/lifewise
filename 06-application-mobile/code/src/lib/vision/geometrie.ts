/**
 * Placement des cadres de détection (SPEC §5.12) : coordonnées normalisées (0 à 1) dans l'image, converties dans le
 * repère du viseur en tenant compte du recadrage `cover`. Formats des valeurs affichées.
 */

export interface Cadre {
  x: number;
  y: number;
  l: number;
  h: number;
}

export interface Rect {
  gauche: number;
  haut: number;
  largeur: number;
  hauteur: number;
}

export function versViseur(cadre: Cadre, image: { l: number; h: number }, viseur: { l: number; h: number }): Rect {
  const echelle = Math.max(viseur.l / image.l, viseur.h / image.h);
  const decalageX = (viseur.l - image.l * echelle) / 2;
  const decalageY = (viseur.h - image.h * echelle) / 2;
  return {
    gauche: cadre.x * image.l * echelle + decalageX,
    haut: cadre.y * image.h * echelle + decalageY,
    largeur: cadre.l * image.l * echelle,
    hauteur: cadre.h * image.h * echelle,
  };
}

const ESPACE_INSECABLE = ' ';

/** Temps mesuré par le serveur : « 0,5 s », « 9,2 s », « 92 s ». */
export function formatDuree(ms: number): string {
  const s = ms / 1000;
  const texte = s < 10 ? s.toFixed(1).replace('.', ',') : String(Math.round(s));
  return `${texte}${ESPACE_INSECABLE}s`;
}

/** Score arrondi à l'entier : « 94 % ». */
export function formatScore(c: number): string {
  return `${Math.round(c * 100)}${ESPACE_INSECABLE}%`;
}

export const HAUTEUR_ETIQUETTE = 22;

/** L'étiquette se place au-dessus du cadre, ou en dessous si elle sortirait du viseur ou chevaucherait une autre. */
export function etiquetteDessous(cadre: Rect, autres: Rect[]): boolean {
  const haut = cadre.haut - HAUTEUR_ETIQUETTE - 4;
  if (haut < 0) return true;
  const etiquette = { gauche: cadre.gauche, haut, largeur: Math.max(cadre.largeur, 96), hauteur: HAUTEUR_ETIQUETTE };
  return autres.some(
    (a) =>
      etiquette.gauche < a.gauche + a.largeur &&
      etiquette.gauche + etiquette.largeur > a.gauche &&
      etiquette.haut < a.haut + a.hauteur &&
      etiquette.haut + etiquette.hauteur > a.haut - HAUTEUR_ETIQUETTE - 4,
  );
}

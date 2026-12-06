/**
 * Rôle caméra du boîtier (SPEC §5.13, §10.2) : capture d'une image au départ, message `image.captured`
 * (`source: "phone"`), envoi au serveur, suppression de l'image du téléphone.
 */
import * as Crypto from 'expo-crypto';

import { api } from './api';
import { imageCaptureeSchema, type ImageCapturee } from './contrat/schemas';
import { reduire, supprimerFichier } from './fichiers';
import type { Cadre } from './vision/geometrie';

export const COTE_CAPTURE = 1280;
export const QUALITE_CAPTURE = 0.8;
export const DELAI_ENTRE_ENVOIS_AUTO = 30_000;

export function construireImageCapturee(p: { uri: string; largeur: number; hauteur: number; maintenant: Date }): ImageCapturee {
  const iso = p.maintenant.toISOString();
  const horodatage = p.maintenant.getTime();
  const imageId = `img_${horodatage}`;
  return {
    schema_version: '0.1.0',
    id: Crypto.randomUUID(),
    type: 'image.captured',
    timestamp: iso,
    source: 'phone',
    event_id: `evt_${horodatage}`,
    image_id: imageId,
    image_path: `phone/${imageId}.jpg`,
    captured_at: iso,
    content_type: 'image/jpeg',
    width: p.largeur,
    height: p.hauteur,
  };
}

export interface ResultatDepart {
  eventId: string;
  heure: Date;
  /** Dimensions de l'image envoyée, pour placer le cadre de la personne. */
  image: { l: number; h: number };
  personne?: number;
  porteOuverte?: boolean;
  cadrePersonne?: Cadre;
}

/** Capture, réduit, envoie. L'image est supprimée du téléphone dans tous les cas (SPEC §11). */
export async function envoyerDepart(
  capturer: () => Promise<{ uri: string; largeur: number; hauteur: number }>,
  maintenant: () => Date = () => new Date(),
): Promise<ResultatDepart> {
  const photo = await capturer();
  let reduite: string | null = null;
  try {
    const r = await reduire(photo.uri, photo, COTE_CAPTURE, QUALITE_CAPTURE);
    reduite = r.uri;
    const quand = maintenant();
    const message = imageCaptureeSchema.parse(
      construireImageCapturee({ uri: r.uri, largeur: r.largeur, hauteur: r.hauteur, maintenant: quand }),
    );
    const resultat = await api().envoyerImage(r.uri, message);
    return { eventId: message.event_id, heure: quand, image: { l: r.largeur, h: r.hauteur }, ...resultat };
  } finally {
    supprimerFichier(photo.uri);
    if (reduite && reduite !== photo.uri) supprimerFichier(reduite);
  }
}

/** Deux envois automatiques sont séparés d'au moins 30 s. */
export function peutEnvoyerAuto(dernier: Date | null, maintenant: Date): boolean {
  return dernier === null || maintenant.getTime() - dernier.getTime() >= DELAI_ENTRE_ENVOIS_AUTO;
}

export const SEUIL_MOUVEMENT = 0.12;

/**
 * Détection de mouvement approchée (drapeau `extra.detectionMouvement`, éteint par défaut) : deux vignettes JPEG
 * successives d'une scène immobile ont presque le même poids ; un écart relatif au-delà du seuil signale un mouvement.
 */
export function mouvementDetecte(poidsPrecedent: number | null, poidsActuel: number, seuil = SEUIL_MOUVEMENT): boolean {
  if (poidsPrecedent === null || poidsPrecedent <= 0 || poidsActuel <= 0) return false;
  return Math.abs(poidsActuel - poidsPrecedent) / Math.max(poidsActuel, poidsPrecedent) > seuil;
}

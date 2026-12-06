/**
 * Images temporaires (SPEC §11) : réduites avant l'envoi, supprimées juste après. Aucune image ne reste sur le
 * téléphone.
 */
import { File } from 'expo-file-system';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import { Platform } from 'react-native';

export interface ImageReduite {
  uri: string;
  largeur: number;
  hauteur: number;
}

/** Ramène le côté long à `coteLong` pixels, en JPEG. */
export async function reduire(
  uri: string,
  source: { largeur: number; hauteur: number },
  coteLong: number,
  qualite: number,
): Promise<ImageReduite> {
  const paysage = source.largeur >= source.hauteur;
  const taille = paysage
    ? { width: Math.min(coteLong, source.largeur), height: null }
    : { width: null, height: Math.min(coteLong, source.hauteur) };
  const rendu = await ImageManipulator.manipulate(uri).resize(taille).renderAsync();
  const r = await rendu.saveAsync({ compress: qualite, format: SaveFormat.JPEG });
  return { uri: r.uri, largeur: r.width, hauteur: r.height };
}

/** Supprime un fichier local s'il existe ; ne lève jamais. */
export function supprimerFichier(uri: string | null | undefined): void {
  if (!uri || Platform.OS === 'web' || !uri.startsWith('file:')) return;
  try {
    const f = new File(uri);
    if (f.exists) f.delete();
  } catch {
    // Déjà supprimé, ou dans un dossier que le système nettoie seul.
  }
}

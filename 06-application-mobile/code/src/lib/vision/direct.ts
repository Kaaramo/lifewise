/**
 * Analyse d'images pour le laboratoire vision (SPEC §5.12, §10.2). Le direct envoie une image toutes les 700 ms au
 * plus vite, et la suivante seulement après la réponse : jamais deux requêtes en vol.
 */
import { api } from '../api';
import type { AnalyseVision, ModeleVision } from '../contrat/schemas';
import { reduire, supprimerFichier } from '../fichiers';

export const INTERVALLE_DIRECT = 700;
export const COTE_DIRECT = 640;
export const COTE_PHOTO = 1280;

/** Réduit, envoie, puis supprime l'original et la copie réduite, même en cas d'échec. */
export async function analyserPhoto(
  uri: string,
  modele: ModeleVision,
  source: { largeur: number; hauteur: number } = { largeur: COTE_PHOTO, hauteur: COTE_PHOTO },
): Promise<AnalyseVision> {
  let reduite: string | null = null;
  try {
    const cote = modele === 'yolo-world' ? COTE_DIRECT : COTE_PHOTO;
    reduite = (await reduire(uri, source, cote, 0.7)).uri;
    return await api().analyser(reduite, modele);
  } finally {
    supprimerFichier(uri);
    if (reduite && reduite !== uri) supprimerFichier(reduite);
  }
}

export function boucleDirect(
  capturer: () => Promise<string>,
  analyser: (uri: string) => Promise<AnalyseVision>,
  surResultat: (a: AnalyseVision) => void,
  intervalleMs = INTERVALLE_DIRECT,
  surErreur: (e: unknown) => void = () => {},
): { arreter(): void } {
  let actif = true;
  let minuteur: ReturnType<typeof setTimeout> | null = null;

  async function tour() {
    minuteur = null;
    if (!actif) return;
    const debut = Date.now();
    try {
      const uri = await capturer();
      if (!actif) return;
      const r = await analyser(uri);
      if (actif) surResultat(r);
    } catch (e) {
      if (actif) surErreur(e);
    }
    if (!actif) return;
    minuteur = setTimeout(() => void tour(), Math.max(0, intervalleMs - (Date.now() - debut)));
  }

  minuteur = setTimeout(() => void tour(), 0);

  return {
    arreter() {
      actif = false;
      if (minuteur) clearTimeout(minuteur);
    },
  };
}

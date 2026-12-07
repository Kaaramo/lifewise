/**
 * Vérifie au chargement, côté serveur, que chaque média cité par le contenu existe dans `public/` (SPEC §9). La vidéo
 * est exclue : elle n'entre pas dans Git et le lecteur dit quoi faire si elle manque.
 */
import { existsSync } from 'node:fs';
import path from 'node:path';

import { ecrans, projet, sousEquipes } from '.';

export function verifierMedias(): void {
  const chemins = [
    ...ecrans.map((e) => e.image),
    ...sousEquipes.flatMap((e) => e.membres.map((m) => m.photo).filter((p): p is string => p !== null)),
    ...projet.ressources.map((r) => r.url).filter((u) => u.startsWith('/medias/') && !u.endsWith('.mp4')),
  ];
  const manquants = chemins.filter((c) => !existsSync(path.join(process.cwd(), 'public', c)));
  if (manquants.length) {
    throw new Error(`Médias absents de public/ : ${manquants.join(', ')}. Lancer npm run medias.`);
  }
}

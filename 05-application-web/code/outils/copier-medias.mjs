// Recopie les médias du tableau de bord dans public/medias (SPEC §8).
// Usage : npm run medias [-- <dossier de coordination>]   (défaut : ../../../Computer Vision)
import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const ICI = path.resolve(import.meta.dirname, '..');
const COORD = path.resolve(ICI, process.argv[2] ?? '../../../Computer Vision');
const SORTIE = path.join(ICI, 'public', 'medias');
const produits = [];

function dossier(...p) {
  const d = path.join(SORTIE, ...p);
  mkdirSync(d, { recursive: true });
  return d;
}
function noter(f) {
  produits.push(`${path.relative(SORTIE, f).replaceAll('\\', '/')}  ${(statSync(f).size / 1024).toFixed(0)} Ko`);
}
async function webp(source, cible, largeur, qualite = 82) {
  await sharp(source).resize({ width: largeur, withoutEnlargement: true }).webp({ quality: qualite }).toFile(cible);
  noter(cible);
}
function copier(source, cible) {
  if (!existsSync(source)) throw new Error(`Source absente : ${source}`);
  copyFileSync(source, cible);
  noter(cible);
}

// Écrans de l'application mobile (1170 × 2532) en WebP 780 px.
const ecrans = path.join(COORD, 'Application mobile', 'Écrans');
for (const f of readdirSync(ecrans).filter((f) => f.endsWith('.png'))) {
  await webp(path.join(ecrans, f), path.join(dossier('ecrans'), f.replace('.png', '.webp')), 780);
}

// Visuels des scénarios (3840 × 2160) en WebP 2400 px.
await webp(path.join(COORD, 'Visuels', 'LIFEWISE Scénario global.png'), path.join(dossier('scenarios'), 'global.webp'), 2400);
await webp(path.join(COORD, 'Visuels', 'LIFEWISE Scénario pilote.png'), path.join(dossier('scenarios'), 'pilote.webp'), 2400);

// Figures de la Vision, lues sur la branche de l'équipe.
const FIGURES = '03-vision/documents/evaluation/figures';
for (const f of ['1_grille_resultats', '2_temps_vs_justesse', '3_barres_metriques', '4_yolo_world_boites', '5_courbe_seuil']) {
  const octets = execFileSync('git', ['show', `origin/bachirou-konate:${FIGURES}/${f}.png`], { cwd: ICI, maxBuffer: 64 * 1024 * 1024 });
  if (f === '4_yolo_world_boites') {
    await webp(octets, path.join(dossier('resultats'), `${f}.webp`), 2000);
  } else {
    const cible = path.join(dossier('resultats'), `${f}.png`);
    writeFileSync(cible, octets);
    noter(cible);
  }
}

// Vidéo v2 (ignorée par Git) et son affiche, l'image à 0:04.
const video = path.join(COORD, 'Video', 'LIFEWISE Présentation v2.mp4');
copier(video, path.join(SORTIE, 'lifewise-presentation-v2.mp4'));
const image = execFileSync('ffmpeg', ['-loglevel', 'error', '-ss', '4', '-i', video, '-frames:v', '1', '-f', 'image2pipe', '-vcodec', 'png', '-'], {
  maxBuffer: 64 * 1024 * 1024,
});
await webp(image, path.join(SORTIE, 'affiche-video.webp'), 1920);

// Documents.
copier(path.join(COORD, 'Marque', 'Charte', 'LIFEWISE_Charte_graphique.pdf'), path.join(SORTIE, 'lifewise-charte.pdf'));
copier(path.join(COORD, 'Marque', 'Logo', 'LIFEWISE_Logo_usage.pdf'), path.join(SORTIE, 'lifewise-logo-usage.pdf'));
copier(path.join(COORD, 'Équipes', 'LIFEWISE Missions des sous-équipes.pdf'), path.join(SORTIE, 'lifewise-missions.pdf'));
copier(path.join(COORD, 'Rapport', 'LIFEWISE Rapport (base de travail).pdf'), path.join(SORTIE, 'lifewise-rapport.pdf'));

// Photos des membres, si elles ont été déposées dans medias-sources/membres (Prenom_Nom.jpg) : 192 × 192, cadrées.
// Chaque photo est recadrée sur la tête entière, avec une marge : [gauche, haut, côté] en pixels de l'original.
const CADRAGES = {
  'adila-yassir': [150, 0, 1500],
  'adnane-qassiri': [127, 0, 800],
  'aymane-hayoun': [295, 77, 330],
  'bachirou-konate': [130, 40, 480],
  'karamo-sylla': [92, 0, 410],
  'michel-sagesse-kolie': [0, 0, 1020],
  'mohamed-channa': [45, 0, 950],
  'said-jadli': [155, 155, 300],
  'yasser-nadi': [0, 83, 1193],
  'zakaria-tahiri': [60, 0, 1080],
};
const photos = path.join(ICI, 'medias-sources', 'membres');
if (existsSync(photos)) {
  for (const f of readdirSync(photos).filter((f) => /\.(jpe?g|png)$/i.test(f))) {
    const nom = path.parse(f).name.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z]+/g, '-');
    const cible = path.join(dossier('membres'), `${nom}.webp`);
    let image = sharp(path.join(photos, f));
    const cadre = CADRAGES[nom];
    if (cadre) image = image.extract({ left: cadre[0], top: cadre[1], width: cadre[2], height: cadre[2] });
    await image.resize(192, 192, { fit: 'cover', position: 'attention' }).webp({ quality: 82 }).toFile(cible);
    noter(cible);
  }
}

console.log(`${produits.length} médias :\n${produits.join('\n')}`);

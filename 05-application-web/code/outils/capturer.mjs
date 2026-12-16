// Vérification d'un bloc par le rendu (plan, tâche 11) : captures, mesures, cas difficiles, liens.
// Usage : node outils/capturer.mjs <url du serveur> <dossier de sortie>   (Playwright installé globalement)
import { createRequire } from 'node:module';
import { mkdirSync, renameSync, existsSync } from 'node:fs';
import path from 'node:path';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const BASE = process.argv[2] ?? 'http://localhost:3100';
const SORTIE = path.resolve(process.argv[3] ?? '../documents/preuves/captures');
mkdirSync(SORTIE, { recursive: true });

const PAGES = [
  ['01-vue-ensemble', '/'],
  ['02-projet', '/projet/'],
  ['03-architecture', '/architecture/'],
  ['04-equipes', '/equipes/'],
  ['05-resultats', '/resultats/'],
  ['06-application', '/application/'],
  ['07-avancement', '/avancement/'],
  ['08-ressources', '/ressources/'],
];
const CHARTE = ['10,10,11', '23,24,26', '42,44,48', '244,244,242', '139,143,150', '94,98,105', '255,122,26', '43,214,123', '255,194,51', '18,19,21', '0,0,0'];

async function attendreServeur() {
  for (let i = 0; i < 120; i++) {
    try {
      if ((await fetch(BASE)).ok) return;
    } catch {}
    await new Promise((r) => setTimeout(r, 1000));
  }
  throw new Error('Serveur injoignable');
}

async function mesurer(p) {
  return p.evaluate((charte) => {
    const els = [...document.querySelectorAll('body *')];
    const textes = els.filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) && e.getClientRects().length);
    const couleurs = new Set();
    for (const e of els) {
      const s = getComputedStyle(e);
      for (const c of [s.color, s.backgroundColor, s.borderTopColor]) {
        const m = c.match(/rgba?\((\d+), (\d+), (\d+)(?:, ([\d.]+))?\)/);
        if (m && m[4] !== '0') couleurs.add(`${m[1]},${m[2]},${m[3]}`);
      }
    }
    return {
      hauteur: document.documentElement.scrollHeight,
      debord: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      petit: Math.min(...textes.map((e) => parseFloat(getComputedStyle(e).fontSize))),
      horsCharte: [...couleurs].filter((c) => !charte.includes(c)),
    };
  }, CHARTE);
}

const journal = [];
const noter = (l) => { journal.push(l); console.log(l); };

await attendreServeur();
const nav = await chromium.launch({
  executablePath: 'C:/Users/ksthe/AppData/Local/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-win64/chrome-headless-shell.exe',
});

for (const [nom, l, h, dsf] of [['bureau', 1440, 900, 1], ['telephone', 390, 844, 2]]) {
  const ctx = await nav.newContext({ viewport: { width: l, height: h }, deviceScaleFactor: dsf, locale: 'fr-FR' });
  const p = await ctx.newPage();
  const erreurs = [];
  p.on('pageerror', (e) => erreurs.push(String(e).slice(0, 200)));
  p.on('console', (m) => m.type() === 'error' && erreurs.push(m.text().slice(0, 200)));
  for (const [cle, url] of PAGES) {
    await p.goto(BASE + url, { waitUntil: 'networkidle' });
    await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(1400);
    const m = await mesurer(p);
    noter(`${nom} ${cle} : hauteur ${m.hauteur}, débord ${m.debord}, plus petit texte ${m.petit} px, couleurs hors charte ${m.horsCharte.join(' ') || 'aucune'}`);
    await p.screenshot({ path: path.join(SORTIE, `${cle}-${nom}.png`), fullPage: nom === 'telephone' });
  }
  noter(`${nom} erreurs : ${erreurs.length ? [...new Set(erreurs)].join(' | ') : 'aucune'}`);
  await ctx.close();
}

// Cas difficiles (Review Focus du plan).
const ctx = await nav.newContext({ viewport: { width: 1440, height: 900 }, locale: 'fr-FR' });
const p = await ctx.newPage();
await p.goto(BASE + '/equipes/#equipe-3', { waitUntil: 'networkidle' });
await p.waitForTimeout(1200);
noter(`Ancre à froid /equipes/#equipe-3 : panneau « ${await p.locator('.panneau').getAttribute('aria-label').catch(() => 'absent')} »`);
await p.screenshot({ path: path.join(SORTIE, 'etat-equipe-vision.png') });
await p.keyboard.press('Escape');
await p.waitForTimeout(500);
noter(`Échap ferme le panneau : ${(await p.locator('.panneau').count()) === 0 ? 'oui' : 'non'}`);
await p.goto(BASE + '/equipes/#equipe-1', { waitUntil: 'networkidle' });
await p.waitForTimeout(1000);
noter(`Initiales sans photo (IoT) : ${await p.locator('.panneau .initiales').first().textContent()}`);
for (const v of ['xyz', 'decision', 'data']) {
  await p.goto(BASE + `/resultats/?volet=${v}`, { waitUntil: 'networkidle' });
  await p.waitForTimeout(900);
  noter(`?volet=${v} : position active « ${await p.locator('.volet [aria-selected="true"]').textContent()} »`);
  await p.screenshot({ path: path.join(SORTIE, `etat-resultats-${v}.png`) });
}
await p.goto(BASE + '/application/', { waitUntil: 'networkidle' });
await p.waitForTimeout(900);
await p.locator('.cadre').first().click();
await p.waitForTimeout(500);
await p.keyboard.press('ArrowRight');
await p.waitForTimeout(400);
noter(`Visionneuse : « ${await p.locator('.visionneuse').getAttribute('aria-label')} » après une flèche`);
await p.screenshot({ path: path.join(SORTIE, 'etat-visionneuse.png') });
await p.keyboard.press('Escape');

const video = path.resolve('public/medias/lifewise-presentation-v2.mp4');
if (existsSync(video)) {
  renameSync(video, video + '.cache');
  try {
    await p.goto(BASE + '/', { waitUntil: 'networkidle' });
    await p.waitForTimeout(800);
    await p.locator('.lecture').click().catch(() => undefined);
    await p.waitForTimeout(1200);
    noter(`Vidéo absente : ${(await p.locator('.video-absente').textContent().catch(() => 'aucun message')) ?? 'aucun message'}`);
    await p.screenshot({ path: path.join(SORTIE, 'etat-video-absente.png') });
  } finally {
    renameSync(video + '.cache', video);
  }
}
await ctx.close();

const tel = await nav.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, locale: 'fr-FR' });
const t = await tel.newPage();
await t.goto(BASE + '/', { waitUntil: 'networkidle' });
await t.locator('.bouton-menu').click();
await t.waitForTimeout(500);
noter(`Feuille de menu ouverte : ${(await t.locator('.feuille-menu').count()) === 1 ? 'oui' : 'non'}`);
await t.screenshot({ path: path.join(SORTIE, 'etat-menu-telephone.png') });
await t.keyboard.press('Escape');
await t.waitForTimeout(400);
noter(`Échap ferme la feuille : ${(await t.locator('.feuille-menu').count()) === 0 ? 'oui' : 'non'}`);
await tel.close();

const reduit = await nav.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
const r = await reduit.newPage();
await r.goto(BASE + '/', { waitUntil: 'networkidle' });
await r.waitForTimeout(300);
await r.screenshot({ path: path.join(SORTIE, 'etat-mouvement-reduit.png') });
noter('Mouvement réduit : capture prise 300 ms après le chargement');
await reduit.close();

// Liens : chaque ressource et chaque lien des pages.
const liens = new Set();
const c2 = await nav.newContext();
const q = await c2.newPage();
for (const [, url] of PAGES) {
  await q.goto(BASE + url, { waitUntil: 'networkidle' });
  for (const h of await q.locator('a[href]').evaluateAll((as) => as.map((a) => a.href))) liens.add(h.split('#')[0]);
}
await c2.close();
for (const lien of [...liens].sort()) {
  let statut;
  try {
    statut = (await fetch(lien, { method: 'GET', redirect: 'follow' })).status;
  } catch (e) {
    statut = `erreur ${e.cause?.code ?? e.message}`;
  }
  noter(`lien ${statut} ${lien}`);
}
await nav.close();

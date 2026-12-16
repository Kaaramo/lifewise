// Capture les quatre esquisses à 1440 × 900 et 390 × 844, pleine page, et mesure hauteur et débordement.
const { chromium } = require('playwright');
const path = require('path');
const { pathToFileURL } = require('url');

const ICI = __dirname;
const pages = ['vue-ensemble', 'equipes', 'resultats', 'application'];

(async () => {
  const nav = await chromium.launch({
    executablePath:
      'C:/Users/ksthe/AppData/Local/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-win64/chrome-headless-shell.exe',
  });
  for (const [nom, l, h, dsf] of [['bureau', 1440, 900, 1], ['telephone', 390, 844, 2]]) {
    const ctx = await nav.newContext({ viewport: { width: l, height: h }, deviceScaleFactor: dsf });
    const p = await ctx.newPage();
    const erreurs = [];
    p.on('pageerror', (e) => erreurs.push(String(e)));
    for (const pg of pages) {
      await p.goto(pathToFileURL(path.join(ICI, pg + '.html')).href);
      await p.waitForLoadState('networkidle');
      await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(1600);
      const m = await p.evaluate(() => ({
        haut: document.documentElement.scrollHeight,
        large: document.documentElement.scrollWidth,
        vue: document.documentElement.clientWidth,
        petit: [...document.querySelectorAll('body *')]
          .filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()))
          .map((e) => parseFloat(getComputedStyle(e).fontSize))
          .reduce((a, b) => Math.min(a, b), 99),
      }));
      console.log(nom, pg, 'hauteur', m.haut, 'débord', Math.max(0, m.large - m.vue), 'plus petit texte', m.petit);
      await p.screenshot({ path: path.join(ICI, 'captures', `${pg}-${nom}.png`), fullPage: nom === 'telephone' });
    }
    if (erreurs.length) console.log(erreurs.join('\n'));
    await ctx.close();
  }
  await nav.close();
})();

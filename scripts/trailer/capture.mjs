// Shoots the plates named on the command line (or all) from the built page, frame by frame on a virtual clock
// (clock.js), so each frame is drawn at its exact trailer time. The orbs flare on the frames where the score
// sounds their planet. node scripts/trailer/capture.mjs [plate ...]
import { createRequire } from 'node:module'; const { chromium } = createRequire(import.meta.url)('playwright');
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { HERE, OUT } from './paths.mjs';
import { serve } from './serve.mjs';
import { PLATES, FPS, events } from './edl.mjs';
const EV = events().filter((e) => e.type === 'voice');
const names = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(PLATES);
const port = 4400 + Math.floor(Math.random() * 500);
const srv = await serve(port);
const browser = await chromium.launch();
const STAGE = `body.natal .ne-stage{position:fixed!important;left:0;top:0;width:100vw!important;height:100vh!important;max-height:none!important;aspect-ratio:auto!important;border-radius:0!important;margin:0!important;z-index:99990}
  body.natal .ne-stage .replay, body.natal .ne-stage [data-share]{display:none!important}`;
const TIPCSS = { klotho: `body.natal #tip{transform:translate(120px,548px)!important}`, atropos: `body.natal #tip{transform:translate(120px,548px)!important}` };

for (const name of names) {
  const P = PLATES[name]; const t0 = Date.now();
  mkdirSync(join(OUT, 'plates', name), { recursive: true });
  const ctx = await browser.newContext({ viewport: { width: 540, height: 960 }, deviceScaleFactor: 2 });
  const pg = await ctx.newPage();
  pg.on('pageerror', (e) => console.log(name, 'pageerror', e.message));
  await pg.addInitScript({ path: join(HERE, 'clock.js') });
  await pg.goto(`http://localhost:${port}/gallery/horoskopos/`, { waitUntil: 'load' });
  await pg.waitForTimeout(250);
  if (P.kind === 'wheel') await pg.addStyleTag({ content: STAGE });
  if (P.hover && TIPCSS[P.hover.id]) await pg.addStyleTag({ content: TIPCSS[P.hover.id] });
  await pg.mouse.move(2, 2);
  const tick = (ms) => pg.evaluate((ms) => window.__tick(ms), ms);
  await pg.evaluate((r) => document.querySelector(`[data-room=${r}]`).click(), P.room);
  const pre = P.start === 'house' ? 3.0 : 2.0;
  const base = await pg.evaluate(() => window.__vt()) + 500 - (P.t0 - pre) * 1000; // vt for trailer time t is base + t*1000
  await tick(500);
  if (P.start === 'house') {
    await pg.evaluate(() => { document.querySelector('[data-start=house]').click(); self.__natal.skip(); });
    if (P.second) await pg.evaluate((id) => { const N = self.__natal; N.setSlot(1, N.M.specOf(N.figById(id))); N.S.focus = 0; }, P.second);
    if (P.view) await pg.evaluate((v) => [...document.querySelectorAll('#views button, #views [role=tab]')].find((x) => x.textContent.trim().toLowerCase() === v).click(), P.view);
    if (P.tab) await pg.evaluate((t) => document.querySelector(`#tabs [data-tab=${t}]`).click(), P.tab);
    if (P.transit) await pg.evaluate(() => document.querySelector('#tabs [data-tab=seasons]').click());
  }
  await tick(16);
  // actions on the trailer clock
  const acts = [];
  if (P.click != null) acts.push([P.click, async () => pg.evaluate(() => document.querySelector('[data-start=house]').click())]);
  if (P.hover) acts.push([P.hover.at, async () => {
    const h = await pg.evaluate((id) => self.__natal.hits().find((h) => h.id === id), P.hover.id);
    if (h) { await pg.mouse.move(h.x, h.y); } else console.log(name, 'no hit for', P.hover.id);
  }]);
  for (const [t, r] of P.rooms || []) acts.push([t, async () => pg.evaluate((r) => document.querySelector(`[data-room=${r}]`).click(), r)]);
  for (const [t, v] of P.views || []) acts.push([t, async () => pg.evaluate((v) => [...document.querySelectorAll('#views button, #views [role=tab]')].find((x) => x.textContent.trim().toLowerCase() === v).click(), v)]);
  if (P.transit) acts.push([P.transit, async () => pg.evaluate(() => { const l = document.querySelector('li[data-tr]'); if (l) l.click(); else console.log('no transit row'); })]);
  acts.sort((a, b) => a[0] - b[0]);
  // UI plates: where the page is scrolled, frame by frame
  let scrollAt = null;
  if (P.kind === 'ui') {
    await tick(600); await pg.waitForTimeout(300); await tick(300);
    const y0 = await pg.evaluate((tab) => {
      if (tab === 'reading') {
        const el = [...document.querySelectorAll('#body *')].find((e) => /I am Helios/.test(e.textContent) && e.children.length < 8 && e.textContent.length < 2600);
        return (el.closest('.god') || el).getBoundingClientRect().top + scrollY;
      }
      const els = [...document.querySelectorAll('#body *')].filter((e) => /^Key of the chart/i.test(e.textContent.trim())).sort((a, b) => a.textContent.length - b.textContent.length);
      return els[0].getBoundingClientRect().top + scrollY;
    }, P.tab);
    const top = P.tab === 'reading' ? y0 - 250 : y0 - 330, drift = P.tab === 'reading' ? 90 : 24;
    scrollAt = (t) => top + drift * ((t - P.t0) / (P.t1 - P.t0));
  }
  // walk the clock from the pre-roll to t1, shooting from t0
  const f0 = Math.round((P.t0 - pre) * FPS), fs = Math.round(P.t0 * FPS), f1 = Math.round(P.t1 * FPS);
  let prevT = (f0 - 1) / FPS, ai = 0;
  for (let f = f0; f < f1; f++) {
    const t = f / FPS;
    while (ai < acts.length && acts[ai][0] <= t + 1e-6) { await acts[ai][1](); ai++; }
    const fl = EV.filter((e) => e.flash > prevT + 1e-6 && e.flash <= t + 1e-6).map((e) => [e.id, base + e.flash * 1000]);
    await pg.evaluate(([target, fl]) => { const N = self.__natal; for (const [id, v] of fl) N.S.flash[id] = v; while (window.__vt() + 0.5 < target) window.__tick(Math.min(1000 / 30, target - window.__vt())); }, [base + t * 1000, fl]);
    if (scrollAt) await pg.evaluate((y) => window.scrollTo(0, y), scrollAt(t));
    if (f >= fs) await pg.screenshot({ path: join(OUT, 'plates', name, String(f).padStart(4, '0') + '.jpg'), type: 'jpeg', quality: 93 });
    prevT = t;
  }
  console.log(name, 'frames', f1 - fs, 'in', ((Date.now() - t0) / 1000).toFixed(1) + 's');
  await ctx.close();
}
await browser.close(); srv.close();

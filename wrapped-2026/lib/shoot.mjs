// Shoots the real art the slides are built on.
//   node wrapped-2026/lib/shoot.mjs dome      the Foyer dome (src/scripts/museum-art/rotunda.ts) from the built
//                                             homepage, in the Mysteries, frame by frame on a virtual clock:
//                                             once with the M on its waterline and once without, so the cover
//                                             can light the letter. Goes to .work/plates/.
//   node wrapped-2026/lib/shoot.mjs loops     the four machines' five-second loops (public/reel/<id>/loop.mp4,
//                                             shot from the live pages by `npm run reel`) as frames.
//   node wrapped-2026/lib/shoot.mjs coin      the Janus coin from the homepage's Threshold, to assets/.
//   node wrapped-2026/lib/shoot.mjs sites     thumbnails of the live public sites, to assets/sites/ (kept in
//                                             the repo, so a re-render does not depend on the network).
// make.mjs runs dome and loops when their plates are missing; coin and sites are run by hand.
import { createRequire } from 'node:module'; const { chromium } = createRequire(import.meta.url)('playwright');
import { mkdirSync, writeFileSync, existsSync, rmSync, readdirSync, readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { ROOT, DIST, PLATES, ASSETS, PUBLIC, FPS } from './paths.mjs';
import { serve } from './serve.mjs';
import { SITES, MACHINES, DOME_SECONDS } from '../src/timeline.mjs';

const CLOCK = join(ROOT, 'scripts/trailer/clock.js');
const pad = (n) => String(n).padStart(4, '0');

// The eye of the dome, in CSS px of a 540x675 phone view shot at 2x: centre (270, 235), radius 128.
const EYE = { cx: 270, cy: 232, r: 128 };
const DOME_CSS = (mark) => `
  .site-nav, .iw-pager, .skip-link, .ring, .foyer__mode, dialog { display: none !important; }
  html, body { overflow: hidden !important; }
  main > *:not(.foyer), main > .foyer ~ *, footer, .site-footer { display: none !important; }
  .foyer > *:not(.foyer__art):not(.foyer__inner) { display: none !important; }
  main { margin: 0 !important; padding: 0 !important; }
  .foyer { position: fixed !important; inset: 0 !important; width: 100vw !important; height: 100vh !important; min-height: 0 !important; margin: 0 !important; padding: 0 !important; z-index: 9999; }
  .foyer__art { position: absolute !important; inset: 0 !important; width: 100% !important; height: 100% !important; opacity: 1 !important; transition: none !important; -webkit-mask-image: none !important; mask-image: none !important; }
  .foyer__inner > *:not(.foyer__eye), .foyer__eye > *:not(.foyer__mark) { display: none !important; }
  .foyer__inner { position: static !important; }
  .foyer__eye { position: fixed !important; left: ${EYE.cx - EYE.r}px !important; top: ${EYE.cy - EYE.r}px !important; width: ${EYE.r * 2}px !important; height: ${EYE.r * 2}px !important; margin: 0 !important; padding: 0 !important; visibility: hidden !important; }
  .foyer__mark { position: fixed !important; left: ${EYE.cx - 80}px !important; top: ${EYE.cy - 92}px !important; width: 160px !important; height: 190px !important; margin: 0 !important; visibility: hidden !important; ${mark ? '' : 'display: none !important;'} }
`;

async function dome(browser, port) {
  if (!existsSync(join(DIST, 'index.html'))) throw new Error('No built site in dist/: run `npx astro build` first.');
  const n = Math.round(DOME_SECONDS * FPS);
  for (const [name, mark] of [['domeA', false], ['domeB', true]]) {
    const dir = join(PLATES, name); rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true });
    const ctx = await browser.newContext({ viewport: { width: 540, height: 675 }, deviceScaleFactor: 2 });
    const pg = await ctx.newPage();
    pg.on('pageerror', (e) => console.log(name, 'pageerror', e.message));
    await pg.addInitScript({ path: CLOCK });
    await pg.addInitScript(() => { try { localStorage.setItem('iw-mode', 'mysteries'); sessionStorage.setItem('iw:threshold-greeted', '1'); } catch {} });
    await pg.goto(`http://localhost:${port}/`, { waitUntil: 'load' });
    await pg.addStyleTag({ content: DOME_CSS(mark) });
    await pg.evaluate(() => { document.documentElement.dataset.mode = 'mysteries'; dispatchEvent(new Event('iw:mode')); dispatchEvent(new Event('resize')); });
    const tick = (ms) => pg.evaluate((ms) => window.__tick(ms), ms);
    for (let i = 0; i < 20; i++) await tick(50);       // let the page settle; both plates start at the same clock
    await pg.waitForTimeout(400); await tick(16);
    for (let f = 0; f < n; f++) {
      await pg.screenshot({ path: join(dir, pad(f) + '.jpg'), type: 'jpeg', quality: 93 });
      await tick(1000 / FPS);
    }
    await ctx.close();
    console.log(name, n, 'frames');
  }
  // device px (2x): the eye's centre and radius, and the waterline the M stands on (60% down its box)
  writeFileSync(join(PLATES, 'dome.json'), JSON.stringify({ frames: n, cx: EYE.cx * 2, cy: EYE.cy * 2, R0: EYE.r * 2, wl: (EYE.cy - 92 + 190 * 0.6) * 2, mh: 190 * 0.6 * 2 }));
}

function loops() {
  for (const id of MACHINES) {
    const dir = join(PLATES, 'loop-' + id); rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true });
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', join(PUBLIC, 'reel', id, 'loop.mp4'), '-vf', `fps=${FPS}`, '-q:v', '3', '-start_number', '0', join(dir, '%04d.jpg')]);
    console.log('loop', id);
  }
}

async function coin(browser, port) {
  const ctx = await browser.newContext({ viewport: { width: 900, height: 900 }, deviceScaleFactor: 3 });
  const pg = await ctx.newPage();
  await pg.addInitScript(() => { try { localStorage.setItem('iw-mode', 'mysteries'); } catch {} });
  await pg.goto(`http://localhost:${port}/`, { waitUntil: 'load' });
  await pg.waitForTimeout(1500);
  // the coin where it hangs, in the Threshold's own light; the slide cuts it round
  await pg.waitForTimeout(3000);
  const r = await pg.evaluate(() => { const b = document.querySelector('.thr__coin .coin__side--obv').getBoundingClientRect(); return { x: b.x, y: b.y, width: b.width, height: b.height }; });
  await pg.screenshot({ path: join(ASSETS, 'janus-coin.png'), clip: r });
  await ctx.close(); console.log('coin');
}

async function sites(browser) {
  mkdirSync(join(ASSETS, 'sites'), { recursive: true });
  for (const s of SITES) {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1, ignoreHTTPSErrors: false });
    const pg = await ctx.newPage();
    try {
      const r = await pg.goto(s.url, { waitUntil: 'load', timeout: 45000 });
      await pg.waitForTimeout(3500);
      await pg.screenshot({ path: join(ASSETS, 'sites', s.slug + '.jpg'), type: 'jpeg', quality: 86 });
      console.log(s.slug, r?.status(), await pg.title());
    } catch (e) { console.log(s.slug, 'FAILED', e.message.split('\n')[0]); }
    await ctx.close();
  }
}

/** The gallery pieces on view, oldest first: the wall of share images on slide 07 reads this. */
export function pieces() {
  const dir = join(ROOT, 'src/content/gallery');
  const list = readdirSync(dir).filter((f) => f.endsWith('.md')).map((f) => { const s = readFileSync(join(dir, f), 'utf8'); return { id: f.slice(0, -3), date: +new Date((s.match(/^date:\s*(.+)$/m) || [])[1] || 0), client: /^newlyHung:\s*false/m.test(s), on: !/^status:\s*forthcoming/m.test(s) }; })
    .filter((p) => p.on && existsSync(join(PUBLIC, 'og', p.id + '.jpg'))).sort((a, b) => a.client - b.client || b.date - a.date);
  mkdirSync(PLATES, { recursive: true }); writeFileSync(join(PLATES, 'pieces.json'), JSON.stringify(list.map((p) => p.id)));
  return list;
}

export async function shoot(what) {
  if (what.includes('pieces')) pieces();
  const need = what.filter((w) => w !== 'loops' && w !== 'pieces');
  if (what.includes('loops')) loops();
  if (!need.length) return;
  const server = await serve(); const browser = await chromium.launch();
  try {
    if (need.includes('dome')) await dome(browser, server.port);
    if (need.includes('coin')) await coin(browser, server.port);
    if (need.includes('sites')) await sites(browser);
  } finally { await browser.close(); server.close(); }
}
if (import.meta.url === `file://${process.argv[1]}`) await shoot(process.argv.slice(2));

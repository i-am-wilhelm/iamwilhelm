/**
 * Renders a share image for every scroll page (everything under /gallery/)
 * from the page itself: the built route is
 * served from dist/, opened at 1200x630 with the canvas running, and the
 * opening frame is screenshotted to public/og/<slug>.jpg (JPEG keeps every
 * card well under the ~300 KB some messaging apps allow for previews). Poem.astro and
 * writings/[slug].astro pick these up by slug, add a content-hash ?v= so
 * a re-render busts share caches, and fall back to /og.png.
 *
 * Run after a build, and again whenever a new scrolly is hung:
 *   npm run og:scrollies
 * Name slugs to render only those, leaving every other card's bytes (and its
 * cache-busting hash) as they are:
 *   npm run og:scrollies -- everyone-searchable
 * The foot (ScrollFoot) and every exit are hidden in the shot by data-og-hide.
 * A page named in STILL is shot under prefers-reduced-motion (its held frame).
 * A page named in ACTS is given a hand (a press, a click) before the shot.
 *
 * Needs a local Chromium (Playwright's, or set CHROMIUM_PATH).
 */
import { createServer } from 'node:http';
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { dirname, extname, join, resolve } from 'node:path';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dist = resolve(root, 'dist');
if (!existsSync(resolve(dist, 'index.html'))) throw new Error('dist/ is missing. Run `astro build` first.');
const out = resolve(root, 'public/og');
mkdirSync(out, { recursive: true });

/* Which routes get a rendered card: every Gallery page (every scroll page
   lives under /gallery/ since the face-lift). Most shoot their hero at the
   full 1200x630. A descent piece (a writings entry with `treatment: descent`
   under the same slug, The Unseen One) is a narrow column on a wide wall, so
   it shoots at 800x420 scaled up (the column fills the card), centred on the
   poem's title movement; `target` is the selector to centre on. Any page can
   instead mark one element data-og-frame to be centred (see below). */
/* Pages shot under prefers-reduced-motion, where the page draws its own
   held frame. Depth Chart's meteor is in flight for 2.6s of each 7.4s
   loop, so a timed shot catches it anywhere or not at all; the held frame
   is the page's own, with the meteor mid-fall. The So-Called Count's alias
   line scrambles through glyphs into a new name every 3.2s, and a timed
   shot lands mid-scramble; held, it reads "Comte de Saint-Germain". */
const STILL = new Set(['depth-chart', 'the-so-called-count']);
/* Pages whose card is a moment a hand brings about: what to do once the
   frame has settled, before the shot. The Middle Voice frames its stage on
   the theater (data-og-frame on the actor's card in III); its mask opens
   tragic and turns comic on its own only after some seconds, so one press
   of the gold button ("Change the mask") turns it, and it eases over. */
const ACTS = {
  'the-middle-voice': async (page) => {
    await page.evaluate(() => document.getElementById('poke')?.click());
    await page.waitForTimeout(1800);
  },
  /* The Caterpillar's card is The Discs at beat 7.3 on the night stage,
     the clock frozen at 2.0, with the title alone at left: the page's own
     hook (window.__cbuOG) sets that up and resolves once it is drawn. */
  'the-caterpillar-builds-its-own-unbecoming': async (page) => {
    await page.evaluate(() => window.__cbuOG());
    await page.waitForTimeout(400);
  },
  /* The Song's card is the roll call at even weights, two seconds of it,
     with the title and the Comma's gap: drawn whole by the page's own hook. */
  'the-song-that-cannot-close': async (page) => {
    await page.evaluate(() => window.__songOG());
  },
  /* Picked's card is its title written in open doors across the whole wall,
     the text card put away and the doors run to rest on the page's own clock. */
  picked: async (page) => {
    await page.evaluate(() => {
      const p = window.__picked, s = document.querySelector('.stop[data-id="T"]');
      document.querySelectorAll('.card, .pk-bar, [data-iw-pager]').forEach((n) => (n.style.display = 'none'));
      p.hold = true;
      p.center = 0.025;
      scrollTo({ top: s.offsetTop - innerHeight * 0.2, behavior: 'instant' });
      p.step(240);
    });
  },
  /* Out Loud's card is its title in open doors, with the shut doors above and below it lit on the bass. */
  'out-loud': async (page) => {
    await page.evaluate(() => {
      const p = window.__outloud;
      document.querySelectorAll('.ol-p, .ol-nav, .poem-exit').forEach((n) => (n.style.visibility = 'hidden'));
      p.hold();
      p.WALL.center = true;
      p.go('outloud');
      p.step(325);
      /* The clock is stopped, so the frame is kept as a picture: the canvas would come up blank. */
      const wall = document.getElementById('ol-wall'), shot = new Image();
      shot.src = wall.toDataURL('image/png');
      shot.style.cssText = 'position:fixed;inset:0;width:100%;height:100%';
      wall.replaceWith(shot);
      return shot.decode();
    });
  },
};
const only = process.argv.slice(2).filter((a) => !a.startsWith('-'));
let routes = [];
const descent = (slug) => {
  const md = resolve(root, 'src/content/writings', `${slug}.md`);
  if (!existsSync(md)) return false;
  const fm = readFileSync(md, 'utf8').split('---')[1] || '';
  return /^treatment:\s*descent/m.test(fm);
};
for (const f of readdirSync(resolve(root, 'src/pages/gallery'))) {
  if (f === 'index.astro' || !f.endsWith('.astro')) continue;
  const slug = f.replace(/\.astro$/, '');
  routes.push(
    descent(slug)
      ? { slug, route: `/gallery/${slug}/`, width: 800, settle: 2200, target: '.poem-front, .poem-movement' }
      : { slug, route: `/gallery/${slug}/`, width: 1200, settle: 1600 },
  );
}
if (only.length) {
  const unknown = only.filter((s) => !routes.some((r) => r.slug === s));
  if (unknown.length) throw new Error(`No scroll page for: ${unknown.join(', ')}`);
  routes = routes.filter((r) => only.includes(r.slug));
}

/* A tiny static server over dist/, so fonts and scripts load as they do live. */
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.png': 'image/png', '.svg': 'image/svg+xml', '.json': 'application/json', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.wasm': 'application/wasm' };
const server = createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  let file = join(dist, p);
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
  if (!existsSync(file)) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'content-type': types[extname(file)] || 'application/octet-stream' });
  res.end(readFileSync(file));
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${server.address().port}`;

const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
for (const { slug, route, width, settle, target } of routes) {
  const height = Math.round((width * 630) / 1200);
  const page = await browser.newPage({
    viewport: { width, height },
    deviceScaleFactor: 1200 / width,
    ...(STILL.has(slug) && { reducedMotion: 'reduce' }),
  });
  await page.goto(base + route, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  /* A page can name its own card: the element marked data-og-frame is
     centred instead of the opening frame (Where It Was shoots its lyre and
     dike panel), and <html> gets the class `og`, which the page's CSS can
     use to show that frame in its resolved state. */
  const frame = target ?? ((await page.$('[data-og-frame]')) ? '[data-og-frame]' : null);
  if (frame) {
    await page.evaluate((t) => {
      document.documentElement.classList.add('og');
      document.querySelector(t)?.scrollIntoView({ block: 'center' });
    }, frame);
  }
  await page.waitForTimeout(settle);
  if (ACTS[slug]) await ACTS[slug](page);
  /* Hide the fixed exits and rails so the card is the work alone; a page
     marks any other site chrome (a top bar's way back) with data-og-hide. */
  await page.addStyleTag({ content: '.poem-exit, .descent-exit, #rail, .orchestra-pit, .pit-toggle, [data-og-hide] { display: none !important }' });
  await page.waitForTimeout(80);
  writeFileSync(resolve(out, `${slug}.jpg`), await page.screenshot({ type: 'jpeg', quality: 88 }));
  console.log(`wrote public/og/${slug}.jpg  (${route}, ${width}x${height} @${(1200 / width).toFixed(2)}x)`);
  await page.close();
}
await browser.close();
server.close();

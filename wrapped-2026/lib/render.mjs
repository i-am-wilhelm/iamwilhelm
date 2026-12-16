// Draws every frame of the named slides: the page is handed its time, draws, and is photographed.
//   node wrapped-2026/lib/render.mjs 3 7            slides 3 and 7 (default: all)
//   node wrapped-2026/lib/render.mjs 3 --stills 0,3.2,8.9   only those moments, to .work/stills/
import { createRequire } from 'node:module'; const { chromium } = createRequire(import.meta.url)('playwright');
import { mkdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { FRAMES, WORK, W, H, FPS } from './paths.mjs';
import { serve } from './serve.mjs';
import { TL } from '../src/timeline.mjs';
const p2 = (n) => String(n).padStart(2, '0'), p4 = (n) => String(n).padStart(4, '0');

export async function render(slides, { stills = null, workers = 3 } = {}) {
  const server = await serve(); const browser = await chromium.launch({ args: ['--font-render-hinting=none'] });
  const queue = [...slides];
  const one = async () => {
    for (let n; (n = queue.shift()) !== undefined;) {
      const t0 = Date.now(), ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1 }), pg = await ctx.newPage();
      pg.on('pageerror', (e) => console.log(`slide ${n} pageerror`, e.message)); pg.on('console', (m) => { if (m.type() === 'error') console.log(`slide ${n}`, m.text()); });
      await pg.goto(`http://localhost:${server.port}/w/src/slide.html?n=${n}`, { waitUntil: 'load' });
      await pg.evaluate(() => window.__ready);
      if (stills) {
        mkdirSync(join(WORK, 'stills'), { recursive: true });
        for (const t of stills) { await pg.evaluate((t) => window.__draw(t), t); await pg.screenshot({ path: join(WORK, 'stills', `s${p2(n)}-${t.toFixed(2)}.png`) }); }
      } else {
        const dir = join(FRAMES, p2(n)); rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true });
        const total = Math.round(TL[n].dur * FPS);
        for (let f = 0; f < total; f++) { await pg.evaluate((t) => window.__draw(t), f / FPS); await pg.screenshot({ path: join(dir, p4(f) + '.png') }); }
        console.log(`slide ${p2(n)}: ${total} frames in ${((Date.now() - t0) / 1000).toFixed(0)}s`);
      }
      await ctx.close();
    }
  };
  try { await Promise.all(Array.from({ length: Math.min(workers, slides.length) }, one)); } finally { await browser.close(); server.close(); }
}
if (import.meta.url === `file://${process.argv[1]}`) {
  const a = process.argv.slice(2), si = a.indexOf('--stills'), stills = si >= 0 ? a[si + 1].split(',').map(Number) : null;
  const ns = a.filter((x, i) => /^\d+$/.test(x) && i !== si + 1).map(Number);
  await render(ns.length ? ns : Object.keys(TL).map(Number), { stills });
}

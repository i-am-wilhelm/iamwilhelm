// The built page, opened on the stepped clock with its sound recorded and the reel's layer over it.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { HERE, ROOT, chromium } from './paths.mjs';
import { serve } from '../../trailer/serve.mjs';
import { H, PAGE, W } from './reels.mjs';

export async function studio() {
  const port = 5200 + Math.floor(Math.random() * 600), srv = await serve(port), browser = await chromium.launch();
  const base = `http://localhost:${port}`;
  const open = async () => {
    const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2, colorScheme: 'dark', reducedMotion: 'no-preference' });
    const pg = await ctx.newPage();
    pg.on('pageerror', (e) => { throw e; });
    await pg.addInitScript({ path: join(ROOT, 'scripts/trailer/clock.js') });
    await pg.addInitScript({ path: join(HERE, 'hook.js') });
    await pg.goto(base + PAGE, { waitUntil: 'load' });
    await pg.addScriptTag({ content: readFileSync(join(HERE, 'overlay.js'), 'utf8') });
    await pg.evaluate(async () => { await Promise.all(['600 27px Literata', '700 38px Literata', "600 16px 'IBM Plex Mono'"].map((f) => document.fonts.load(f))); await document.fonts.ready; });
    return { ctx, pg };
  };
  return { base, browser, open, close: async () => { await browser.close(); srv.close(); } };
}

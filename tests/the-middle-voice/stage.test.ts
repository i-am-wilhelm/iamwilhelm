import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { extname, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

/* The Middle Voice on a phone, as a reader meets it: the built page loads
   with nothing in the console, the pager's down button is pressed until the
   ledger comes to rest under the stage, and the stage's caption passes
   through all seven movements, in order, on the way.

   The walk is made under reduced motion, where the pager moves in one step,
   so it takes seconds rather than minutes. Reduced motion also turns off
   the bumpers' scroll snap, and an earlier build of this page lost its
   buttons on phones to snap and smooth scrolling, so a second, animated
   pass presses the button across the first bumper with the snap on.

   It drives Chromium through Playwright, which the repository does not
   install (the share-image and reel scripts use the same one), and reads
   the built page from dist/. Where either is missing, as in the preview
   workflow, which tests before it builds, the test says so and skips. To
   run it: build, then `npm test` with Playwright resolvable (installed, or
   on NODE_PATH) and its Chromium downloaded. */

const root = fileURLToPath(new URL('../../', import.meta.url));
const dist = join(root, 'dist');
const built = join(dist, 'gallery/the-middle-voice/index.html');
const MOVEMENTS = ['I · Moved', 'II · Grammar', 'III · The stage', 'IV · The valve', 'V · Either/or', 'VI · Second fall', 'VII · Third seat'];

let playwright: any = null;
try {
  playwright = createRequire(import.meta.url)('playwright');
} catch {}
const skip = !playwright ? 'Playwright is not installed here' : !existsSync(built) ? 'no build in dist/ (run `astro build` first)' : false;

const types: Record<string, string> = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.json': 'application/json', '.webp': 'image/webp' };

/** The built site on a local port, a phone, and what the page says in its console. */
async function phone(reducedMotion: 'reduce' | 'no-preference') {
  const server = createServer((req, res) => {
    let file = join(dist, decodeURIComponent(new URL(req.url ?? '/', 'http://x').pathname));
    if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
    if (!existsSync(file)) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'content-type': types[extname(file)] ?? 'application/octet-stream' });
    res.end(readFileSync(file));
  });
  await new Promise<void>((r) => server.listen(0, '127.0.0.1', () => r()));
  const { port } = server.address() as { port: number };
  const browser = await playwright.chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, reducedMotion, userAgent: playwright.devices['iPhone 13'].userAgent });
  const tab = await ctx.newPage();
  const problems: string[] = [];
  tab.on('console', (m: any) => { if (m.type() === 'error') problems.push(`console: ${m.text()}`); });
  tab.on('pageerror', (e: Error) => problems.push(`page error: ${e.message}`));
  tab.on('response', (r: any) => { if (r.status() >= 400) problems.push(`HTTP ${r.status()}: ${r.url()}`); });
  await tab.goto(`http://127.0.0.1:${port}/gallery/the-middle-voice/`, { waitUntil: 'networkidle' });
  const down = tab.locator('[data-iw-key="down"]');
  await down.waitFor({ state: 'visible' });
  const caption = (): Promise<string> => tab.evaluate(() => document.getElementById('capn')?.textContent ?? '');
  /* Where the page comes to rest after a press. */
  const settled = async (): Promise<number> => {
    let last = await tab.evaluate(() => scrollY), since = Date.now();
    for (const t0 = Date.now(); Date.now() - t0 < 8000; ) {
      await tab.waitForTimeout(60);
      const y = await tab.evaluate(() => scrollY);
      if (Math.abs(y - last) > 0.5) { last = y; since = Date.now(); } else if (Date.now() - since >= 300) break;
    }
    return last;
  };
  const close = async () => { await browser.close(); server.close(); };
  return { tab, down, caption, settled, problems, close };
}

test('The Middle Voice: the pager walks a phone from the top to the ledger through all seven movements, with a clean console', { skip, timeout: 120_000 }, async () => {
  const p = await phone('reduce');
  try {
    /* At rest under the stage, or the page at its end. */
    const atLedger = () => p.tab.evaluate(() => {
      const top = document.querySelector('.ledger')!.getBoundingClientRect().top;
      const foot = document.getElementById('stage')!.getBoundingClientRect().bottom;
      return top <= foot + 60 || scrollY >= document.documentElement.scrollHeight - innerHeight - 1;
    });
    const seen = [await p.caption()];
    let presses = 0;
    while (!(await atLedger())) {
      assert.ok(++presses <= 90, `the ledger is not reached in 90 presses (stopped at ${seen.at(-1)})`);
      const before = await p.tab.evaluate(() => scrollY);
      await p.down.tap();
      const after = await p.settled();
      assert.ok(after > before, `press ${presses} did not move the page (at ${before}, ${seen.at(-1)})`);
      const now = await p.caption();
      if (now !== seen.at(-1)) seen.push(now);
    }
    assert.deepEqual(seen, MOVEMENTS, `the stage's captions, in the order they came: ${seen.join(' > ')}`);
    assert.deepEqual(p.problems, [], p.problems.join('\n'));
  } finally {
    await p.close();
  }
});

test('The Middle Voice: with motion and the bumpers\' snap on, the down button carries a phone across the first bumper into V', { skip, timeout: 120_000 }, async () => {
  const p = await phone('no-preference');
  try {
    /* The last card of IV, a little above the bumper before V. */
    await p.tab.evaluate(() => {
      const b = document.querySelector('[data-bumper-name="the-either-or"]')!;
      scrollTo(0, b.getBoundingClientRect().top + scrollY - innerHeight * 0.9);
    });
    await p.settled();
    assert.equal(await p.caption(), 'IV · The valve');
    let presses = 0;
    while ((await p.caption()) !== 'V · Either/or') {
      assert.ok(++presses <= 4, 'four presses did not bring V onto the stage');
      const before = await p.tab.evaluate(() => scrollY);
      await p.down.tap();
      const after = await p.settled();
      assert.ok(after - before > 40, `press ${presses} did not move the page (${before} to ${after})`);
    }
    assert.deepEqual(p.problems, [], p.problems.join('\n'));
  } finally {
    await p.close();
  }
});

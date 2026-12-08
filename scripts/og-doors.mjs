/**
 * Renders the doors page's share image (public/og/doors.jpg) from the page
 * itself: dist/ is served, /doors/ is opened at 1200x630 under the
 * Mysteries (night: the medallion lit, the smoke in colour) with motion
 * held, <html> gets the class `og` (the page's CSS then shows the post
 * alone, the medallion beside the words), and the frame is shot as JPEG.
 * doors.astro picks the file up with a content-hash ?v= (src/config/og.ts).
 *
 * Run after a build, and again whenever the post's words change:
 *   npm run og:doors
 *
 * Needs a local Chromium (Playwright's, or set CHROMIUM_PATH).
 */
import { createServer } from 'node:http';
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { dirname, extname, join, resolve } from 'node:path';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dist = resolve(root, 'dist');
if (!existsSync(resolve(dist, 'doors/index.html'))) throw new Error('dist/doors/ is missing. Run `astro build` first.');
const out = resolve(root, 'public/og');
mkdirSync(out, { recursive: true });

const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.png': 'image/png', '.svg': 'image/svg+xml', '.json': 'application/json', '.webp': 'image/webp', '.jpg': 'image/jpeg' };
const server = createServer((req, res) => {
  const p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  let file = join(dist, p);
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
  if (!existsSync(file)) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'content-type': types[extname(file)] || 'application/octet-stream' });
  res.end(readFileSync(file));
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${server.address().port}`;

const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, reducedMotion: 'reduce' });
await page.addInitScript(() => localStorage.setItem('iw:mode', 'mysteries'));
await page.goto(base + '/doors/', { waitUntil: 'networkidle' });
await page.evaluate(() => document.fonts.ready);
await page.evaluate(() => { document.documentElement.classList.add('og'); dispatchEvent(new Event('resize')); });
await page.waitForTimeout(1500);
writeFileSync(resolve(out, 'doors.jpg'), await page.screenshot({ type: 'jpeg', quality: 88 }));
console.log('wrote public/og/doors.jpg');
await browser.close();
server.close();

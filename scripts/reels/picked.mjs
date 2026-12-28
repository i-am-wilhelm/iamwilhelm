/**
 * Picked's previews (public/reel/picked/: 1.jpg to 5.jpg, poster.jpg and
 * loop.mp4), shot from the built page on a stepped clock: npm run reel
 * records in real time, and 20,800 sprung doors in a software renderer do
 * not run in real time. The cards are hidden and the pictures centred.
 *
 *   astro build && node scripts/reels/picked.mjs
 */
import { createServer } from 'node:http';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync, copyFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { dirname, extname, join, resolve } from 'node:path';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const sharp = require('sharp');
const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const dist = resolve(root, 'dist');
const out = resolve(root, 'public/reel/picked');
mkdirSync(out, { recursive: true });

/** Five stills in page order: the card, and how far through it (0 to 1). */
const STILLS = [['T', 0.4], ['W.8', 0.5], ['5.12', 0.66], ['6.3', 0.68], ['8.6', 0.6]];
const POSTER = 3;
/** The loop's stretches: [card, from, to]. */
const LOOP = [['5.12', 0.02, 0.66], ['6.3', 0.0, 0.68], ['8.6', 0.0, 0.6]];
const FPS = 30, SECS = 2, FADE = 0.45;

const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.png': 'image/png', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg' };
const server = createServer((req, res) => {
  let f = join(dist, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (existsSync(f) && statSync(f).isDirectory()) f = join(f, 'index.html');
  if (!existsSync(f)) return res.writeHead(404).end();
  res.writeHead(200, { 'content-type': types[extname(f)] || 'application/octet-stream' });
  res.end(readFileSync(f));
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'], ...(process.env.CHROMIUM_PATH && { executablePath: process.env.CHROMIUM_PATH }) });
const page = await browser.newPage({ viewport: { width: 1280, height: 672 } });
await page.addInitScript(() => {
  window.__pickedMid = true; /* set the pictures in the middle of the wall, with doors to both edges */
  const g = WebGL2RenderingContext.prototype, draw = g.drawArraysInstanced;
  g.drawArraysInstanced = function (...a) { if (!window.__skip) draw.apply(this, a); };
  const get = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (t, o) { return get.call(this, t, t === 'webgl2' ? { ...o, preserveDrawingBuffer: true } : o); };
});
await page.goto(`http://127.0.0.1:${server.address().port}/gallery/picked/`, { waitUntil: 'networkidle' });
await page.addStyleTag({ content: '.card,.pk-bar,.poem-exit,[data-iw-pager]{display:none!important}html{scrollbar-width:none}' });
await page.waitForTimeout(1500);
/** Go to a place on a card, run the doors `n` frames, draw the last, and hand back the picture. */
const at = async (id, u, n) => Buffer.from((await page.evaluate(([id, u, n]) => {
  const p = window.__picked, s = document.querySelector(`.stop[data-id="${id}"]`);
  p.hold = true; p.center = 0.05;
  scrollTo({ top: s.offsetTop - innerHeight * 0.62 + u * s.offsetHeight, behavior: 'instant' });
  window.__skip = true; if (n > 1) p.step(n - 1); window.__skip = false; p.step(1);
  return document.getElementById('pk-wall').toDataURL('image/jpeg', 0.95);
}, [id, u, n])).split(',')[1], 'base64');

for (const [i, [id, u]] of STILLS.entries()) {
  await sharp(await at(id, u, 240)).resize(800, 420).jpeg({ quality: 80, mozjpeg: true }).toFile(join(out, `${i + 1}.jpg`));
}
copyFileSync(join(out, `${POSTER}.jpg`), join(out, 'poster.jpg'));

const tmp = mkdtempSync(join(tmpdir(), 'picked-'));
const ff = process.env.FFMPEG_PATH || 'ffmpeg', inputs = [];
for (const [k, [id, a, b]] of LOOP.entries()) {
  await at(id, a, 200);
  for (let f = 0; f < FPS * SECS; f++) writeFileSync(join(tmp, `${k}-${String(f).padStart(3, '0')}.jpg`), await at(id, a + (b - a) * Math.min(1, (f / FPS / SECS) * 1.25), 2));
  inputs.push('-framerate', String(FPS), '-i', join(tmp, `${k}-%03d.jpg`));
}
const s = SECS - FADE;
const r = spawnSync(ff, ['-y', '-loglevel', 'error', ...inputs, '-filter_complex',
  `[0][1]xfade=duration=${FADE}:offset=${s}[a];[a][2]xfade=duration=${FADE}:offset=${2 * s},scale=640:336,fade=in:0:8,fade=out:st=${2 * s + SECS - 0.27}:d=0.27,format=yuv420p`,
  '-c:v', 'libx264', '-crf', '27', '-preset', 'slow', '-movflags', '+faststart', '-an', join(out, 'loop.mp4')], { stdio: 'inherit' });
rmSync(tmp, { recursive: true, force: true });
await browser.close();
server.close();
if (r.status) throw new Error('ffmpeg failed');
console.log('wrote public/reel/picked/');

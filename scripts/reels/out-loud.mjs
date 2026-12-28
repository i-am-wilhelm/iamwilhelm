/**
 * Out Loud's previews (public/reel/out-loud/: 1.jpg to 5.jpg, poster.jpg and
 * loop.mp4), shot from the built page on a stepped clock, as Picked's are:
 * 20,800 sprung doors in a software renderer do not run in real time. The
 * words are hidden and the pictures centred.
 *
 *   astro build && node scripts/reels/out-loud.mjs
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
const out = resolve(root, 'public/reel/out-loud');
mkdirSync(out, { recursive: true });

/** Five stills in page order: the picture, and how many sixtieths of a second into its slide. */
const STILLS = [['options', 260], ['close', 150], ['thisis', 330], ['kneel', 330], ['outloud', 330]];
const POSTER = 5;
/** The loop's stretches: [picture, frame it starts on]. */
const LOOP = [['close', 190], ['kneel', 60], ['outloud', 230]];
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
  const g = WebGL2RenderingContext.prototype, draw = g.drawArraysInstanced;
  g.drawArraysInstanced = function (...a) { if (!window.__skip) draw.apply(this, a); };
  const get = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (t, o) { return get.call(this, t, t === 'webgl2' ? { ...o, preserveDrawingBuffer: true } : o); };
});
await page.goto(`http://127.0.0.1:${server.address().port}/gallery/out-loud/`, { waitUntil: 'networkidle' });
await page.addStyleTag({ content: '.ol-p,.ol-nav,.poem-exit{visibility:hidden!important}html{scrollbar-width:none}' });
await page.waitForTimeout(1500);
await page.evaluate(() => { window.__outloud.hold(); window.__outloud.WALL.center = true; });
/** Cut to a picture (or stay on it), run the doors `n` frames, draw the last, and hand it back. */
const at = async (v, n) => Buffer.from((await page.evaluate(([v, n]) => {
  const p = window.__outloud;
  if (v) p.go(v);
  window.__skip = true; if (n > 1) p.step(n - 1); window.__skip = false; p.step(1);
  return document.getElementById('ol-wall').toDataURL('image/jpeg', 0.95);
}, [v, n])).split(',')[1], 'base64');

for (const [i, [v, n]] of STILLS.entries()) {
  await sharp(await at(v, n)).resize(800, 420).jpeg({ quality: 80, mozjpeg: true }).toFile(join(out, `${i + 1}.jpg`));
}
copyFileSync(join(out, `${POSTER}.jpg`), join(out, 'poster.jpg'));

const tmp = mkdtempSync(join(tmpdir(), 'out-loud-'));
const ff = process.env.FFMPEG_PATH || 'ffmpeg', inputs = [];
for (const [k, [v, n]] of LOOP.entries()) {
  await at(v, n);
  for (let f = 0; f < FPS * SECS; f++) writeFileSync(join(tmp, `${k}-${String(f).padStart(3, '0')}.jpg`), await at(null, 2));
  inputs.push('-framerate', String(FPS), '-i', join(tmp, `${k}-%03d.jpg`));
}
const s = SECS - FADE;
const r = spawnSync(ff, ['-y', '-loglevel', 'error', ...inputs, '-filter_complex',
  `[0][1]xfade=duration=${FADE}:offset=${s}[a];[a][2]xfade=duration=${FADE}:offset=${2 * s},scale=640:336,fade=in:0:8,fade=out:st=${2 * s + SECS - 0.27}:d=0.27,format=yuv420p`,
  '-c:v', 'libx264', '-crf', '33', '-preset', 'slow', '-movflags', '+faststart', '-an', join(out, 'loop.mp4')], { stdio: 'inherit' });
rmSync(tmp, { recursive: true, force: true });
await browser.close();
server.close();
if (r.status) throw new Error('ffmpeg failed');
console.log('wrote public/reel/out-loud/');

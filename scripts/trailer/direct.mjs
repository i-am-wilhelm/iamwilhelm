// The edit: composites the plates, the captions and the light on the trailer clock (director.html), and encodes
// the frames with the score.
//   node scripts/trailer/direct.mjs                 -> out/horoskopos-v2-trailer.mp4
//   node scripts/trailer/direct.mjs --stills 1,5,12 -> out/stills/still-<t>.jpg only, to check a moment
import { createRequire } from 'node:module'; const { chromium } = createRequire(import.meta.url)('playwright');
import { spawn } from 'node:child_process';
import { join } from 'node:path';
import { OUT } from './paths.mjs';
import { serve } from './serve.mjs';
import { FPS, T, DUR, events } from './edl.mjs';
const KNOCKS = events().filter((e) => e.type === 'knock' && (e.level === 'strong' || e.level === 'big2'));
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const io = (x) => 0.5 - 0.5 * Math.cos(Math.PI * clamp(x)); // ease in-out
const out3 = (x) => 1 - Math.pow(1 - clamp(x), 3);
const C = { x: 270, y: 480 };
const cam = (s, fx = C.x, fy = C.y) => ({ s, x: (C.x - fx) * (s - 1), y: (C.y - fy) * (s - 1) });
const id = (t) => Math.round(t * FPS);

// ---- the cut ----
const CL = [ // the finale, a picture on every beat: [t0, t1, plate, source time at t0 (none: the same time)]
  [32, 32.5, 'open', 3.5], [32.5, 33, 'open', 5.0], [33, 33.5, 'open', 6.6], [33.5, 34, 'open', 8.0],
  [34, 34.5, 'c_bi'], [34.5, 35, 'c_web'], [35, 35.5, 'c_grid'], [35.5, 36, 'c_dav'],
  [36, 36.5, 'c_wday'], [36.5, 37, 'c_trans'], [37, T.cut, 'c_wn'],
];
function shot(t) {
  if (t < T.fates) {
    let s = 1;
    if (t < T.click) s = 1 + 0.08 * io(t / T.click); else if (t < T.click + 1.2) s = 1.08 - 0.08 * io((t - T.click) / 1.2); else if (t >= T.title) s = 1 + 0.04 * io((t - T.title) / 4);
    return { plate: 'open', f: id(t), cam: cam(s) };
  }
  if (t < T.gods) return { plate: 'fates', f: id(t), cam: cam(1 + 0.04 * io((t - T.fates) / 4), 300, 470) };
  if (t < T.rooms) return { plate: 'gods', f: id(t), cam: cam(1 + 0.03 * io((t - T.gods) / 4), 270, 560), ui: true };
  if (t < T.seasons) return { plate: 'rooms', f: id(t), cam: cam(1 + 0.04 * io((t - T.rooms) / 4)) };
  if (t < T.key) return { plate: 'seasons', f: id(t), cam: cam(1 + 0.05 * io((t - T.seasons) / 4)) };
  if (t < T.voices) return { plate: 'key', f: id(t), cam: cam(1 + 0.12 * io((t - T.key) / 2), 40, 380), ui: true };
  if (t < T.climax) return { plate: 'voices', f: id(t), cam: cam(1 + 0.05 * io((t - T.voices) / 2)) };
  if (t < T.cut) {
    const c = CL.find(([a, b]) => t >= a - 1e-6 && t < b - 1e-6);
    const src = c[3] != null ? c[3] + (t - c[0]) : t;
    return { plate: c[2], f: id(src), cam: cam(1.06 - 0.06 * out3((t - c[0]) / 0.18)) };
  }
  if (t < T.end) return null;
  return { plate: 'end', f: id(t), cam: cam(1 + 0.08 * io((t - T.end) / (T.out - T.end))), filter: 'brightness(.62) saturate(.92)' };
}

// ---- the words: every caption holds for three and a half seconds or more; the three finale words for two ----
const TT = [
  ['t1', 'ln', 140, 'This is tonight’s sky.', 0.3, 3.8, 'rise'],
  ['t2', 'ln', 140, 'Give it the hour you were born,<br>and the sky turns back to it.', 4.0, 7.75, 'rise'],
  ['t4', 'ttl', 126, 'HOROSKOPOS', T.title, 11.8, 'hit'],
  ['t5', 'lnI', 188, '<span lang="grc">ὡροσκόπος</span> · the hour-marker', T.title + 0.35, 11.8, 'rise'],
  ['t6', 'eb', 118, 'New in v.2 · The Fates', T.fates, 15.8, 'rise'],
  ['t7', 'ln', 140, 'Klotho spins. Lachesis measures.<br>Atropos cuts.', T.fates + 0.1, 15.8, 'rise'],
  ['t8', 'eb', 118, 'Readings', T.gods, 19.8, 'rise'],
  ['t9', 'ln', 140, 'Every god speaks for itself.', T.gods + 0.1, 19.8, 'rise'],
  ['t10', 'eb', 118, 'Rooms · night and day', T.rooms, 23.8, 'rise'],
  ['t14', 'ln', 140, 'Two rooms. One sky.', T.rooms + 0.1, 23.8, 'rise'],
  ['t17', 'eb', 118, 'Seasons', T.seasons, 27.8, 'rise'],
  ['t18', 'ln', 140, 'Read the year you’re in.', T.seasons + 0.1, 27.8, 'rise'],
  ['t19', 'eb', 184, '<span style="color:#f6eddc">Profections · Releasing · Transits</span>', T.seasons + 0.35, 27.8, 'rise'],
  ['t20', 'eb', 118, 'Music · the house chart is in G major', T.key, 31.8, 'rise'],
  ['t21', 'ln', 140, 'Every chart has a key.<br>Each planet plays its note.', T.key + 0.1, 31.8, 'rise'],
  ['t24', 'big', 444, 'CAST.', 32, 34, 'cut'],
  ['t25', 'big', 444, 'READ.', 34, 36, 'cut'],
  ['t26', 'big', 444, 'LISTEN.', 36, T.cut, 'cut'],
  ['t27', 'ttl', 192, 'HOROSKOPOS', T.end, 44.2, 'hit'],
  ['t28', 'ver', 262, 'v.2', T.end + 0.5, 44.2, 'rise'],
  ['t29', 'lnI', 662, 'Cast your chart.', 39.0, 44.2, 'rise'],
  ['t30', 'url', 702, 'iamwilhelm.com/gallery/horoskopos', 39.5, 44.2, 'rise'],
];
function titleState(t) {
  return TT.map(([id, cls, y, html, a, b, anim]) => {
    if (t < a - 1e-6 || t >= b + 0.35) return { id, o: 0 };
    const k = t - a;
    if (anim === 'cut') return t < b ? { id, o: 1, s: 1.06 - 0.06 * out3(k / 0.2) } : { id, o: 0 };
    if (anim === 'hit') {
      if (t >= b) return { id, o: clamp(1 - (t - b) / 0.3) };
      return { id, o: clamp(k / 0.08), s: 1.14 - 0.14 * out3(k / 0.6), b: 7 * (1 - out3(k / 0.35)), ls: cls === 'ttl' ? 0.32 - 0.17 * out3(k / 0.9) : null };
    }
    const fin = out3(k / 0.3);
    if (t >= b) return { id, o: clamp(1 - (t - b) / 0.2), y: -6 * clamp((t - b) / 0.2) };
    return { id, o: fin, y: 12 * (1 - fin), b: 4 * (1 - fin) };
  });
}
const TOP = new Set(['t1', 't2', 't4', 't5', 't6', 't7', 't8', 't9', 't10', 't14', 't17', 't18', 't19', 't20', 't21']);
function state(t) {
  const sh = shot(t), titles = titleState(t);
  const S = { titles, a: null, b: null };
  if (sh) S.a = { src: `/__t/plates/${sh.plate}/${String(sh.f).padStart(4, '0')}.jpg`, s: sh.cam.s, x: sh.cam.x, y: sh.cam.y, o: 1, f: sh.filter };
  const topO = Math.max(0, ...titles.filter((x) => TOP.has(x.id)).map((x) => x.o));
  S.scrimT = sh && sh.ui ? 0 : 0.8 * topO; S.scrimU = sh && sh.ui ? 1 : 0;
  S.scrimE = t >= T.end ? 0.55 : 0;
  S.wordbg = Math.max(0, ...titles.filter((x) => ['t24', 't25', 't26'].includes(x.id)).map((x) => x.o));
  let black = 0; if (t < 0.25) black = 1 - t / 0.25; if (t >= T.cut && t < T.end) black = 1; if (t > 44.2) black = clamp((t - 44.2) / 0.7);
  S.black = black;
  let fl = 0, gl = 0;
  const dt1 = t - T.title; if (dt1 >= 0) { fl = Math.max(fl, 0.5 * Math.exp(-dt1 / 0.12)); gl = Math.max(gl, 0.6 * Math.exp(-dt1 / 0.9)); }
  const dt2 = t - T.end; if (dt2 >= 0) { fl = Math.max(fl, 0.55 * Math.exp(-dt2 / 0.15)); gl = Math.max(gl, 0.42 * Math.exp(-dt2 / 1.4)); }
  if (t >= T.climax && t < T.cut) for (const k of KNOCKS) { const d = t - k.t; if (d >= 0 && d < 0.4) fl = Math.max(fl, 0.16 * Math.exp(-d / 0.08)); }
  S.flash = fl; S.glow = gl;
  return S;
}

// ---- render ----
const argv = process.argv.slice(2);
const stills = argv[0] === '--stills' ? argv[1].split(',').map(Number) : null;
const port = 4900 + Math.floor(Math.random() * 90);
const srv = await serve(port);
const browser = await chromium.launch();
const pg = await (await browser.newContext({ viewport: { width: 540, height: 960 }, deviceScaleFactor: 2 })).newPage();
await pg.goto(`http://localhost:${port}/__t/director.html`, { waitUntil: 'load' });
const fonts = await pg.evaluate((tt) => window.setup(tt), TT.map(([id, cls, y, html]) => ({ id, cls, y, html })));
console.log('fonts', [...new Set(fonts)].join(' | '));
const clip = { x: 0, y: 0, width: 540, height: 960 };
if (stills) {
  for (const t of stills) { const n = id(t); await pg.evaluate(([S, n]) => window.frame(S, n), [state(n / FPS), n]); await pg.screenshot({ path: join(OUT, 'stills', `still-${t}.jpg`), type: 'jpeg', quality: 90, clip }); }
} else {
  const ff = spawn('ffmpeg', ['-y', '-hide_banner', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-i', join(OUT, 'score.wav'),
    '-af', 'volume=1.1dB,alimiter=limit=0.84:attack=3:release=60:level=disabled', '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p',
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '16', '-profile:v', 'high', '-level', '4.2', '-g', '60', '-bf', '2',
    '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
    '-c:a', 'aac', '-b:a', '256k', '-ar', '48000', '-movflags', '+faststart', '-shortest', join(OUT, 'horoskopos-v2-trailer.mp4')], { stdio: ['pipe', 'inherit', 'inherit'] });
  const total = Math.round(DUR * FPS), t0 = Date.now();
  for (let n = 0; n < total; n++) {
    await pg.evaluate(([S, n]) => window.frame(S, n), [state(n / FPS), n]);
    const buf = await pg.screenshot({ type: 'jpeg', quality: 95, clip });
    if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
    if (n % 150 === 0) console.log('frame', n, '/', total, ((Date.now() - t0) / 1000).toFixed(0) + 's');
  }
  ff.stdin.end(); await new Promise((r) => ff.on('close', r));
}
await browser.close(); srv.close();

// A reel's sound: each shot played through the page's engine (engine.mjs), laid end to end on the cuts, then through
// the page's own master gain and compressor in Chromium, and set to -14 LUFS with true peaks at or under -1 dBFS.
import { execFileSync, spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { OUT, ROOT } from './paths.mjs';
import { studio } from './open.mjs';
import { RATE, play } from './engine.mjs';

/** The end card's sound, asked of the same engine in the page's own terms: the root, and its octave as M4.02 has it. */
const HOME = [[-0.02, { type: 'lag', deg: 90 }], [-0.01, { type: 'voices', list: [{ id: 'one', f: 220, g: 0.062, mix: 1, dir: -1, n: 1, tc: 0.12, noise: 0 }, { id: 'second', f: 440, g: 0.062, mix: 1, dir: 1, n: 1, tc: 0.12, noise: 0 }] }]];

function wav(L, R) {
  const n = L.length, b = Buffer.alloc(44 + n * 8);
  b.write('RIFF', 0); b.writeUInt32LE(36 + n * 8, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(3, 20); b.writeUInt16LE(2, 22); b.writeUInt32LE(RATE, 24); b.writeUInt32LE(RATE * 8, 28); b.writeUInt16LE(8, 32); b.writeUInt16LE(32, 34); b.write('data', 36); b.writeUInt32LE(n * 8, 40);
  for (let i = 0; i < n; i++) { b.writeFloatLE(L[i], 44 + i * 8); b.writeFloatLE(R[i], 48 + i * 8); }
  return b;
}
/** Integrated loudness and true peak, as ffmpeg's EBU R128 meter reads them. */
export function meter(file) {
  const s = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', file, '-map', 'a', '-af', 'ebur128=peak=true', '-f', 'null', '-'], { encoding: 'utf8' }).stderr, sum = s.slice(s.lastIndexOf('Summary:'));
  return { I: Number(sum.match(/I:\s+(-?[\d.]+) LUFS/)[1]), TP: Number(sum.match(/Peak:\s+(-?[\d.]+) dBFS/)[1]) };
}

/** With `chord`, a shot that names a card to `hold` keeps the voices that card ended on, under everything after it. */
const held = (s) => {
  const full = s.log.filter(([t, m]) => m.type === 'voices' && t < 0).map(([, m]) => m.list.filter((v) => v.id.startsWith(s.hold))).reduce((a, b) => (b.length >= a.length ? b : a), []);
  return s.log.map(([t, m]) => (m.type === 'voices' && !m.list.some((v) => v.id.startsWith(s.hold)) ? [t, { ...m, list: [...m.list, ...full] }] : [t, m]));
};

export async function sound(reel, { chord = false } = {}) {
  const home = join(OUT, reel.slug), data = JSON.parse(readFileSync(join(home, 'sound.json'), 'utf8')), source = readFileSync(join(ROOT, 'dist', new URL(data.worklet, 'http://x').pathname), 'utf8');
  const total = reel.len * RATE, L = new Float32Array(total), R = new Float32Array(total);
  for (const s of data.shots) {
    const tail = 0.12, [l, r] = play(source, s.end ? HOME : chord && s.hold ? held(s) : s.log, s.end ? -0.1 : -s.pre - 0.1, s.len + tail), at = Math.round(s.at * RATE), n = Math.round(s.len * RATE), out = tail * RATE;
    /* In over 4 ms, which leaves a click on the cut whole; out over the 120 ms after it. */
    for (let i = 0; i < n + out && at + i < total; i++) { const k = Math.min(1, s.at ? i / (0.004 * RATE) : 1) * (i < n ? 1 : 1 - (i - n) / out); L[at + i] += l[i] * k; R[at + i] += r[i] * k; }
  }
  for (let i = 0; i < 0.6 * RATE; i++) { const k = i / (0.6 * RATE); L[total - 1 - i] *= k; R[total - 1 - i] *= k; }
  /* The page's chain: its gain and its compressor, as the page made them. */
  const st = await studio(), pg = await (await st.browser.newContext()).newPage(); await pg.goto(st.base + '/robots.txt');
  const b64 = await pg.evaluate(async ([src, rate, master, comp]) => {
    const bytes = Uint8Array.from(atob(src), (c) => c.charCodeAt(0)), f = new Float32Array(bytes.buffer), n = f.length / 2, ctx = new OfflineAudioContext(2, n, rate), buf = ctx.createBuffer(2, n, rate);
    for (const c of [0, 1]) { const d = buf.getChannelData(c); for (let i = 0; i < n; i++) d[i] = f[c * n + i]; }
    const from = new AudioBufferSourceNode(ctx, { buffer: buf }); from.connect(new GainNode(ctx, master)).connect(new DynamicsCompressorNode(ctx, comp)).connect(ctx.destination); from.start();
    const got = await ctx.startRendering(), o = new Float32Array(n * 2); o.set(got.getChannelData(0), 0); o.set(got.getChannelData(1), n);
    const u = new Uint8Array(o.buffer); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s);
  }, [Buffer.concat([Buffer.from(L.buffer), Buffer.from(R.buffer)]).toString('base64'), RATE, data.master, data.comp]);
  await st.close();
  const o = new Float32Array(new Uint8Array(Buffer.from(b64, 'base64')).buffer), raw = join(home, chord ? 'raw-chord.wav' : 'raw.wav'), mix = join(home, chord ? 'mix-chord.wav' : 'mix.wav');
  writeFileSync(raw, wav(o.subarray(0, total), o.subarray(total)));
  /* One gain for the whole reel, a limiter on what is left over the ceiling, until the meter reads -14. */
  let gain = -14 - meter(raw).I, m;
  for (let k = 0; k < 6; k++) {
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', raw, '-af', `volume=${gain.toFixed(2)}dB,aresample=192000,alimiter=limit=0.84:attack=2:release=80:level=disabled:latency=1,aresample=${RATE}`, '-c:a', 'pcm_f32le', mix]);
    m = meter(mix); if (Math.abs(m.I + 14) < 0.15) break; gain += -14 - m.I;
  }
  console.log(`${reel.slug}: gain ${gain.toFixed(1)} dB, ${m.I} LUFS, true peak ${m.TP} dBFS`);
}

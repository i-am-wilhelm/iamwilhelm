/**
 * Questions Wearing Teeth: the sky of the climb. Cumulus built of lit puffs
 * over a flat shaded base, each cloud painted once per palette; a sun with
 * a corona and the ring of ice crystals that thin air puts round it; and
 * the choughs, which beat their wings, fold into bats when the sky closes
 * and open into birds again at dawn.
 */
import { env } from './env';
import type { RGB } from './env';
import { Layer, TAU, bell, clamp, glow, hash, lerp, mix, rgb, ss } from './pen';

type C2 = CanvasRenderingContext2D;

/* ---------- the sun ---------- */
export function daySun(s: number, dusk: number) {
  const e = env(), c = e.ctx, { W, H, M } = e;
  const gone = 1 - ss(2.2, 2.6, s); if (gone <= 0) return;
  const x = lerp(0.76, 0.82, dusk) * W, y = lerp(0.16, 0.7, dusk) * H, r = M * 0.045;
  const col = mix([255, 244, 210], [255, 150, 70], dusk);
  c.globalCompositeOperation = 'lighter';
  glow(c, x, y, M * 0.55, col, 0.36 * gone); glow(c, x, y, M * 0.16, col, 0.55 * gone);
  /* the corona: long and short rays, one fill */
  const rot = e.reduce ? 0 : e.T * 0.012, n = 28, far = r * 7.5;
  c.beginPath();
  for (let i = 0; i < n; i++) {
    const a = rot + (i / n) * TAU, len = r * (i % 2 ? 2.6 + 1.6 * hash(i) : 4.6 + 2.8 * hash(i * 3)), w = 0.03 + 0.018 * hash(i * 7);
    c.moveTo(x + Math.cos(a - w) * r * 1.12, y + Math.sin(a - w) * r * 1.12); c.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len); c.lineTo(x + Math.cos(a + w) * r * 1.12, y + Math.sin(a + w) * r * 1.12); c.closePath();
  }
  const rg = c.createRadialGradient(x, y, r, x, y, far); rg.addColorStop(0, rgb(col, 0.42 * gone)); rg.addColorStop(1, rgb(col, 0));
  c.fillStyle = rg; c.fill();
  /* the 22 degree halo, red inside and pale outside, fading as the sun goes down */
  const ha = gone * (1 - dusk) * 0.075;
  if (ha > 0.01) {
    c.lineWidth = M * 0.004; c.strokeStyle = rgb([255, 214, 190], ha); c.beginPath(); c.arc(x, y, r * 5.6, 0, TAU); c.stroke();
    c.lineWidth = M * 0.014; c.strokeStyle = rgb([226, 240, 255], ha * 0.6); c.beginPath(); c.arc(x, y, r * 5.85, 0, TAU); c.stroke();
  }
  c.globalCompositeOperation = 'source-over';
  const dg = c.createRadialGradient(x, y, 0, x, y, r);
  dg.addColorStop(0, rgb(mix([255, 255, 248], [255, 214, 150], dusk), gone)); dg.addColorStop(0.72, rgb(mix([255, 252, 236], [255, 180, 110], dusk), gone)); dg.addColorStop(1, rgb(mix([255, 240, 200], [255, 140, 80], dusk), gone));
  c.fillStyle = dg; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
}

/* ---------- clouds ---------- */
const CL = Array.from({ length: 7 }, (_, i) => ({ x: hash(i * 3.1 + 1), y: lerp(0.06, 0.3, hash(i * 5.7 + 2)), w: lerp(0.16, 0.3, hash(i * 2.3 + 3)), sp: lerp(0.004, 0.011, hash(i * 9.1 + 4)), seed: i * 11 + 5 }));
const TINT: Record<string, { top: RGB; base: RGB; rim: RGB }> = {
  day: { top: [255, 255, 255], base: [142, 172, 214], rim: [255, 253, 240] },
  dusk: { top: [255, 196, 164], base: [112, 76, 124], rim: [255, 214, 150] },
  dawn: { top: [255, 204, 180], base: [164, 100, 138], rim: [255, 226, 160] },
  morn: { top: [255, 252, 246], base: [176, 196, 226], rim: [255, 255, 250] },
};
const sprites = new Map<string, Layer>();
function paintCloud(c: C2, w: number, h: number, seed: number, P: { top: RGB; base: RGB; rim: RGB }) {
  const by = h * 0.86, puffs: number[][] = [];
  /* a dome of big puffs, then small ones along the top for the cauliflower edge */
  for (let i = 0; i < 4; i++) { const t = (i + 0.5) / 4; puffs.push([w * (0.3 + 0.4 * t + (hash(seed + i) - 0.5) * 0.06), by - w * (0.15 + 0.13 * hash(seed + i * 3)), w * (0.11 + 0.06 * hash(seed + i * 7))]); }
  for (let i = 0; i < 9; i++) { const t = i / 8, dome = Math.pow(Math.sin(Math.PI * (0.06 + 0.88 * t)), 0.7), r = w * (0.062 + 0.045 * hash(seed + 20 + i)) * (0.5 + 0.7 * dome); puffs.push([w * (0.12 + 0.76 * t), by - r * 0.32 - dome * w * 0.05 * hash(seed + 40 + i), r]); }
  for (let i = 0; i < 12; i++) { const k = Math.floor(hash(seed + 60 + i) * 4), q = puffs[k], a = -Math.PI * (0.1 + 0.8 * hash(seed + 80 + i)); puffs.push([q[0] + Math.cos(a) * q[2] * 0.9, q[1] + Math.sin(a) * q[2] * 0.9, q[2] * (0.3 + 0.25 * hash(seed + 90 + i))]); }
  c.save(); c.beginPath(); c.rect(0, 0, w, by); c.clip();
  c.beginPath(); for (const [x, y, r] of puffs) { c.moveTo(x + r, y); c.arc(x, y, r, 0, TAU); }
  c.fillStyle = rgb(P.top); c.fill();
  c.restore();
  c.globalCompositeOperation = 'source-atop';
  /* the base in shade */
  const g = c.createLinearGradient(0, by - w * 0.3, 0, by); g.addColorStop(0, rgb(P.base, 0)); g.addColorStop(0.55, rgb(P.base, 0.4)); g.addColorStop(1, rgb(P.base, 0.82));
  c.fillStyle = g; c.fillRect(0, 0, w, h);
  /* each puff lit again on the side the sun is on, back to front */
  for (const [x, y, r] of puffs) {
    const pg = c.createRadialGradient(x + r * 0.3, y - r * 0.42, 0, x + r * 0.1, y - r * 0.1, r * 1.05);
    pg.addColorStop(0, rgb(P.top, 0.98)); pg.addColorStop(0.55, rgb(P.top, 0.7)); pg.addColorStop(1, rgb(P.top, 0));
    c.fillStyle = pg; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
    c.strokeStyle = rgb(P.rim, 0.5); c.lineWidth = Math.max(1, w * 0.004); c.beginPath(); c.arc(x, y, r - c.lineWidth * 0.5, -Math.PI * 0.78, -Math.PI * 0.02); c.stroke();
  }
  /* the flat underside, a darker line where the cloud stops */
  const ug = c.createLinearGradient(0, by - w * 0.035, 0, by); ug.addColorStop(0, rgb(mix(P.base, [40, 50, 90], 0.3), 0)); ug.addColorStop(1, rgb(mix(P.base, [40, 50, 90], 0.3), 0.3));
  c.fillStyle = ug; c.fillRect(0, by - w * 0.035, w, w * 0.04);
  c.globalCompositeOperation = 'source-over';
}
function sprite(i: number, pal: string, w: number) {
  const key = i + pal, wq = Math.round(w / 24) * 24;
  let L = sprites.get(key); if (!L) { L = new Layer(); sprites.set(key, L); }
  L.ensure(key + wq, [0, 0, wq, wq * 0.64], 1.25, (c) => paintCloud(c, wq, wq * 0.64, CL[i].seed, TINT[pal]));
  return L;
}
/** The dawn's clouds are painted one at a time while the reader is still under the ground. */
let ahead = 0;
export function tickClouds(s: number) {
  if (s < 3.2 || s > 10.1 || ahead >= CL.length * 2) return;
  const e = env(), i = ahead >> 1; sprite(i, ahead & 1 ? 'morn' : 'dawn', CL[i].w * 1.7 * Math.max(e.W, 700)); ahead++;
}
export function clouds(s: number, dusk: number, morning: number, dawnComp: boolean) {
  const e = env(), c = e.ctx, { W, H } = e, T = e.reduce ? 0 : e.T;
  const aDay = 1 - ss(2.1, 2.6, s), aDawn = dawnComp ? ss(10.1, 10.8, s) : 0, span = Math.max(W, 700);
  const put = (i: number, pal: string, x: number, y: number, w: number, a: number) => {
    if (a < 0.01) return;
    const L = sprite(i, pal, w); if (!L.cv) return;
    const g = c.globalAlpha; c.globalAlpha = g * a; c.drawImage(L.cv, x - w / 2, y - w * 0.5, w, w * 0.64); c.globalAlpha = g;
  };
  if (aDay > 0.01) CL.forEach((cl, i) => {
    const x = ((cl.x + T * cl.sp) % 1.4 - 0.2) * W, y = cl.y * H, w = cl.w * span;
    put(i, 'day', x, y, w, aDay * 0.96 * (1 - dusk)); put(i, 'dusk', x, y, w, aDay * 0.96 * Math.min(1, dusk * 1.6));
  });
  if (aDawn > 0.01) CL.forEach((cl, i) => {
    /* from the summit the clouds are below: a sea of them along the horizon */
    const x = ((cl.x * 1.1 + T * cl.sp * 0.5) % 1.4 - 0.2) * W, y = lerp(0.84, 0.95, (i % 3) / 2) * H, w = cl.w * 1.7 * span;
    const mt = ss(0.05, 0.5, morning); put(i, 'dawn', x, y, w, aDawn * 0.7 * (1 - mt)); put(i, 'morn', x, y, w, aDawn * 0.7 * mt);
  });
}

/* ---------- choughs and bats ---------- */
/** A chough from below: broad wings with fingered tips, a fanned tail, a yellow bill. `f` is the wingbeat, -1 down to 1 up. */
function chough(c: C2, sz: number, f: number, col: RGB, a: number, fold: number) {
  c.fillStyle = rgb(col, a);
  const reachX = 1 - 0.45 * fold;
  for (const sd of [-1, 1]) {
    const wx = sd * sz * 0.56 * reachX, wy = -sz * (0.34 * f + 0.06), tx = sd * sz * 1.2 * reachX, ty = -sz * 0.24 * f + sz * 0.1 * (1 - Math.abs(f));
    c.beginPath(); c.moveTo(sd * sz * 0.06, -sz * 0.1);
    c.quadraticCurveTo(sd * sz * 0.3, wy - sz * 0.14, wx, wy); c.quadraticCurveTo(lerp(wx, tx, 0.6), lerp(wy, ty, 0.3) - sz * 0.08, tx, ty);
    /* four primaries, spread like fingers */
    for (let k = 0; k < 4; k++) { const q = k / 4; c.lineTo(tx - sd * sz * (0.05 + q * 0.24), ty + sz * (0.2 - q * 0.02)); c.lineTo(tx - sd * sz * (0.12 + q * 0.24), ty + sz * 0.08); }
    c.quadraticCurveTo(sd * sz * 0.4, ty + sz * 0.26 + sz * 0.1 * f, sd * sz * 0.08, sz * 0.16); c.closePath(); c.fill();
  }
  c.beginPath(); c.ellipse(0, 0, sz * 0.1, sz * 0.24, 0, 0, TAU); c.fill();
  c.beginPath(); c.moveTo(0, sz * 0.12); c.lineTo(-sz * 0.17, sz * 0.5); c.lineTo(sz * 0.17, sz * 0.5); c.closePath(); c.fill();
  c.fillStyle = rgb([250, 206, 60], a); c.beginPath(); c.moveTo(-sz * 0.035, -sz * 0.24); c.lineTo(0, -sz * 0.38); c.lineTo(sz * 0.035, -sz * 0.24); c.closePath(); c.fill();
}
/** A bat: the membrane scalloped between the finger bones, ears up. */
function batShape(c: C2, w: number, f: number, col: RGB, a: number) {
  c.fillStyle = rgb(col, a);
  c.beginPath(); c.moveTo(0, 0);
  c.quadraticCurveTo(-w * 0.5, -w * 0.55 * f - w * 0.1, -w * 1.25, -w * 0.15 * f);
  c.quadraticCurveTo(-w * 0.95, w * 0.1, -w * 0.75, w * 0.28); c.quadraticCurveTo(-w * 0.5, w * 0.08, -w * 0.28, w * 0.3); c.quadraticCurveTo(-w * 0.12, w * 0.05, 0, w * 0.2);
  c.quadraticCurveTo(w * 0.12, w * 0.05, w * 0.28, w * 0.3); c.quadraticCurveTo(w * 0.5, w * 0.08, w * 0.75, w * 0.28); c.quadraticCurveTo(w * 0.95, w * 0.1, w * 1.25, -w * 0.15 * f);
  c.quadraticCurveTo(w * 0.5, -w * 0.55 * f - w * 0.1, 0, 0); c.fill();
  c.beginPath(); c.ellipse(0, w * 0.05, w * 0.15, w * 0.25, 0, 0, TAU); c.fill();
  c.beginPath(); c.moveTo(-w * 0.14, -w * 0.12); c.lineTo(-w * 0.2, -w * 0.42); c.lineTo(-w * 0.02, -w * 0.2); c.lineTo(w * 0.02, -w * 0.2); c.lineTo(w * 0.2, -w * 0.42); c.lineTo(w * 0.14, -w * 0.12); c.closePath(); c.fill();
}
export function flockDraw(s: number) {
  const e = env(), c = e.ctx, { W, H, M } = e;
  const bat = ss(2.6, 3.2, s) * (1 - ss(9.95, 10.5, s)), day = 1 - ss(2.0, 2.7, s), dawnB = ss(10.2, 10.9, s);
  /* through the fall and the lift the two shapes are one animal changing */
  const turn = Math.max(bell(s, 2.05, 2.6, 2.7, 3.2), bell(s, 9.9, 10.1, 10.3, 10.6));
  const vis = Math.max(day, bat, dawnB, turn); if (vis < 0.02) return;
  const sz = M * (e.wide ? 0.016 : 0.022);
  const L = e.lampPos(), lr = e.lampR(s);
  for (const b of e.flock) {
    const x = b.x * W, y = b.y * H, f = Math.sin(b.ph);
    c.save(); c.translate(x, y);
    if (bat < 0.98) {
      const col: RGB = dawnB > 0.5 ? [52, 26, 36] : mix([16, 26, 38], [30, 18, 34], ss(1.6, 2.1, s));
      c.rotate(Math.cos(b.a) * 0.35);
      chough(c, sz, f, col, 0.92 * vis * (1 - bat), bat);
    }
    if (bat > 0.02) {
      const d = Math.hypot(x - L.x, y - L.y), lit = clamp(1 - d / (lr * 1.2));
      batShape(c, sz * 1.25, f, mix([20, 15, 22], [96, 58, 44], lit * 0.8), 0.96 * bat);
    }
    c.restore();
  }
}

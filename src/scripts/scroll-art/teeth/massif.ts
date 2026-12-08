/**
 * Questions Wearing Teeth: the mountain. A massif painted once per palette
 * onto its own canvas: three far ranges going pale with distance, then the
 * peak itself with its aretes and their shaded flanks, rock bands, a snow
 * line that runs down the couloirs, scree fans, and a forest with a tree
 * line. A switchback trail with cairns climbs the lit face; the pyramid's
 * five levels stand on it as survey stakes.
 *
 * The day and dusk paintings are cross-faded, as are dawn and morning, so
 * the sun going down costs two images and no repainting.
 */
import { env } from './env';
import type { RGB } from './env';
import { Layer, TAU, clamp, hash, lerp, mix, noise, rgb, ss } from './pen';
import type { Pt } from './pen';

type Pal = { f3: RGB; f2: RGB; f1: RGB; rockT: RGB; rockL: RGB; forest: RGB; forestL: RGB; snow: RGB; snowSh: RGB; shade: RGB; lit: RGB; haze: RGB; scree: RGB; trail: RGB };
const PAL: Record<string, Pal> = {
  day: { f3: [190, 212, 238], f2: [160, 192, 226], f1: [98, 144, 188], rockT: [132, 134, 144], rockL: [104, 108, 106], forest: [24, 72, 54], forestL: [58, 118, 76], snow: [250, 252, 255], snowSh: [146, 176, 224], shade: [28, 34, 66], lit: [255, 238, 206], haze: [226, 238, 250], scree: [176, 170, 160], trail: [252, 244, 222] },
  dusk: { f3: [150, 104, 140], f2: [112, 80, 122], f1: [70, 46, 86], rockT: [78, 50, 74], rockL: [54, 36, 58], forest: [24, 18, 36], forestL: [52, 32, 54], snow: [255, 192, 172], snowSh: [142, 92, 138], shade: [18, 8, 34], lit: [255, 160, 110], haze: [255, 170, 140], scree: [112, 78, 94], trail: [255, 214, 170] },
  dawn: { f3: [196, 124, 150], f2: [152, 98, 142], f1: [104, 62, 100], rockT: [50, 30, 46], rockL: [30, 17, 28], forest: [22, 12, 22], forestL: [44, 24, 36], snow: [255, 206, 196], snowSh: [150, 92, 132], shade: [12, 5, 18], lit: [255, 190, 110], haze: [255, 190, 180], scree: [84, 52, 68], trail: [255, 214, 170] },
  morn: { f3: [192, 214, 240], f2: [158, 190, 224], f1: [94, 138, 182], rockT: [104, 112, 126], rockL: [80, 92, 100], forest: [28, 74, 56], forestL: [58, 112, 76], snow: [250, 252, 255], snowSh: [150, 178, 222], shade: [30, 36, 64], lit: [255, 244, 220], haze: [235, 240, 250], scree: [164, 160, 154], trail: [250, 244, 226] },
};

type Geo = { sumX: number; sumY: number; span: number; baseY: number; U: number };
/** Where the summit is and how tall the peak stands, for either framing. */
export function geo(comp: 'day' | 'dawn'): Geo {
  const e = env(), C = e.COMP[comp], U = e.W * e.ZOOM;
  const sumX = (0.5 - C.cam) * U + e.W / 2, sumY = e.rY(e.near, C.cam, C.n[0], C.n[1], sumX);
  const span = (e.near(0.5) - 0.2) * C.n[1] * e.H;
  return { sumX, sumY, span, baseY: sumY + span, U };
}

/* ---------- the trail ---------- */
let trailKey = '', trailPts: Pt[] = [], trailCum: number[] = [], corners: Pt[] = [];
function buildTrail() {
  const e = env(), key = e.W + 'x' + e.H;
  if (key === trailKey) return;
  trailKey = key; trailPts = []; trailCum = [0]; corners = [];
  const g = geo('day'), K = 8;
  for (let k = 0; k <= K; k++) {
    const f = 1 - Math.pow(1 - k / K, 1.3), side = k % 2 ? -1 : 1;
    const x = k === K ? g.sumX : g.sumX + (1 - f) * 0.05 * g.U + side * (1 - f) * 0.085 * g.U, y = lerp(g.baseY, g.sumY, f);
    corners.push([x, y]);
  }
  for (let k = 0; k < K; k++) {
    const a = corners[k], b = corners[k + 1];
    for (let i = k ? 1 : 0; i <= 10; i++) {
      const t = i / 10, sag = Math.sin(t * Math.PI) * (b[1] - a[1]) * -0.18;
      trailPts.push([lerp(a[0], b[0], t) + (noise(k * 9 + t * 4) - 0.5) * 5, lerp(a[1], b[1], t) + sag]);
    }
  }
  for (let i = 1; i < trailPts.length; i++) trailCum.push(trailCum[i - 1] + Math.hypot(trailPts[i][0] - trailPts[i - 1][0], trailPts[i][1] - trailPts[i - 1][1]));
}
/** The point a fraction of the way up the trail, which way the walker faces there, and how steep it is. */
export function trailAt(f: number) {
  buildTrail();
  const n = trailPts.length, d = clamp(f) * trailCum[n - 1];
  let i = 1; while (i < n - 1 && trailCum[i] < d) i++;
  const a = trailPts[i - 1], b = trailPts[i], t = clamp((d - trailCum[i - 1]) / (trailCum[i] - trailCum[i - 1] || 1));
  const dx = b[0] - a[0], dy = b[1] - a[1];
  return { x: lerp(a[0], b[0], t), y: lerp(a[1], b[1], t), dir: dx >= 0 ? 1 : -1, slope: Math.atan2(-dy, Math.abs(dx) || 1) };
}
/** The trail's point at a height, as a share of the way from foot to summit. */
function trailAtHeight(h: number): Pt {
  buildTrail(); const g = geo('day'), y = lerp(g.baseY, g.sumY, h);
  for (let i = 1; i < trailPts.length; i++) if (trailPts[i][1] <= y) { const a = trailPts[i - 1], b = trailPts[i], t = clamp((y - a[1]) / (b[1] - a[1] || 1)); return [lerp(a[0], b[0], t), y]; }
  return [g.sumX, g.sumY];
}

/* ---------- painting ---------- */
type C2 = CanvasRenderingContext2D;
function range(c: C2, yf: (x: number) => number, x0: number, x1: number, yB: number, col: RGB, cap: RGB, capA: number, shade: RGB, shadeA: number, lit: RGB, litA: number, H: number) {
  const step = 3, xs: number[] = [], ys: number[] = [];
  for (let x = x0; x <= x1 + step; x += step) { xs.push(x); ys.push(yf(x)); }
  const n = xs.length;
  c.beginPath(); c.moveTo(x0, yB); for (let i = 0; i < n; i++) c.lineTo(xs[i], ys[i]); c.lineTo(xs[n - 1], yB); c.closePath();
  c.fillStyle = rgb(col); c.fill();
  c.save(); c.clip();
  let top = 1e9, bot = -1e9; for (const y of ys) { top = Math.min(top, y); bot = Math.max(bot, y); }
  const win = 7;
  for (let i = win; i < n - win; i++) {
    let peak = true; for (let j = i - win; j <= i + win; j++) if (ys[j] < ys[i]) { peak = false; break; }
    if (!peak) continue;
    /* down each side to the first col */
    let jl = i; while (jl > 1 && ys[jl - 1] >= ys[jl] - 0.3 && i - jl < 80) jl--;
    let jr = i; while (jr < n - 2 && ys[jr + 1] >= ys[jr] - 0.3 && jr - i < 80) jr++;
    const px = xs[i], py = ys[i], dl = ys[jl] - py, dr = ys[jr] - py, L = Math.max(dl, dr) * 1.25;
    if (Math.min(dl, dr) < 5) continue;
    const rib: Pt[] = []; for (let k = 0; k <= 8; k++) { const q = k / 8; rib.push([px + (xs[jr] - px) * 0.1 * q - (px - xs[jl]) * 0.22 * q + (noise(i * 3.1 + q * 4) - 0.5) * L * 0.16 * q, py + L * q]); }
    /* snow on the high ones */
    if (capA > 0 && py < top + (bot - top) * 0.45) {
      const ch = Math.min(dl, dr, L * 0.5) * (0.45 + 0.3 * hash(i));
      let a0 = i; while (a0 > jl && ys[a0] < py + ch) a0--;
      let a1 = i; while (a1 < jr && ys[a1] < py + ch) a1++;
      c.beginPath(); c.moveTo(xs[a0], ys[a0]); for (let k = a0; k <= a1; k++) c.lineTo(xs[k], ys[k]);
      for (let q = 1; q < 6; q++) { const u = q / 6; c.lineTo(lerp(xs[a1], xs[a0], u), py + ch * (q % 2 ? 1.5 + 0.5 * hash(i + q) : 0.8)); }
      c.closePath(); c.fillStyle = rgb(cap, capA); c.fill();
    }
    /* the face turned from the sun */
    c.beginPath(); c.moveTo(px, py); for (let j = i - 1; j >= jl; j--) c.lineTo(xs[j], ys[j]);
    c.lineTo(xs[jl], ys[jl] + L * 0.4); for (let k = 8; k >= 0; k--) c.lineTo(rib[k][0], rib[k][1]);
    c.closePath(); const sg = c.createLinearGradient(0, py, 0, py + L * 1.05); sg.addColorStop(0, rgb(shade, shadeA)); sg.addColorStop(0.5, rgb(shade, shadeA * 0.8)); sg.addColorStop(1, rgb(shade, 0)); c.fillStyle = sg; c.fill();
    /* and a narrow one turned to it */
    c.beginPath(); c.moveTo(px, py); for (let k = 1; k <= 8; k++) c.lineTo(rib[k][0], rib[k][1]);
    for (let k = 8; k >= 1; k--) c.lineTo(rib[k][0] + (xs[jr] - px) * 0.3 * (k / 8), rib[k][1] - L * 0.05);
    c.closePath(); const lg = c.createLinearGradient(0, py, 0, py + L); lg.addColorStop(0, rgb(lit, litA * 1.6)); lg.addColorStop(1, rgb(lit, 0)); c.fillStyle = lg; c.fill();
  }
  c.restore();
}

function paint(c: C2, comp: 'day' | 'dawn', P: Pal, box: number[]) {
  const e = env(), { W, H } = e, C = e.COMP[comp], dawnC = comp === 'dawn';
  const x0 = box[0], x1 = box[0] + box[2], yB = box[1] + box[3];
  const F1 = dawnC ? e.farD1 : e.far1, F2 = dawnC ? e.farD2 : e.far2;
  const g = geo(comp), { sumX, sumY, span, baseY, U } = g;
  const X = (u: number) => (u - C.cam) * U + W / 2;

  /* three far ranges, each paler than the one in front of it */
  const jk = dawnC ? 0.45 : 1, jag = (u: number, f: number, a: number) => a * jk * (1 - Math.abs(2 * noise(u * f) - 1));
  const y3 = (x: number) => e.rY((u) => F2(u * 0.8 + 2.3) + 0.06 + jag(u, 31, 0.06) + jag(u, 67, 0.016), C.cam, C.f2[0], C.f2[1], x);
  const y2 = (x: number) => e.rY((u) => F2(u) + jag(u, 23, 0.055) + jag(u, 57, 0.016) - 0.02, C.cam, C.f2[0], C.f2[1], x), y1 = (x: number) => e.rY((u) => F1(u) + jag(u, 17, 0.06) + jag(u, 43, 0.02) - 0.03, C.cam, C.f1[0], C.f1[1], x);
  range(c, y3, x0, x1, yB, P.f3, mix(P.snow, P.f3, 0.35), 0.8, mix(P.f3, P.shade, 0.3), 0.3, P.lit, 0.12, H);
  range(c, y2, x0, x1, yB, P.f2, mix(P.snow, P.f2, 0.25), 0.85, mix(P.f2, P.shade, 0.4), 0.38, P.lit, 0.14, H);
  const hz = c.createLinearGradient(0, H * 0.5, 0, H); hz.addColorStop(0, rgb(P.haze, 0)); hz.addColorStop(1, rgb(P.haze, dawnC ? 0.2 : 0.34));
  c.fillStyle = hz; c.fillRect(x0, H * 0.5, x1 - x0, yB - H * 0.5);
  range(c, y1, x0, x1, yB, P.f1, mix(P.snow, P.f1, 0.2), dawnC ? 0.8 : 0.55, mix(P.f1, P.shade, 0.5), 0.42, P.lit, 0.16, H);
  const mg = c.createLinearGradient(0, dawnC ? H * 0.84 : H * 0.62, 0, H); mg.addColorStop(0, rgb(P.haze, 0)); mg.addColorStop(1, rgb(P.haze, dawnC ? 0.5 : 0.36));
  c.fillStyle = mg; c.fillRect(x0, H * 0.6, x1 - x0, yB - H * 0.6);

  /* the peak */
  const yN = (x: number) => e.rY(e.near, C.cam, C.n[0], C.n[1], x);
  const snowY = sumY + span * (dawnC ? 0.16 : 0.27), treeY = sumY + span * 0.76;
  const sil = new Path2D(); sil.moveTo(x0, yB); for (let x = x0; x <= x1 + 2; x += 2) sil.lineTo(x, yN(x)); sil.lineTo(x1 + 2, yB); sil.closePath();
  const rg = c.createLinearGradient(0, sumY, 0, treeY + span * 0.1); rg.addColorStop(0, rgb(P.rockT)); rg.addColorStop(1, rgb(P.rockL));
  c.fillStyle = rg; c.fill(sil);
  c.save(); c.clip(sil);
  /* the side away from the sun, as one broad shadow */
  const bs = c.createLinearGradient(sumX - 0.2 * U, 0, sumX + 0.02 * U, 0); bs.addColorStop(0, rgb(P.shade, 0.42)); bs.addColorStop(1, rgb(P.shade, 0));
  c.fillStyle = bs; c.fillRect(x0, sumY - 20, sumX + 0.02 * U - x0, yB - sumY + 20);
  const ls = c.createLinearGradient(sumX, 0, sumX + 0.2 * U, 0); ls.addColorStop(0, rgb(P.lit, 0)); ls.addColorStop(1, rgb(P.lit, 0.16));
  c.fillStyle = ls; c.fillRect(sumX, sumY - 20, x1 - sumX, yB - sumY + 20);

  /* rock bands: strata dipping the same way across the face */
  c.lineCap = 'round';
  for (let k = 0; k < 22; k++) {
    const yk = sumY + span * (0.1 + k * 0.034);
    for (let pass = 0; pass < 2; pass++) {
      c.beginPath(); let pen = false;
      for (let x = sumX - 0.24 * U; x <= sumX + 0.5 * U; x += 4) {
        const yy = yk - 0.13 * (x - sumX) + (noise(x * 0.012 + k * 7.3) - 0.5) * span * 0.035 + pass * 1.6;
        const on = noise(x * 0.016 + k * 3.7) > 0.4 && yy > yN(x) + 4;
        if (on) { if (pen) c.lineTo(x, yy); else c.moveTo(x, yy); pen = true; } else pen = false;
      }
      c.strokeStyle = pass ? rgb(P.lit, 0.13) : rgb(P.shade, 0.3); c.lineWidth = pass ? 0.9 : 1.3; c.stroke();
    }
  }

  /* aretes and their flanks */
  type Rib = { pts: Pt[]; w: number; major: boolean; seed: number };
  const ribs: Rib[] = [];
  const mk = (x: number, y: number, th: number, len: number, w: number, seed: number, major: boolean) => {
    const pts: Pt[] = [[x, y]], n = Math.max(6, Math.round(len / 7));
    for (let k = 1; k <= n; k++) {
      const t = k / n, ang = th + ((noise(seed * 13.7 + t * 5) - 0.5) * 1.1 + (noise(seed * 5.1 + t * 14) - 0.5) * 0.5) * 0.6;
      x += Math.sin(ang) * len / n; y += Math.cos(ang) * len / n;
      const ys = yN(x); if (y < ys + 2) y = ys + 2;
      pts.push([x, y]);
    }
    const r = { pts, w, major, seed }; ribs.push(r); return r;
  };
  const majors = [mk(sumX, sumY, -0.62, span * 0.98, span * 0.36, 1, true), mk(sumX, sumY, 0.6, span * 0.95, span * 0.3, 2, true), mk(sumX, sumY, -0.04, span * 0.86, span * 0.3, 3, true)];
  const starts: number[] = [];
  for (let i = 0; i < 30; i++) {
    const u = 0.14 + i * 0.03 + (hash(i * 7.7) - 0.5) * 0.014; if (Math.abs(u - 0.5) < 0.022) continue;
    const x = X(u), y = yN(x), hgt = baseY - y; if (hgt < span * 0.1) continue;
    const side = u < 0.5 ? -1 : 1; starts.push(x);
    mk(x, y, side * (0.22 + 0.34 * hash(i * 3.3)), hgt * (0.3 + 0.38 * hash(i * 9.1)), span * (0.07 + 0.1 * hash(i * 1.7)), 10 + i, false);
  }
  majors.forEach((m, mi) => [0.24, 0.42, 0.6, 0.78].forEach((t, k) => {
    const q = m.pts[Math.round(t * (m.pts.length - 1))], sgn = (k + mi) % 2 ? 1 : -1;
    mk(q[0], q[1], (mi === 0 ? -0.62 : mi === 1 ? 0.6 : -0.04) + sgn * (0.55 + 0.3 * hash(k + mi * 5)), span * (0.16 + 0.14 * hash(k * 3 + mi)), span * 0.1, 60 + mi * 9 + k, false);
  }));
  const flank = (r: Rib, dir: number, wk: number) => {
    const n = r.pts.length - 1; c.beginPath(); r.pts.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])));
    for (let k = n; k >= 0; k--) { const t = k / n, off = r.w * wk * Math.pow(t, 0.8) * (0.65 + 0.7 * noise(r.seed * 3.3 + t * 6)); c.lineTo(r.pts[k][0] + dir * off, r.pts[k][1] + off * 0.5); }
    c.closePath();
  };
  const shadeAll = (col: RGB, k: number) => {
    for (const r of ribs) {
      flank(r, -1, 1); c.fillStyle = rgb(col, (r.major ? 0.36 : 0.26) * k); c.fill();
      flank(r, -1, 0.42); c.fillStyle = rgb(col, (r.major ? 0.3 : 0.2) * k); c.fill();
      flank(r, 1, 0.5); c.fillStyle = rgb(P.lit, r.major ? 0.2 : 0.12); c.fill();
    }
  };
  shadeAll(P.shade, 1);

  /* scree: fans of broken rock under the gullies */
  starts.sort((a, b) => a - b);
  const gul: { x: number; len: number; w: number }[] = [];
  for (let i = 0; i < starts.length - 1; i++) { const gx = lerp(starts[i], starts[i + 1], 0.35 + 0.3 * hash(i * 4.1)); if (Math.abs(gx - sumX) < 0.2 * U) gul.push({ x: gx, len: span * (0.05 + 0.2 * hash(i * 2.9)), w: span * (0.014 + 0.022 * hash(i * 6.3)) }); }
  for (let i = -3; i <= 3; i++) gul.push({ x: sumX + i * 0.028 * U + (hash(i + 40) - 0.5) * 0.012 * U, len: span * (0.1 + 0.2 * hash(i * 1.9 + 7)), w: span * (0.012 + 0.02 * hash(i + 9)) });
  gul.forEach((q, i) => {
    const ay = treeY - span * (0.1 + 0.14 * hash(i * 5.5)), hw = (treeY - ay) * (0.4 + 0.3 * hash(i));
    const sg = c.createLinearGradient(0, ay, 0, treeY + span * 0.04); sg.addColorStop(0, rgb(P.scree, 0.1)); sg.addColorStop(1, rgb(P.scree, 0.62));
    c.beginPath(); c.moveTo(q.x, ay); c.quadraticCurveTo(q.x + hw * 0.5, lerp(ay, treeY, 0.6), q.x + hw, treeY + span * 0.04); c.lineTo(q.x - hw, treeY + span * 0.04); c.quadraticCurveTo(q.x - hw * 0.5, lerp(ay, treeY, 0.6), q.x, ay);
    c.fillStyle = sg; c.fill();
    c.fillStyle = rgb(P.shade, 0.3);
    for (let k = 0; k < 26; k++) { const t = Math.sqrt(hash(i * 31 + k)), yy = lerp(ay, treeY, t), xx = q.x + (hash(i * 17 + k * 3) - 0.5) * 2 * hw * t; c.fillRect(xx, yy, 1.4, 1.1); }
  });

  /* snow: down to the snow line, further down every couloir */
  const sB = (x: number) => { let y = snowY + (e.fbm(e.N6, x * 0.012) - 0.5) * H * 0.07; for (const q of gul) { const d = Math.abs(x - q.x); if (d < q.w) y += q.len * Math.pow(1 - d / q.w, 1.3); } return y; };
  const snow = new Path2D(); snow.moveTo(x0, box[1] - 10); snow.lineTo(x1, box[1] - 10); for (let x = x1; x >= x0; x -= 1.5) snow.lineTo(x, sB(x)); snow.closePath();
  const sg = c.createLinearGradient(0, sumY, 0, snowY + span * 0.2); sg.addColorStop(0, rgb(P.snow)); sg.addColorStop(1, rgb(mix(P.snow, P.snowSh, 0.3)));
  c.fillStyle = sg; c.fill(snow);
  c.save(); c.clip(snow);
  c.fillStyle = bs; c.globalAlpha = 0.55; c.fillRect(x0, sumY - 20, sumX + 0.02 * U - x0, yB - sumY + 20); c.globalAlpha = 1;
  shadeAll(mix(P.snowSh, P.snow, 0.25), 1.25);
  /* rock showing through along the aretes */
  for (const r of ribs) {
    const n = r.pts.length - 1;
    for (let k = 1; k < n; k++) {
      if (hash(r.seed * 7 + k) > (r.major ? 0.4 : 0.14)) continue;
      const q = r.pts[k], w = span * (0.008 + 0.022 * hash(r.seed + k * 3)), d = r.pts[k + 1];
      c.beginPath(); c.moveTo(q[0], q[1]); c.lineTo(d[0], d[1]); c.lineTo(d[0] - w * (0.35 + 0.4 * hash(k)), d[1] + w * (0.9 + hash(k + 2))); c.lineTo(q[0] - w * 0.5, q[1] + w * 0.5); c.closePath();
      c.fillStyle = rgb(mix(P.rockT, P.shade, 0.55), 0.9); c.fill();
    }
  }
  c.restore();
  /* the crest of each arete, a hair of light */
  for (const r of ribs) { c.beginPath(); r.pts.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); c.strokeStyle = rgb(P.lit, r.major ? 0.5 : 0.24); c.lineWidth = r.major ? 1.1 : 0.7; c.stroke(); }

  /* forest: a tree line, then rows of conifers getting nearer */
  const th = Math.max(3.4, span * 0.0115);
  const tB = (x: number) => treeY + (e.fbm(e.N6, x * 0.006 + 40) - 0.5) * span * 0.2;
  c.beginPath(); c.moveTo(x0, yB);
  for (let x = x0, i = 0; x <= x1 + 4; x += th * 0.42, i++) c.lineTo(x, tB(x) - (i % 2 ? th * (0.6 + 0.9 * hash(i * 1.3)) : 0));
  c.lineTo(x1 + 4, yB); c.closePath();
  const fg = c.createLinearGradient(0, treeY, 0, yB); fg.addColorStop(0, rgb(mix(P.forest, P.forestL, 0.75))); fg.addColorStop(1, rgb(mix(P.forest, P.forestL, 0.3)));
  c.fillStyle = fg; c.fill();
  const tree = (x: number, y: number, s: number, a: number, v = 0.5) => {
    c.beginPath(); c.moveTo(x, y - s * 1.7); c.lineTo(x - s * 0.46, y); c.lineTo(x + s * 0.46, y); c.closePath(); c.fillStyle = rgb(mix(mix(P.forest, P.shade, 0.5), P.forest, v), a); c.fill();
    c.beginPath(); c.moveTo(x, y - s * 1.7); c.lineTo(x + s * 0.46, y); c.lineTo(x + s * 0.1, y); c.closePath(); c.fillStyle = rgb(mix(P.forest, mix(P.forestL, P.lit, 0.15), v), a * 0.9); c.fill();
  };
  for (let i = 0; i < 150; i++) { const x = x0 + hash(i * 2.3) * (x1 - x0), up = Math.pow(hash(i * 5.9), 2) * span * 0.1; if (x > sumX - 0.26 * U) tree(x, tB(x) - up, th * (0.7 + 0.5 * hash(i)), 0.95); }
  for (let r = 0, y = 0; ; r++) {
    const s = th * (1 + r * 0.06); y += s * 0.9; if (treeY + y - span * 0.1 > yB || r > 90) break;
    for (let x = x0 + hash(r) * s; x <= x1; x += s * (0.7 + 0.5 * hash(x * 0.37 + r))) {
      const yy = tB(x) + y + (hash(x * 1.7 + r * 3) - 0.5) * s;
      /* clearings and hollows: the forest is not a lawn */
      const m = noise(x * 0.004 + 9) * 0.6 + noise(x * 0.013 + yy * 0.021) * 0.4, big = noise(x * 0.0023 + yy * 0.006 + 4);
      if (m > 0.74 && r > 1) continue;
      tree(x, yy, s * (0.8 + 0.4 * hash(x + r)), 0.92, clamp(big * 1.3 - 0.15 + (hash(x * 3.1 + r) - 0.5) * 0.3));
    }
  }
  const vg = c.createLinearGradient(0, baseY - H * 0.05, 0, yB); vg.addColorStop(0, rgb(P.haze, 0)); vg.addColorStop(1, rgb(P.haze, 0.3));
  c.fillStyle = vg; c.fillRect(x0, baseY - H * 0.05, x1 - x0, yB - baseY + H * 0.05);
  c.restore();
  /* the skyline, lit from the sun's side */
  c.beginPath(); for (let x = sumX - 2; x <= x1; x += 2) { const y = yN(x); if (x <= sumX) c.moveTo(x, y); else c.lineTo(x, y); }
  c.strokeStyle = rgb(P.lit, dawnC ? 0.8 : 0.5); c.lineWidth = dawnC ? 1.6 : 1; c.stroke();

  if (!dawnC) {
    /* the trail and its cairns */
    buildTrail();
    c.lineJoin = 'round';
    c.beginPath(); trailPts.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])));
    c.strokeStyle = rgb(P.shade, 0.4); c.lineWidth = Math.max(2.4, span * 0.007); c.stroke();
    c.setLineDash([5, 4]); c.strokeStyle = rgb(P.trail, 0.92); c.lineWidth = Math.max(1.2, span * 0.0034); c.stroke(); c.setLineDash([]);
    corners.forEach((q, i) => { if (i) cairn(c, q[0], q[1], Math.max(3.2, span * 0.012), P); });
  } else cairn(c, sumX, sumY + 1, Math.max(4, span * 0.016), P);
}
/** A cairn: stones stacked by people who came this way before. */
function cairn(c: C2, x: number, y: number, s: number, P: Pal) {
  const st = [[0, 0, 1.25, 0.5], [-0.15, -0.72, 0.95, 0.42], [0.12, -1.35, 0.7, 0.36], [-0.05, -1.86, 0.44, 0.28]];
  for (const [dx, dy, rx, ry] of st) {
    c.beginPath(); c.ellipse(x + dx * s, y + dy * s - s * 0.3, rx * s, ry * s, 0, 0, Math.PI * 2);
    c.fillStyle = rgb(mix(P.rockT, P.shade, 0.5)); c.fill();
    c.beginPath(); c.ellipse(x + dx * s + rx * s * 0.25, y + dy * s - s * 0.38, rx * s * 0.62, ry * s * 0.6, 0, 0, Math.PI * 2);
    c.fillStyle = rgb(mix(P.rockT, P.lit, 0.55)); c.fill();
  }
}

/* ---------- the layers ---------- */
/* One painting for each framing in each light: the day and its dusk, the dawn and its morning. */
const LAY: Record<string, Layer> = {};
function boxNow() { const e = env(), px = e.wide ? e.W * 0.1 : e.W * 0.3, py = e.H * 0.08; return [-px, -py, e.W + px * 2, e.H + py * 2]; }
function ensure(comp: 'day' | 'dawn', pal: string) {
  const e = env(), dpr = Math.min(e.DPR, e.wide ? 1.25 : 1.5), box = boxNow(), L = LAY[pal] || (LAY[pal] = new Layer());
  const key = comp + ':' + pal + ':' + e.W + 'x' + e.H; if (L.key === key) return L;
  L.ensure(key, box, dpr, (c) => paint(c, comp, PAL[pal], box)); L.trim(); return L;
}
/** The four paintings, one for each call: made in idle time after the page opens, so none of them is made while the reader scrolls. */
export function warmMassif(i: number) { if (i === 0) ensure('day', 'day'); else if (i === 1) ensure('day', 'dusk'); else if (i === 2) ensure('dawn', 'dawn'); else ensure('dawn', 'morn'); }
/** The height below which the mountain covers everything behind it. */
export function skyLine(dawnComp: boolean) { const e = env(), L = LAY[dawnComp ? 'dawn' : 'day']; return L && L.key && L.box[2] > e.W ? Math.min(e.H, L.solid) : e.H; }
export function tickMassif(_s: number) { /* painted ahead of time by warmMassif */ }

export function ridges(s: number, dusk: number, dawn: number, morning: number, dawnComp: boolean, X0: number, X1: number, Y1: number) {
  const e = env(), c = e.ctx, { W, H, M } = e, comp = dawnComp ? 'dawn' : 'day', C = e.COMP[comp];
  const a = dawnComp ? 'dawn' : 'day', b = dawnComp ? 'morn' : 'dusk', t = dawnComp ? morning : dusk;
  const LA = ensure(comp, a), LB = t > 0.004 ? ensure(comp, b) : null;
  const box = LA.box;
  if (X0 < box[0] - 1) {
    /* while the world turns, what lies past the painting is plain mass in the same colours */
    const P = PAL[a], Q = PAL[b], F1 = dawnComp ? e.farD1 : e.far1, F2 = dawnComp ? e.farD2 : e.far2;
    const fillTo = (fn: (u: number) => number, bb: number[], col: RGB) => { c.beginPath(); c.moveTo(X0, Y1); for (let x = X0; x <= X1 + 8; x += 8) c.lineTo(x, e.rY(fn, C.cam, bb[0], bb[1], x)); c.lineTo(X1 + 8, Y1); c.closePath(); c.fillStyle = rgb(col); c.fill(); };
    fillTo(F2, C.f2, mix(P.f2, Q.f2, t)); fillTo(F1, C.f1, mix(P.f1, Q.f1, t)); fillTo(e.near, C.n, mix(mix(P.forest, P.forestL, 0.2), mix(Q.forest, Q.forestL, 0.2), t));
  }
  /* while it turns the picture is moving too fast to need smoothing, and the one underneath is not drawn once it is covered */
  const sm = c.imageSmoothingEnabled; if (X0 < box[0] - 1) c.imageSmoothingEnabled = false;
  if (t < 0.996 || !LB) LA.draw(c, 1); if (LB) LB.draw(c, t >= 0.996 ? 1 : t);
  c.imageSmoothingEnabled = sm;
  if (dawnComp) return;
  cornice(c, s, dusk);

  /* the pyramid's five levels, staked out on the trail */
  const ca = bell5(s, 1.05, 1.3, 1.9, 2.1); if (ca < 0.01) return;
  const g = geo('day'), fs = Math.round(Math.max(8, Math.min(11, M * 0.013))), ph = Math.max(14, g.span * 0.05);
  const ink = mix([16, 32, 43], [255, 226, 200], dusk), paper = mix([255, 255, 255], [40, 20, 40], dusk);
  c.font = '600 ' + fs + 'px ' + e.MONO; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineCap = 'round';
  const stake = (x: number, y: number, name: string, al: number, i: number) => {
    c.strokeStyle = rgb(mix([40, 30, 26], [20, 10, 20], dusk), al); c.lineWidth = Math.max(1.6, ph * 0.09);
    c.beginPath(); c.moveTo(x, y + 2); c.lineTo(x + ph * 0.06, y - ph); c.stroke();
    c.fillStyle = rgb(mix([226, 58, 44], [255, 120, 70], dusk), al);
    c.beginPath(); c.moveTo(x + ph * 0.06, y - ph); c.lineTo(x + ph * 0.62, y - ph * 0.8); c.lineTo(x + ph * 0.05, y - ph * 0.58); c.closePath(); c.fill();
    const left = !e.wide && x > W * 0.5 && i < 99;
    const tw = c.measureText(name).width, tx = clamp(left ? x - 8 - tw : x + ph * 0.7 + 4, 6, W - tw - 6), ty = y - ph * 0.82;
    c.strokeStyle = rgb(paper, 0.85 * al); c.lineWidth = 3; c.strokeText(name, tx, ty);
    c.fillStyle = rgb(ink, 0.92 * al); c.fillText(name, tx, ty);
  };
  e.LEVN.forEach((name, i) => { const q = trailAtHeight(e.LEV[i]); stake(q[0], q[1], name, ca, i); });
  const ta = bell5(s, 1.4, 1.65, 1.9, 2.1);
  if (ta > 0.01) {
    /* past the point: the trail goes on into the air */
    c.setLineDash([2, 5]); c.strokeStyle = rgb(paper, 0.9 * ta); c.lineWidth = 1.3;
    c.beginPath(); c.moveTo(g.sumX, g.sumY - 4); c.bezierCurveTo(g.sumX + g.span * 0.07, g.sumY - g.span * 0.07, g.sumX - g.span * 0.06, g.sumY - g.span * 0.12, g.sumX + g.span * 0.02, g.sumY - g.span * 0.2); c.stroke(); c.setLineDash([]);
    const tx = g.sumX + g.span * 0.02, ty = g.sumY - g.span * 0.2 - 10, tw = c.measureText('SELF-TRANSCENDENCE').width, lx = Math.min(tx + 8, W - tw - 8);
    c.strokeStyle = rgb(paper, 0.85 * ta); c.lineWidth = 3; c.strokeText('SELF-TRANSCENDENCE', lx, ty);
    c.fillStyle = rgb(ink, 0.95 * ta); c.fillText('SELF-TRANSCENDENCE', lx, ty);
  }
}
function bell5(x: number, a: number, b: number, c: number, d: number) { const u = clamp((x - a) / (b - a)), v = clamp((x - c) / (d - c)); return u * u * (3 - 2 * u) * (1 - v * v * (3 - 2 * v)); }

/**
 * The cornice: a lip of wind-packed snow hanging over the lee side of the
 * summit. It holds until he stands on it. Then it cracks at the root and
 * goes, in blocks and powder, and he goes with it.
 */
function cornice(c: CanvasRenderingContext2D, s: number, dusk: number) {
  if (s > 3) return;
  const e = env(), g = geo('day'), u = g.span, x = g.sumX, y = g.sumY;
  const crack = ss(1.9, 1.98, s), go = e.reduce ? (s > 2 ? 1 : 0) : ss(1.98, 2.75, s);
  const snow = mix([252, 253, 255], [255, 200, 180], dusk), under = mix([150, 178, 222], [150, 96, 140], dusk);
  const lip: number[][] = [[0, 0], [0.03, -0.006], [0.062, 0.004], [0.082, 0.022], [0.07, 0.036], [0.05, 0.03], [0.034, 0.044], [0.012, 0.05]];
  if (go < 0.02) {
    c.beginPath(); lip.forEach((q, i) => (i ? c.lineTo(x + q[0] * u, y + q[1] * u) : c.moveTo(x + q[0] * u, y + q[1] * u))); c.closePath(); c.fillStyle = rgb(snow); c.fill();
    c.beginPath(); c.moveTo(x + 0.082 * u, y + 0.022 * u); c.lineTo(x + 0.07 * u, y + 0.036 * u); c.lineTo(x + 0.05 * u, y + 0.03 * u); c.lineTo(x + 0.034 * u, y + 0.044 * u); c.lineTo(x + 0.012 * u, y + 0.05 * u); c.lineTo(x + 0.03 * u, y + 0.024 * u); c.closePath(); c.fillStyle = rgb(under, 0.85); c.fill();
    if (crack > 0.01) { c.beginPath(); c.moveTo(x + 0.016 * u, y - 0.004 * u); c.lineTo(x + 0.024 * u, y + 0.012 * u * crack); c.lineTo(x + 0.014 * u, y + 0.03 * u * crack); c.lineTo(x + 0.02 * u, y + 0.048 * u * crack); c.strokeStyle = rgb([30, 24, 50], 0.9); c.lineWidth = Math.max(1, u * 0.004); c.stroke(); }
    return;
  }
  /* blocks, each with its own throw and spin, and the powder they raise */
  const t = go * 1.5;
  for (let i = 0; i < 16; i++) {
    const vx = (hash(i * 3.3) - 0.25) * 0.5, vy = -hash(i * 5.1) * 0.12, sz = u * (0.008 + 0.024 * hash(i * 7.7) * (i < 4 ? 1.6 : 1));
    const px = x + (0.01 + 0.06 * hash(i * 2.1)) * u + vx * t * u, py = y + 0.02 * u + (vy * t + 0.62 * t * t) * u, rot = hash(i) * 6 + t * (3 + 6 * hash(i * 9));
    c.save(); c.translate(px, py); c.rotate(rot);
    c.beginPath(); c.moveTo(-sz, -sz * 0.6); c.lineTo(sz * 0.8, -sz * 0.8); c.lineTo(sz, sz * 0.5); c.lineTo(-sz * 0.3, sz * 0.8); c.closePath(); c.fillStyle = rgb(snow, 1 - go * 0.5); c.fill();
    c.beginPath(); c.moveTo(-sz, -sz * 0.6); c.lineTo(-sz * 0.3, sz * 0.8); c.lineTo(sz, sz * 0.5); c.lineTo(0, 0); c.closePath(); c.fillStyle = rgb(under, 0.7 * (1 - go * 0.5)); c.fill();
    c.restore();
  }
  for (let i = 0; i < 10; i++) {
    const a = 0.34 * Math.sin(Math.min(1, go * 1.4) * Math.PI) * (0.5 + 0.5 * hash(i * 4.4)); if (a < 0.01) continue;
    const px = x + (0.02 + 0.1 * hash(i * 6.1) + go * 0.25 * (hash(i) - 0.3)) * u, py = y + (0.03 + go * (0.2 + 0.5 * hash(i * 8.3))) * u, r = u * (0.03 + 0.09 * go) * (0.6 + hash(i * 2.9));
    c.fillStyle = rgb(snow, a); c.beginPath(); c.ellipse(px, py, r, r * 0.72, 0, 0, TAU); c.fill();
  }
}

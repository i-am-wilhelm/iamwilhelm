/**
 * The Unseen One: the small drawings set into the poem's gaps. Bone on the
 * page's dark, as the hall is; the only red anywhere is a pomegranate seed.
 */
import { TAU, clamp01, hash, halo, line, mountPlate, rpos, seg, smooth, stroke } from '../kit';
import type { PlateDraw } from '../kit';

const BONE = '217,210,199', DIM = '138,130,120', SEED = '192,36,58', SEED_LIT = '238,90,108', WARM = '232,220,156';

/** A plate canvas, made here so the poem's own markup is untouched. */
function plate(cls: string): HTMLCanvasElement {
  const cv = document.createElement('canvas');
  cv.className = 'unseen-plate ' + cls;
  cv.setAttribute('aria-hidden', 'true');
  return cv;
}

/* ---------------- the pomegranate ---------------- */
/**
 * A fruit split open at the title: the rind and its crown, the pith that
 * walls it into chambers, the seeds packed in them as pale outlines, and
 * six lit. A seed taken leaves its socket empty.
 */
export function mountPomegranate(front: HTMLElement): { take(n: number): void } | null {
  const cv = plate('unseen-plate--fruit');
  front.prepend(cv);
  const gone = new Set<number>();
  const draw: PlateDraw = (c, w, h, p, t) => {
    const R = Math.min(h * 0.4, w * 0.3), cx = w / 2, cy = h * 0.54;
    /* the rind: not a circle, a fruit, with the calyx standing up from it */
    const rind = line();
    for (let i = 0; i <= 72; i++) {
      const th = -Math.PI / 2 + (i / 72) * TAU;
      const rr = R * (1 + 0.05 * Math.cos(th * 3 + 0.6) + 0.03 * Math.cos(th * 5));
      if (i) rind.L(cx + Math.cos(th) * rr * 1.04, cy + Math.sin(th) * rr * 0.97); else rind.M(cx + Math.cos(th) * rr * 1.04, cy + Math.sin(th) * rr * 0.97);
    }
    halo(c, cx, cy, R * 1.9, BONE, 0.05 * seg(p, 0.2, 0.8));
    stroke(c, rind, seg(p, 0, 0.45), { rgb: BONE, w: 1.5, a: 0.85, glow: 1 });
    const crown = line().M(cx - R * 0.2, cy - R * 0.95).L(cx - R * 0.27, cy - R * 1.24).L(cx - R * 0.1, cy - R * 1.08).L(cx, cy - R * 1.28).L(cx + R * 0.1, cy - R * 1.08).L(cx + R * 0.27, cy - R * 1.24).L(cx + R * 0.2, cy - R * 0.95);
    stroke(c, crown, seg(p, 0.3, 0.55), { rgb: BONE, w: 1.3, a: 0.8, glow: 0.8 });
    /* the cut face: an inner skin, and six walls of pith running out from the core */
    const inner = line();
    for (let i = 0; i <= 60; i++) { const th = (i / 60) * TAU; const px = cx + Math.cos(th) * R * 0.9, py = cy + Math.sin(th) * R * 0.84; if (i) inner.L(px, py); else inner.M(px, py); }
    stroke(c, inner, seg(p, 0.3, 0.6), { rgb: BONE, w: 0.9, a: 0.4, glow: 0 });
    for (let k = 0; k < 6; k++) {
      const th = -Math.PI / 2 + ((k + 0.5) / 6) * TAU, bend = (hash(k * 3.7) - 0.5) * 0.3;
      const wall = line().M(cx + Math.cos(th) * R * 0.1, cy + Math.sin(th) * R * 0.1)
        .Q(cx + Math.cos(th + bend) * R * 0.5, cy + Math.sin(th + bend) * R * 0.47, cx + Math.cos(th) * R * 0.9, cy + Math.sin(th) * R * 0.84);
      stroke(c, wall, seg(p, 0.4 + k * 0.03, 0.75), { rgb: BONE, w: 1, a: 0.5, glow: 0.3 });
    }
    /* each chamber: its seeds as pale outlines, and one lit */
    const sp = seg(p, 0.55, 1);
    for (let k = 0; k < 6; k++) {
      const mid = -Math.PI / 2 + (k / 6) * TAU;
      for (let j = 0; j < 7; j++) {
        const th = mid + (hash(k * 9.1 + j * 2.3) - 0.5) * 0.74, rr = R * (0.26 + hash(k * 4.3 + j * 5.9) * 0.52);
        if (j === 0) continue;
        const sx = cx + Math.cos(th) * rr * 1.02, sy = cy + Math.sin(th) * rr * 0.95;
        c.beginPath(); c.ellipse(sx, sy, rpos(R * 0.07), rpos(R * 0.05), th, 0, TAU);
        c.strokeStyle = 'rgba(' + DIM + ',' + (0.5 * sp).toFixed(3) + ')'; c.lineWidth = 0.9; c.stroke();
      }
      const lx = cx + Math.cos(mid) * R * 0.56, ly = cy + Math.sin(mid) * R * 0.52, lr = R * 0.105;
      const on = seg(sp, k / 9, k / 9 + 0.4);
      if (gone.has(k + 1)) {
        /* the socket: a dark hollow with a thin lip */
        c.beginPath(); c.ellipse(lx, ly, rpos(lr), rpos(lr * 0.8), mid, 0, TAU);
        c.fillStyle = 'rgba(0,0,0,' + (0.55 * on).toFixed(3) + ')'; c.fill();
        c.strokeStyle = 'rgba(' + DIM + ',' + (0.75 * on).toFixed(3) + ')'; c.lineWidth = 1; c.stroke();
        c.beginPath(); c.ellipse(lx, ly + lr * 0.12, rpos(lr * 0.62), rpos(lr * 0.46), mid, Math.PI * 0.1, Math.PI * 0.9);
        c.strokeStyle = 'rgba(110,15,28,' + (0.6 * on).toFixed(3) + ')'; c.stroke();
        continue;
      }
      const beat = t ? 0.86 + 0.14 * Math.sin(t * 1.3 + k) : 1;
      halo(c, lx, ly, lr * 3.4, SEED_LIT, 0.3 * on * beat);
      c.beginPath(); c.ellipse(lx, ly, rpos(lr), rpos(lr * 0.8), mid, 0, TAU);
      c.fillStyle = 'rgba(' + SEED + ',' + (0.95 * on).toFixed(3) + ')'; c.fill();
      c.strokeStyle = 'rgba(' + SEED_LIT + ',' + (0.9 * on).toFixed(3) + ')'; c.lineWidth = 1; c.stroke();
      c.beginPath(); c.ellipse(lx - lr * 0.3, ly - lr * 0.3, rpos(lr * 0.26), rpos(lr * 0.16), -0.6, 0, TAU);
      c.fillStyle = 'rgba(255,255,255,' + (0.6 * on).toFixed(3) + ')'; c.fill();
    }
  };
  const pl = mountPlate(cv, draw, { from: 1, to: 0.6 });
  return { take(n) { gone.add(n); pl?.redraw(); } };
}

/* ---------------- the gate and the ledger ---------------- */
/** Behind one couplet, faint: the gate nothing comes back through, and the ruled book with its tallies. */
export function mountLedger(couplet: HTMLElement | null) {
  if (!couplet) return;
  const cv = plate('unseen-plate--ledger');
  couplet.classList.add('has-art');
  couplet.prepend(cv);
  mountPlate(cv, (c, w, h, p) => {
    const A = 0.46;
    /* the gate, at the left: two posts, a lintel, the leaves standing a little open */
    const gh = h * 0.86, gw = Math.min(w * 0.24, gh * 0.62), gx = w * 0.04, gy = h * 0.95;
    const ink = { rgb: BONE, w: 1, a: A, glow: 0.4 };
    stroke(c, line().M(gx, gy).L(gx, gy - gh).L(gx + gw, gy - gh).L(gx + gw, gy), seg(p, 0, 0.5), ink);
    stroke(c, line().M(gx - gw * 0.07, gy - gh * 0.9).L(gx + gw * 1.07, gy - gh * 0.9), seg(p, 0.2, 0.5), ink);
    stroke(c, line().M(gx + gw * 0.1, gy).L(gx + gw * 0.1, gy - gh * 0.84).L(gx + gw * 0.44, gy - gh * 0.8).L(gx + gw * 0.44, gy - gh * 0.03).Z(), seg(p, 0.3, 0.7), { ...ink, a: A * 0.8 });
    stroke(c, line().M(gx + gw * 0.9, gy).L(gx + gw * 0.9, gy - gh * 0.84).L(gx + gw * 0.58, gy - gh * 0.8).L(gx + gw * 0.58, gy - gh * 0.03).Z(), seg(p, 0.35, 0.75), { ...ink, a: A * 0.8 });
    /* the ledger: ruled lines, two column rules, and the tallies, struck through in fives */
    const lx = gx + gw * 1.35, lw = w * 0.96 - lx, rows = Math.max(4, Math.min(8, Math.floor(h / 22)));
    for (let i = 0; i < rows; i++) {
      const y = h * 0.12 + (i / (rows - 1)) * h * 0.78, rp = seg(p, 0.3 + i * 0.05, 0.6 + i * 0.05);
      stroke(c, line().M(lx, y).L(lx + lw, y), rp, { rgb: BONE, w: 0.8, a: A * 0.8, glow: 0 });
      const n = 3 + Math.floor(hash(i * 5.3) * 11), tp = seg(p, 0.5 + i * 0.04, 0.85 + i * 0.02);
      for (let j = 0; j < n; j++) {
        if (j / n > tp) break;
        const x = lx + lw * 0.2 + j * Math.min(9, lw * 0.045) + Math.floor(j / 5) * 7, th = h * 0.065;
        if (x > lx + lw * 0.86) break;
        c.beginPath();
        if (j % 5 === 4) { c.moveTo(x - 30, y - th * 0.25); c.lineTo(x - 1, y - th * 0.85); } else { c.moveTo(x, y - 2); c.lineTo(x + 1, y - th); }
        c.strokeStyle = 'rgba(' + BONE + ',' + (A * 0.8).toFixed(3) + ')'; c.lineWidth = 0.9; c.stroke();
      }
    }
    for (const u of [0.14, 0.9]) stroke(c, line().M(lx + lw * u, h * 0.06).L(lx + lw * u, h * 0.96), seg(p, 0.4, 0.8), { rgb: BONE, w: 0.8, a: A * 0.45, glow: 0 });
  }, { anchor: couplet, from: 0.9, to: 0.5, still: true });
}

/* ---------------- the half year ---------------- */
/** A ring in twelve parts, six lit: the half she is asked for. */
export function mountHalfYear(before: Element | null) {
  if (!before || !before.parentElement) return;
  const cv = plate('unseen-plate--ring');
  before.parentElement.insertBefore(cv, before);
  mountPlate(cv, (c, w, h, p, t) => {
    const R = Math.min(h * 0.4, w * 0.3), cx = w / 2, cy = h / 2, gap = 0.07;
    for (let k = 0; k < 12; k++) {
      const a0 = Math.PI * 0 + (k / 12) * TAU + gap, a1 = ((k + 1) / 12) * TAU - gap;
      const lit = k < 6; /* the lower half: the months below */
      const kp = seg(p, k * 0.04, k * 0.04 + 0.35);
      const arc = line().A(cx, cy, R, R, a0, a1);
      if (lit) {
        const on = seg(p, 0.45 + k * 0.07, 0.7 + k * 0.07), beat = t ? 0.9 + 0.1 * Math.sin(t * 0.8 + k) : 1;
        stroke(c, arc, kp, { rgb: BONE, w: 1.2 + 4.2 * on, a: 0.35 + 0.6 * on * beat, glow: 0.6 + 1.4 * on });
        stroke(c, line().A(cx, cy, R * 0.8, R * 0.8, a0, a1), kp * on, { rgb: BONE, w: 0.8, a: 0.3, glow: 0 });
      } else stroke(c, arc, kp, { rgb: DIM, w: 1.2, a: 0.55, glow: 0.3 });
    }
    /* the ground line through the ring: above it the thaw, below it the house */
    stroke(c, line().M(cx - R * 1.9, cy).L(cx + R * 1.9, cy), seg(p, 0.1, 0.5), { rgb: DIM, w: 0.9, a: 0.45, glow: 0.3 });
  }, { from: 0.95, to: 0.5 });
}

/* ---------------- Elysium ---------------- */
/** One house beside a river, one window lit. Nobody outside it, nothing falling on it. */
export function mountHouse(before: Element | null) {
  if (!before || !before.parentElement) return;
  const cv = plate('unseen-plate--house');
  before.parentElement.insertBefore(cv, before);
  mountPlate(cv, (c, w, h, p, t) => {
    const gy = h * 0.7, s = Math.min(h * 0.5, w * 0.2), hx = w * 0.3;
    const ink = { rgb: BONE, w: 1.2, a: 0.8, glow: 0.8 };
    /* the ground it stands on, falling away to the water */
    stroke(c, line().M(w * 0.04, gy).L(w * 0.52, gy).Q(w * 0.6, gy + h * 0.01, w * 0.64, gy + h * 0.08), seg(p, 0, 0.35), { rgb: DIM, w: 1, a: 0.7, glow: 0.4 });
    /* walls, a low pitched roof with its eaves, a door */
    stroke(c, line().M(hx - s * 0.5, gy).L(hx - s * 0.5, gy - s * 0.52).L(hx + s * 0.5, gy - s * 0.52).L(hx + s * 0.5, gy), seg(p, 0.1, 0.5), ink);
    stroke(c, line().M(hx - s * 0.62, gy - s * 0.5).L(hx, gy - s * 0.86).L(hx + s * 0.62, gy - s * 0.5), seg(p, 0.3, 0.6), ink);
    stroke(c, line().M(hx - s * 0.62, gy - s * 0.5).L(hx + s * 0.62, gy - s * 0.5), seg(p, 0.35, 0.6), { ...ink, a: 0.5 });
    stroke(c, line().M(hx - s * 0.34, gy).L(hx - s * 0.34, gy - s * 0.36).L(hx - s * 0.12, gy - s * 0.36).L(hx - s * 0.12, gy), seg(p, 0.45, 0.7), { ...ink, a: 0.6 });
    /* the window: the one warm thing */
    const wp = seg(p, 0.65, 1), wx = hx + s * 0.14, wy = gy - s * 0.38, ww = s * 0.2, wh = s * 0.2;
    const glow = (t ? 0.88 + 0.12 * Math.sin(t * 1.7) * Math.sin(t * 0.63) : 1) * wp;
    halo(c, wx + ww / 2, wy + wh / 2, s * 0.7, WARM, 0.22 * glow);
    c.fillStyle = 'rgba(' + WARM + ',' + (0.8 * glow).toFixed(3) + ')'; c.fillRect(wx, wy, ww, wh);
    stroke(c, line().M(wx, wy).L(wx + ww, wy).L(wx + ww, wy + wh).L(wx, wy + wh).Z(), seg(p, 0.55, 0.8), { ...ink, a: 0.7, w: 1 });
    /* the river: long level strokes, and the window lying in it */
    for (let i = 0; i < 6; i++) {
      const y = gy + h * 0.1 + i * h * 0.032, drift = t ? Math.sin(t * 0.5 + i * 1.3) * 6 : 0;
      const x0 = w * (0.5 + hash(i * 3.1) * 0.08) + drift - i * w * 0.02, x1 = w * (0.9 + hash(i * 1.9) * 0.07) + drift;
      stroke(c, line().M(x0, y).Q((x0 + x1) / 2, y + (i % 2 ? 2 : -2), x1, y), seg(p, 0.3 + i * 0.05, 0.7 + i * 0.05), { rgb: BONE, w: 0.9, a: 0.4 - i * 0.04, glow: 0.3 });
    }
    for (let i = 0; i < 3; i++) {
      const y = gy + h * 0.12 + i * h * 0.04, wob = t ? Math.sin(t * 1.1 + i) * 3 : 0;
      stroke(c, line().M(w * 0.56 + wob, y).L(w * 0.56 + s * 0.2 - i * 3 + wob, y), wp, { rgb: WARM, w: 1.6, a: clamp01(0.5 * glow - i * 0.12), glow: 1.2 });
    }
  }, { from: 0.95, to: 0.5 });
}

/* ---------------- the mirror's lights ---------------- */
/** In the black glass, dim: the hall behind whoever looks, its lights converging on a bloom that has no source. */
export function mountGlassLights(host: HTMLElement) {
  const cv = plate('seat-mirror__lights');
  host.prepend(cv);
  const c = cv.getContext('2d');
  if (!c) return;
  const draw = () => {
    const r = cv.getBoundingClientRect();
    if (!r.width) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1), w = Math.round(r.width), h = Math.round(r.height);
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    const vx = w / 2, vy = h * 0.3;
    halo(c, vx, vy, h * 0.42, BONE, 0.2);
    halo(c, vx, vy, h * 0.12, BONE, 0.22);
    for (let n = 0; n < 150; n++) {
      const t = Math.pow(hash(n * 1.37), 0.6), y = h * 0.96 - t * (h * 0.96 - vy - 4);
      const x = vx + (hash(n * 2.91) - 0.5) * 2 * ((1 - t) * w * 0.56 + 6);
      if (Math.abs(x - vx) < (1 - t) * w * 0.1 + 3) continue;
      c.beginPath(); c.arc(x, y, rpos((1 - t) * 1.7 + 0.4), 0, TAU);
      c.fillStyle = 'rgba(' + BONE + ',' + (0.08 + (1 - t) * 0.2).toFixed(3) + ')'; c.fill();
    }
  };
  draw();
  if ('ResizeObserver' in window) new ResizeObserver(draw).observe(cv);
}

/* ---------------- the stem going down ---------------- */
/**
 * Beside the metamorphosis, a line that grows downward as the lines arrive:
 * a stem at first, a root after the splitting, with rootlets; and where the
 * poem says the throne arrived, the root turns in and ends in its outline.
 */
export function mountStem(lines: HTMLElement | null, throneDraw: (c: CanvasRenderingContext2D, x: number, y: number, u: number, p: number) => void) {
  if (!lines) return;
  const cv = plate('unseen-plate--stem');
  lines.classList.add('has-stem');
  lines.prepend(cv);
  const c = cv.getContext('2d');
  if (!c) return;
  const ps = Array.from(lines.querySelectorAll<HTMLElement>('p'));
  const split = lines.querySelector<HTMLElement>('p.split');
  const arrive = ps.find((p) => (p.textContent || '').includes('That was the throne arriving')) || null;
  let w = 0, h = 0, dpr = 1, g = 24, cur = 0, goal = 0, ySplit = 0, yArr = 0, raf = 0, thr = 0, last = 0;
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const measure = () => {
    const r = cv.getBoundingClientRect();
    if (!r.width || !r.height) return false;
    const nw = Math.round(r.width), nh = Math.round(r.height);
    g = Math.max(18, r.width - lines.getBoundingClientRect().width);
    const rel = (el: HTMLElement | null, f: number) => (el ? el.getBoundingClientRect().top + el.getBoundingClientRect().height * f - r.top : 0);
    ySplit = rel(split, 0.5); yArr = rel(arrive, 1);
    let low = 0;
    for (const p of ps) if (p.classList.contains('on') && !p.classList.contains('gap')) low = Math.max(low, p.getBoundingClientRect().bottom - r.top);
    goal = arrive && arrive.classList.contains('on') ? yArr + 6 : Math.min(low, yArr || low);
    if (nw !== w || nh !== h) {
      w = nw; h = nh;
      dpr = Math.min(1.5, window.devicePixelRatio || 1);
      if (w * h * dpr * dpr > 3e6) dpr = 1;
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    }
    return true;
  };

  const sx = (y: number) => g * 0.46 + Math.sin(y * 0.011) * g * 0.16 + Math.sin(y * 0.031 + 1) * g * 0.05;

  const draw = () => {
    if (!w) return;
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, w, h);
    c.lineCap = 'round'; c.lineJoin = 'round';
    const end = Math.max(0, cur);
    if (end < 2) return;
    /* stem above the splitting, root below it */
    const part = (y0: number, y1: number, rgb: string, a: number, lw: number) => {
      if (y1 <= y0) return;
      c.beginPath(); c.moveTo(sx(y0), y0);
      for (let y = y0 + 6; y < y1; y += 6) c.lineTo(sx(y), y);
      c.lineTo(sx(y1), y1);
      c.strokeStyle = 'rgba(' + rgb + ',' + (a * 0.16).toFixed(3) + ')'; c.lineWidth = lw + 5; c.stroke();
      c.strokeStyle = 'rgba(' + rgb + ',' + a.toFixed(3) + ')'; c.lineWidth = lw; c.stroke();
    };
    const sy = ySplit || h * 0.25;
    part(0, Math.min(end, sy), '138,150,110', 0.5, 1.3);
    part(sy, end, BONE, 0.45, 1.2);
    /* two leaves on the stem, near the top */
    for (const [ly, dir] of [[sy * 0.3, 1], [sy * 0.62, -1]] as const) {
      const lp = clamp01((end - ly) / 60);
      if (lp <= 0) continue;
      c.beginPath(); c.moveTo(sx(ly), ly); c.quadraticCurveTo(sx(ly) + dir * g * 0.2, ly - 14 * lp, sx(ly) + dir * g * 0.36 * lp, ly - 26 * lp);
      c.strokeStyle = 'rgba(138,150,110,.45)'; c.lineWidth = 1; c.stroke();
    }
    /* rootlets: short hairs off the root, alternate sides, longer as it goes down */
    for (let i = 0, y = sy + 26; y < end; i++, y += 44 + hash(i * 3.1) * 30) {
      const rp = clamp01((end - y) / 70), dir = i % 2 ? 1 : -1, len = (10 + hash(i * 7.7) * 16) * Math.min(1, g / 40 + 0.5) * rp;
      c.beginPath(); c.moveTo(sx(y), y); c.quadraticCurveTo(sx(y) + dir * len * 0.6, y + len * 0.2, sx(y) + dir * len, y + len * 0.9);
      c.strokeStyle = 'rgba(' + BONE + ',' + (0.3 * rp).toFixed(3) + ')'; c.lineWidth = 0.9; c.stroke();
    }
    /* the throne arriving: the root turns in under the line and ends in the seat */
    if (thr > 0 && yArr) {
      const u = Math.max(13, Math.min(22, w * 0.04)), tx = w - u * 2.2, base = yArr + 6 + u * 3.9;
      const tp = smooth(thr);
      c.beginPath(); c.moveTo(sx(yArr + 6), yArr + 6);
      c.bezierCurveTo(sx(yArr) , base - u, g + (tx - g) * 0.3, base + u * 0.5, g + (tx - u * 1.6 - g) * Math.min(1, tp * 1.6) + 0, base);
      c.strokeStyle = 'rgba(' + BONE + ',' + (0.4 * Math.min(1, tp * 2)).toFixed(3) + ')'; c.lineWidth = 1.1; c.stroke();
      throneDraw(c, tx, base - u * 1.25, u, clamp01((tp - 0.4) / 0.6));
    }
  };

  const tick = (now: number) => {
    raf = 0;
    try {
      /* by the clock, not the frame: the line grows at one speed on any machine */
      const dt = Math.max(0, Math.min(0.1, (now - (last || now)) / 1000));
      last = now;
      const d = goal - cur;
      cur = Math.abs(d) < 1 ? goal : cur + Math.max(-2400 * dt, Math.min(520 * dt, d));
      const arrived = !!arrive && arrive.classList.contains('on') && cur >= yArr;
      thr = arrived ? Math.min(1, thr + dt / 1.5) : 0;
      draw();
      if (cur !== goal || (arrived && thr < 1)) raf = requestAnimationFrame(tick);
    } catch { /* a bad frame is not the end of the line */ }
  };
  const wake = () => {
    if (!measure()) return;
    if (still) { cur = goal; thr = arrive && arrive.classList.contains('on') ? 1 : 0; draw(); return; }
    if (!raf) { last = 0; raf = requestAnimationFrame(tick); }
  };
  new MutationObserver(wake).observe(lines, { subtree: true, attributes: true, attributeFilter: ['class'] });
  if ('ResizeObserver' in window) new ResizeObserver(wake).observe(lines);
  window.addEventListener('iw:layout', wake);
  wake();
}

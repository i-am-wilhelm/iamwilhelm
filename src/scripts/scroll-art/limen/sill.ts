/**
 * Before and Behind: the sill, the doorway that stands behind the page.
 *
 * A stone arch with a keystone and coursed piers, a bronze grille over two
 * studded leaves that swing with each section's data-p, dusk on its west
 * side (stars, the evening star, Capricornus, a thin moon through the
 * opening) and dawn on its east (the sun coming up beyond the threshold).
 * Two streams of light thread the opening, one each way, and each takes
 * the colour of the side it comes out on. Four things happen in it only
 * once the essay reaches them: the gape turns in the opening for χάος, the
 * whitethorn grows over the arch when the hinge is paid for and stays, the
 * passage burns while the gates of war stand open and is barred when they
 * shut, and the sun clears the threshold for ἀρχή.
 *
 * The page's script still reads the scroll and names the section; this
 * only draws. The stonework and the star field are painted once per size.
 */
import { TAU, cache, clamp01, halo, hash, lerp, line, reduce, rpos, seg, smooth, spark, stroke } from '../kit';
import { constellation, star } from '../constellation';
import { BRONZE, EMBER, EOS, HES, INK, PETAL, THORN, rgba } from './head';

export type SillP = { open: number; east: number; west: number; veil: number; swing: number };
export type SillState = {
  /** The doorway's parameters, already eased. */
  P: SillP;
  /** How present each block of the page is, 0..1, in page order (0 is the hero). */
  act: number[];
  /** The whitethorn's growth. */
  thorn: number;
  /** Seconds since the picture was first drawn. */
  born: number;
  /** The reading column's left and right edges, in pixels. */
  col: [number, number];
};

type Mote = { x: number; lane: number; s: number; d: number; r: number; ph: number };
let motes: Mote[] = [];
function seed(n: number) {
  motes = [];
  for (let i = 0; i < n; i++) motes.push({ x: hash(i * 1.1 + 0.3), lane: hash(i * 2.3 + 1.7), s: 0.02 + hash(i * 3.7 + 2) * 0.05, d: i % 2 ? 1 : -1, r: 0.6 + hash(i * 5.1 + 4) * 1.3, ph: hash(i * 7.3) * TAU });
}

/** The arch and its piers: painted once, laid down every frame. */
function stone(k: CanvasRenderingContext2D, ax: number, r: number, ro: number, base: number, cy: number) {
  k.beginPath();
  k.moveTo(ax - ro, base); k.lineTo(ax - ro, cy); k.arc(ax, cy, ro, Math.PI, 0); k.lineTo(ax + ro, base);
  k.lineTo(ax + r, base); k.lineTo(ax + r, cy); k.arc(ax, cy, r, 0, Math.PI, true); k.lineTo(ax - r, base); k.closePath();
  const g = k.createLinearGradient(ax - ro, 0, ax + ro, 0);
  g.addColorStop(0, 'rgba(46,47,68,.98)'); g.addColorStop(0.5, 'rgba(30,28,36,.98)'); g.addColorStop(1, 'rgba(68,54,38,.98)');
  k.fillStyle = g; k.fill();
  k.lineWidth = 1; k.strokeStyle = rgba(INK, 0.3); k.stroke();
  /* voussoirs */
  const nv = 11;
  k.beginPath();
  for (let i = 1; i < nv; i++) { const th = Math.PI + (i / nv) * Math.PI; k.moveTo(ax + Math.cos(th) * r, cy + Math.sin(th) * r); k.lineTo(ax + Math.cos(th) * ro, cy + Math.sin(th) * ro); }
  k.strokeStyle = rgba(INK, 0.3); k.stroke();
  /* keystone, proud of the ring */
  const kw = Math.PI / nv / 2, m = -Math.PI / 2;
  k.beginPath();
  k.moveTo(ax + Math.cos(m - kw) * r * 0.985, cy + Math.sin(m - kw) * r * 0.985); k.lineTo(ax + Math.cos(m - kw * 1.2) * ro * 1.1, cy + Math.sin(m - kw * 1.2) * ro * 1.1);
  k.lineTo(ax + Math.cos(m + kw * 1.2) * ro * 1.1, cy + Math.sin(m + kw * 1.2) * ro * 1.1); k.lineTo(ax + Math.cos(m + kw) * r * 0.985, cy + Math.sin(m + kw) * r * 0.985); k.closePath();
  k.fillStyle = 'rgb(44,40,48)'; k.fill(); k.strokeStyle = rgba(INK, 0.42); k.stroke();
  /* courses on the piers, with broken joints */
  const nc = 7;
  k.beginPath();
  for (let j = 1; j < nc; j++) {
    const y = lerp(cy, base, j / nc), y2 = lerp(cy, base, (j + 1) / nc);
    for (const s of [-1, 1]) {
      k.moveTo(ax + s * r, y); k.lineTo(ax + s * ro, y);
      const xm = ax + s * lerp(r, ro, j % 2 ? 0.38 : 0.64);
      if (j < nc - 1) { k.moveTo(xm, y); k.lineTo(xm, y2); }
    }
  }
  k.strokeStyle = rgba(INK, 0.24); k.stroke();
  /* imposts and plinths */
  for (const s of [-1, 1]) {
    const x0 = Math.min(ax + s * (r - 3), ax + s * (ro + 5)), w = ro - r + 8;
    k.fillStyle = 'rgb(50,46,56)'; k.strokeStyle = rgba(INK, 0.34);
    k.fillRect(x0, cy - 5, w, 9); k.strokeRect(x0 + 0.5, cy - 4.5, w - 1, 8);
    k.fillRect(x0 - 2, base - 12, w + 4, 12); k.strokeRect(x0 - 1.5, base - 11.5, w + 3, 11);
  }
  /* the reveal: the thickness of the wall */
  k.beginPath(); k.moveTo(ax - r * 0.93, base); k.lineTo(ax - r * 0.93, cy); k.arc(ax, cy, r * 0.93, Math.PI, 0); k.lineTo(ax + r * 0.93, base);
  k.strokeStyle = rgba(INK, 0.1); k.stroke();
  /* three steps down to the reader */
  [[1.75, 0, 0.26], [2.15, 11, 0.2], [2.6, 24, 0.14]].forEach(([mm, dy, a]) => { k.beginPath(); k.moveTo(ax - r * mm, base + dy); k.lineTo(ax + r * mm, base + dy); k.strokeStyle = rgba(INK, a); k.stroke(); });
  /* grain */
  for (let i = 0; i < 260; i++) {
    let x: number, y: number;
    if (i % 3) { const s = i % 2 ? 1 : -1; x = ax + s * lerp(r, ro, hash(i * 1.3)); y = lerp(cy, base, hash(i * 2.9 + 1)); }
    else { const th = Math.PI + hash(i * 1.9) * Math.PI, rr = lerp(r, ro, hash(i * 3.3 + 2)); x = ax + Math.cos(th) * rr; y = cy + Math.sin(th) * rr; }
    k.fillStyle = rgba(INK, 0.03 + hash(i + 5) * 0.07); k.fillRect(x, y, 1 + hash(i + 9) * 2.2, 1);
  }
}

function blossom(c: CanvasRenderingContext2D, x: number, y: number, q: number, turn: number, a: number) {
  if (q <= 0.2 || a <= 0.003) return;
  halo(c, x, y, q * 4.5, PETAL, 0.14 * a);
  c.fillStyle = rgba(PETAL, 0.94 * a);
  for (let k = 0; k < 5; k++) { const an = turn + (k * TAU) / 5; c.beginPath(); c.arc(x + Math.cos(an) * q * 0.8, y + Math.sin(an) * q * 0.8, rpos(q * 0.62), 0, TAU); c.fill(); }
  c.beginPath(); c.arc(x, y, rpos(q * 0.34), 0, TAU); c.fillStyle = rgba(EOS, a); c.fill();
}

const HC = [147, 166, 220], EC = [233, 180, 92];

export function drawSill(c: CanvasRenderingContext2D, W: number, H: number, S: SillState, t: number, dt: number) {
  /* with room beside the column the doorway stands in the east margin, clear of the words; otherwise it stands behind them */
  const P = S.P, margin = W - S.col[1], wide = margin >= 190, big = Math.max(W, H);
  const ax = wide ? S.col[1] + margin * 0.47 : W * 0.5, aw = wide ? Math.min((margin * 0.84) / 1.28, H * 0.42) : Math.min(W * 0.56, H * 0.35), r = aw / 2, ro = r * 1.28;
  const base = H * (wide ? 0.9 : 0.955), top = base - aw * 2.05, spring = top + r;
  const open = clamp01(P.open), east = clamp01(P.east), west = clamp01(P.west);
  const a1 = S.act[1] || 0, a8 = S.act[8] || 0, a10 = S.act[10] || 0;
  let g: CanvasGradient;

  c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
  c.fillStyle = '#0e0d11'; c.fillRect(0, 0, W, H);
  g = c.createRadialGradient(-W * 0.12, H * 0.58, 0, -W * 0.12, H * 0.58, big * 0.9); g.addColorStop(0, rgba(HES, 0.27 * west)); g.addColorStop(1, rgba(HES, 0)); c.fillStyle = g; c.fillRect(0, 0, W, H);
  g = c.createRadialGradient(W * 1.12, H * 0.42, 0, W * 1.12, H * 0.42, big * 0.9); g.addColorStop(0, rgba(EOS, 0.27 * east)); g.addColorStop(1, rgba(EOS, 0)); c.fillStyle = g; c.fillRect(0, 0, W, H);

  /* the dusk sky: more stars the further west you look */
  c.globalAlpha = 0.25 + 0.75 * west;
  cache(c, 'limen-stars', W + 'x' + H, [0, 0, W, H], (k) => {
    for (let i = 0; i < 190; i++) {
      const x = Math.pow(hash(i * 1.7 + 1), 1.6) * W, y = hash(i * 2.9 + 4) * H * 0.92;
      k.beginPath(); k.arc(x, y, 0.4 + hash(i + 8) * 0.95, 0, TAU);
      k.fillStyle = rgba(hash(i + 2) > 0.8 ? HES : INK, (0.2 + hash(i + 3) * 0.6) * (1 - (x / W) * 0.75)); k.fill();
    }
  });
  c.globalAlpha = 1;
  const cp = reduce ? 1 : seg(S.born, 0.6, 4.2);
  if (wide) constellation(c, 'capricornus', W * 0.03, H * 0.12, Math.min(S.col[0] - W * 0.05, W * 0.17), H * 0.2, cp, { rgb: HES, a: 0.9 * west, t, lines: 0.6 });
  else constellation(c, 'capricornus', W * 0.1, H * 0.06, W * 0.5, H * 0.12, cp, { rgb: HES, a: 0.75 * west, t, lines: 0.6 });
  star(c, wide ? W * 0.085 : W * 0.86, wide ? H * 0.62 : H * 0.2, 1.7, HES, west * (reduce ? 1 : seg(S.born, 0.2, 1.6)), t);

  /* floor lines running out from the threshold */
  c.beginPath();
  for (let k = -5; k <= 5; k++) { c.moveTo(ax + k * r * 0.5, base + 24); c.lineTo(ax + k * r * 2.4, H + 2); }
  c.strokeStyle = rgba(INK, 0.06); c.lineWidth = 1; c.stroke();

  /* ---- what stands in the opening ---- */
  c.save();
  c.beginPath(); c.moveTo(ax - r, base); c.lineTo(ax - r, spring); c.arc(ax, spring, r, Math.PI, 0); c.lineTo(ax + r, base); c.closePath(); c.clip();
  c.fillStyle = '#08070b'; c.fillRect(ax - r, top, aw, base - top);
  g = c.createLinearGradient(ax - r, 0, ax + r, 0);
  g.addColorStop(0, rgba(HES, 0.05 + 0.36 * open * west)); g.addColorStop(0.5, rgba(INK, 0.02 + 0.08 * open)); g.addColorStop(1, rgba(EOS, 0.05 + 0.42 * open * east));
  c.fillStyle = g; c.fillRect(ax - r, top, aw, base - top);
  /* the sun on its way up, east of the seam; a thin moon west of it */
  const hy = base - (base - top) * 0.3, rise = clamp01(east * open * 0.72 + a10 * 0.5);
  const sunx = ax + r * 0.36, suny = hy + r * 0.22 - rise * r * 0.95, sa = rise * open * (1 - a8 * 0.85);
  halo(c, sunx, suny, r * 1.9, EOS, 0.5 * sa);
  halo(c, sunx, suny, r * 0.5, '255,236,190', 0.9 * sa);
  c.beginPath(); c.arc(sunx, suny, rpos(r * 0.13), 0, TAU); c.fillStyle = rgba('255,244,214', sa); c.fill();
  const mx = ax - r * 0.44, my = top + r * 0.98, ma = west * open;
  halo(c, mx, my, r * 0.5, HES, 0.3 * ma);
  c.beginPath(); c.arc(mx, my, rpos(r * 0.115), 0, TAU); c.fillStyle = rgba('206,216,244', 0.85 * ma); c.fill();
  c.beginPath(); c.arc(mx + r * 0.055, my - r * 0.02, rpos(r * 0.105), 0, TAU); c.fillStyle = 'rgba(16,17,28,' + (0.96 * Math.min(1, ma * 1.6)).toFixed(3) + ')'; c.fill();
  /* the ground beyond, and the sun's road across it */
  g = c.createLinearGradient(0, hy, 0, base); g.addColorStop(0, 'rgba(8,7,11,.62)'); g.addColorStop(1, 'rgba(8,7,11,.22)');
  c.fillStyle = g; c.fillRect(ax - r, hy, aw, base - hy);
  c.beginPath();
  for (let k = -4; k <= 4; k++) { c.moveTo(ax + k * r * 0.03, hy); c.lineTo(ax + k * r * 0.4, base); }
  c.strokeStyle = rgba(INK, 0.05 + 0.08 * open); c.lineWidth = 1; c.stroke();
  c.beginPath(); c.moveTo(ax - r, hy); c.lineTo(ax + r, hy); c.strokeStyle = rgba(INK, 0.12 + 0.2 * open); c.lineWidth = 1; c.stroke();
  for (let i = 0; i < 9; i++) {
    const yy = lerp(hy + 3, base - 2, i / 8), ww = r * (0.05 + 0.2 * (i / 8)) * (0.8 + 0.3 * Math.sin(t * 1.1 + i * 1.9));
    c.beginPath(); c.moveTo(sunx - ww, yy); c.lineTo(sunx + ww, yy); c.strokeStyle = rgba(EOS, (0.55 - i * 0.04) * sa); c.lineWidth = 1.2; c.stroke();
  }
  /* χάος: the gape, turning */
  if (a1 > 0.01) {
    const vy = lerp(spring, base, 0.36);
    for (let i = 0; i < 32; i++) {
      const rho = r * (0.07 + (0.98 * i) / 32), a0 = (reduce ? 0 : t * (0.75 - i * 0.019)) + i * 0.9;
      c.beginPath(); c.arc(ax, vy, rho, a0, a0 + 1.4 + hash(i) * 1.3);
      c.strokeStyle = rgba(i % 2 ? HES : EOS, a1 * (0.25 + 0.75 * open) * (0.5 - i * 0.009)); c.lineWidth = 1 + (i % 3) * 0.6; c.stroke();
    }
    c.beginPath(); c.arc(ax, vy, rpos(r * 0.065), 0, TAU); c.fillStyle = 'rgba(4,3,6,' + a1.toFixed(3) + ')'; c.fill();
  }
  /* the gates of war: what Virgil chains inside */
  const war = a8 * smooth(open);
  if (war > 0.01) {
    halo(c, ax, base, r * 2, EMBER, 0.55 * war);
    for (let i = 0; i < 7; i++) {
      const x0 = ax + (i - 3) * r * 0.2, x1 = x0 + (i - 3) * r * 0.08, y1 = base - (base - spring) * (0.72 + hash(i) * 0.34);
      c.beginPath(); c.moveTo(x0, base); c.lineTo(x1, y1); c.strokeStyle = 'rgba(12,6,5,' + (0.9 * war).toFixed(3) + ')'; c.lineWidth = 2; c.stroke();
      c.beginPath(); c.moveTo(x1, y1 - 9); c.lineTo(x1 - 3, y1 + 2); c.lineTo(x1 + 3, y1 + 2); c.closePath(); c.fillStyle = rgba(EMBER, 0.75 * war); c.fill();
    }
    for (let i = 0; i < 28; i++) {
      const u = (hash(i * 1.3) + (reduce ? 0 : t * (0.12 + hash(i + 2) * 0.16))) % 1;
      spark(c, ax + (hash(i + 5) - 0.5) * r * 1.7 + Math.sin(t * 1.5 + i) * 4, base - u * (base - top) * 0.95, 0.8 + hash(i + 6), i % 3 ? EMBER : EOS, (1 - u) * war * 0.95);
    }
  }
  c.beginPath(); c.moveTo(ax, top); c.lineTo(ax, base); c.strokeStyle = rgba(INK, 0.14 * open); c.lineWidth = 1; c.stroke();

  /* the grille over the leaves, and the transom they hang under */
  c.beginPath();
  for (let k = 1; k < 8; k++) { const th = Math.PI + (k * Math.PI) / 8; c.moveTo(ax + Math.cos(th) * r * 0.16, spring + Math.sin(th) * r * 0.16); c.lineTo(ax + Math.cos(th) * r, spring + Math.sin(th) * r); }
  c.moveTo(ax + r * 0.58, spring); c.arc(ax, spring, r * 0.58, 0, Math.PI, true);
  c.moveTo(ax + r * 0.16, spring); c.arc(ax, spring, r * 0.16, 0, Math.PI, true);
  c.strokeStyle = rgba(BRONZE, 0.7); c.lineWidth = 1.3; c.stroke();
  c.fillStyle = 'rgb(52,35,20)'; c.fillRect(ax - r, spring - 3, aw, 6);
  c.strokeStyle = rgba(BRONZE, 0.8); c.strokeRect(ax - r, spring - 2.5, aw, 5);

  /* the two leaves */
  const th = Math.max(0, Math.min(1.42, open * 1.4 + (reduce ? 0 : Math.sin(t * 0.55) * 0.16 * P.swing)));
  const lw = r * Math.cos(th), sk = r * Math.sin(th) * 0.14, lit = Math.sin(th), cs = Math.cos(th);
  for (const s of [-1, 1]) {
    const jx = ax + s * r, fx = jx - s * lw;
    const pt = (u: number, v: number): [number, number] => [lerp(jx, fx, u), lerp(spring + 3 + sk * u, base - sk * 0.5 * u, v)];
    const quad = (u0: number, v0: number, u1: number, v1: number) => {
      const a = pt(u0, v0), b = pt(u1, v0), d = pt(u1, v1), e = pt(u0, v1);
      c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.lineTo(d[0], d[1]); c.lineTo(e[0], e[1]); c.closePath();
    };
    quad(0, 0, 1, 1);
    g = c.createLinearGradient(jx, 0, fx + s * 0.01, 0);
    g.addColorStop(0, 'rgb(44,30,17)'); g.addColorStop(0.6, 'rgb(' + ((90 + 44 * lit) | 0) + ',' + ((60 + 28 * lit) | 0) + ',' + ((33 + 13 * lit) | 0) + ')'); g.addColorStop(1, 'rgb(62,42,24)');
    c.fillStyle = g; c.fill(); c.strokeStyle = rgba(BRONZE, 0.85); c.lineWidth = 1; c.stroke();
    quad(0, 0, 1, 1); c.fillStyle = rgba(s < 0 ? HES : EOS, 0.12 * (s < 0 ? west : east)); c.fill();
    for (let row = 0; row < 4; row++) for (let col = 0; col < 2; col++) {
      quad(0.08 + col * 0.46, 0.04 + row * 0.24, 0.46 + col * 0.46, 0.24 + row * 0.24);
      c.fillStyle = 'rgba(0,0,0,.16)'; c.fill(); c.strokeStyle = rgba(EOS, 0.36); c.stroke();
    }
    c.fillStyle = rgba(EOS, 0.8);
    for (let row = 0; row < 5; row++) for (let col = 0; col < 3; col++) {
      const q = pt(0.04 + col * 0.46, 0.02 + row * 0.24);
      c.beginPath(); c.arc(q[0], q[1], rpos(1.6 * cs + 0.5), 0, TAU); c.fill();
    }
    const h = pt(0.86, 0.52);
    c.beginPath(); c.ellipse(h[0], h[1] + 5, rpos(4 * cs + 0.6), 5, 0, 0, TAU); c.strokeStyle = rgba(EOS, 0.9); c.lineWidth = 1.4; c.stroke();
    const e0 = pt(1, 0), e1 = pt(1, 1);
    c.beginPath(); c.moveTo(e0[0], e0[1]); c.lineTo(e1[0], e1[1]); c.strokeStyle = rgba(INK, 0.55); c.lineWidth = 1.4; c.stroke();
  }
  /* shut in the gates section: barred, so that Peace cannot leave */
  const bar = a8 * (1 - smooth(clamp01(open / 0.3)));
  if (bar > 0.01) {
    const by = lerp(spring, base, 0.5);
    c.fillStyle = 'rgba(30,20,12,' + bar.toFixed(3) + ')'; c.fillRect(ax - r * 0.92, by - 4, r * 1.84, 8);
    c.strokeStyle = rgba(BRONZE, bar); c.lineWidth = 1; c.strokeRect(ax - r * 0.92, by - 4, r * 1.84, 8);
  }
  c.restore();

  /* ---- the stone it stands in ---- */
  cache(c, 'limen-stone', W + 'x' + H, [ax - r * 2.7, top - r * 0.6, r * 5.4, base - top + r * 0.6 + 30], (k) => stone(k, ax, r, ro, base, spring));
  c.lineCap = 'round';
  for (const s of [-1, 1]) {
    const rgb = s < 0 ? HES : EOS, a = s < 0 ? west : east;
    c.beginPath(); c.moveTo(ax + s * ro, base); c.lineTo(ax + s * ro, spring); c.arc(ax, spring, ro, s < 0 ? Math.PI : 0, -Math.PI / 2, s > 0);
    c.strokeStyle = rgba(rgb, 0.09 * a); c.lineWidth = 7; c.stroke();
    c.strokeStyle = rgba(rgb, 0.6 * a); c.lineWidth = 1.6; c.stroke();
    /* each jamb is lit by the light that comes through from the far side */
    c.beginPath(); c.moveTo(ax + s * r, base); c.lineTo(ax + s * r, spring);
    c.strokeStyle = rgba(s < 0 ? EOS : HES, 0.38 * open * (s < 0 ? east : west)); c.lineWidth = 1.4; c.stroke();
  }

  /* the whitethorn, once the hinge has been paid for */
  const tp = clamp01(S.thorn);
  if (tp > 0.005) {
    const R2 = ro + 7, stem = line();
    for (let i = 0; i <= 44; i++) { const an = lerp(Math.PI * 1.07, Math.PI * 1.93, i / 44), rr = R2 + Math.sin(i * 0.9) * 3; if (i) stem.L(ax + Math.cos(an) * rr, spring + Math.sin(an) * rr); else stem.M(ax + Math.cos(an) * rr, spring + Math.sin(an) * rr); }
    stroke(c, stem, tp, { rgb: THORN, w: 1.7, a: 0.95, glow: 0.6 });
    c.strokeStyle = rgba(THORN, 0.85); c.lineWidth = 1.1;
    for (let i = 0; i < 18; i++) {
      const f = (i + 0.5) / 18; if (f > tp) continue;
      const q = stem.at(f), out = q[2] + (i % 2 ? 1 : -1) * (Math.PI / 2 - 0.4);
      c.beginPath(); c.moveTo(q[0], q[1]); c.lineTo(q[0] + Math.cos(out) * 8, q[1] + Math.sin(out) * 8); c.stroke();
    }
    const bq = Math.max(3.4, r * 0.05);
    for (let i = 0; i < 9; i++) {
      const f = (i + 0.6) / 9.5, b = smooth(seg(tp, f, f + 0.14)); if (b <= 0) continue;
      const q = stem.at(f), dx = q[0] - ax, dy = q[1] - spring, d = Math.hypot(dx, dy) || 1, off = (i % 2 ? 1 : -0.4) * bq * 1.6;
      blossom(c, q[0] + (dx / d) * off, q[1] + (dy / d) * off, bq * b, i * 1.3 + (reduce ? 0 : Math.sin(t * 0.5 + i) * 0.12), 1);
    }
  }

  /* ---- light ---- */
  c.globalCompositeOperation = 'lighter';
  const gap = r - lw;
  if (open > 0.02) {
    for (const s of [-1, 1]) {
      const rgb = s < 0 ? HES : EOS, a = (s < 0 ? west : east) * open;
      g = c.createLinearGradient(0, base, 0, H); g.addColorStop(0, rgba(rgb, 0.34 * a)); g.addColorStop(1, rgba(rgb, 0));
      c.beginPath(); c.moveTo(ax, base); c.lineTo(ax + s * gap, base); c.lineTo(ax + s * (gap * 2.6 + 30), H); c.lineTo(ax, H); c.closePath(); c.fillStyle = g; c.fill();
    }
    /* shafts: dawn crosses to the west side of the wall, dusk to the east */
    const n = 6, len = W * 0.95;
    for (let i = 0; i < n; i++) for (const s of [-1, 1]) {
      const rgb = s < 0 ? EOS : HES, src = s < 0 ? east : west;
      const a = src * open * (0.05 + 0.02 * Math.sin(t * 0.3 + i * 1.7)) * (1 + (s < 0 ? a10 * 1.4 : 0));
      if (a <= 0.004) continue;
      const y0 = lerp(spring, base, (i + 0.5) / n), sl = (i - n / 2 + 0.5) * 0.17 + (reduce ? 0 : Math.sin(t * 0.12 + i) * 0.02);
      const x1 = ax + s * len, y1 = y0 + sl * len;
      g = c.createLinearGradient(ax, 0, x1, 0); g.addColorStop(0, rgba(rgb, a)); g.addColorStop(1, rgba(rgb, 0));
      c.beginPath(); c.moveTo(ax + s * gap * 0.3, y0 - 5); c.lineTo(x1, y1 - len * 0.04); c.lineTo(x1, y1 + len * 0.04); c.lineTo(ax + s * gap * 0.3, y0 + 5); c.closePath(); c.fillStyle = g; c.fill();
    }
  }

  /* two streams through the eye of the arch; each comes out the colour of the side it arrives on */
  const want = wide ? 240 : 110;
  if (motes.length !== want) seed(want);
  const dh = (base - top) * 0.86, span = W * (wide ? 0.42 : 0.6);
  const yAt = (m: Mote, x: number) => {
    const pin = smooth(clamp01(Math.abs(x - ax) / span));
    return lerp(base - (0.05 + m.lane * 0.95) * dh, H * (0.06 + m.lane * 0.9), pin) + Math.sin(t * 0.4 + m.ph) * 6 * pin;
  };
  for (const m of motes) {
    const pin0 = smooth(clamp01(Math.abs(m.x * W - ax) / span));
    const v = m.s * (0.7 + 1.5 * (1 - pin0)) * (0.35 + 0.65 * lerp(open, 1, pin0));
    if (!reduce) { m.x += m.d * v * dt; if (m.x > 1.04) m.x = -0.04; if (m.x < -0.04) m.x = 1.04; }
    const x = m.x * W, y = yAt(m, x), len = 5 + v * W * 0.24, xb = x - m.d * len, yb = yAt(m, xb);
    const side = clamp01(((x - ax) / (r * 1.2)) * 0.5 + 0.5);
    const a = (0.24 + 0.6 * (1 - pin0)) * lerp(0.1 + 0.9 * open, 1, pin0) * (0.45 + 0.55 * lerp(west, east, side));
    const col = ((lerp(HC[0], EC[0], side)) | 0) + ',' + ((lerp(HC[1], EC[1], side)) | 0) + ',' + ((lerp(HC[2], EC[2], side)) | 0);
    c.beginPath(); c.moveTo(xb, yb); c.lineTo(x, y); c.strokeStyle = rgba(col, a); c.lineWidth = m.r; c.stroke();
    c.beginPath(); c.arc(x, y, m.r * 0.85, 0, TAU); c.fillStyle = rgba(col, Math.min(1, a * 1.5)); c.fill();
  }
  c.globalCompositeOperation = 'source-over';

  /* the veil keeps the words readable: full over the reading column, thin over the margins */
  const veil = clamp01(P.veil);
  if (wide) {
    const side = (veil * 0.22).toFixed(3), mid = Math.min(0.74, veil + 0.18).toFixed(3);
    const f = (x: number) => clamp01(x / W);
    const f1 = f(S.col[0] - 10), f0 = Math.min(f1, f(S.col[0] - 90)), f2 = Math.max(f1, f(S.col[1] - 30)), f3 = Math.max(f2, f(S.col[1] + 14));
    g = c.createLinearGradient(0, 0, W, 0);
    g.addColorStop(0, 'rgba(14,13,17,' + side + ')'); g.addColorStop(f0, 'rgba(14,13,17,' + side + ')'); g.addColorStop(f1, 'rgba(14,13,17,' + mid + ')');
    g.addColorStop(f2, 'rgba(14,13,17,' + mid + ')'); g.addColorStop(f3, 'rgba(14,13,17,' + side + ')'); g.addColorStop(1, 'rgba(14,13,17,' + side + ')');
    c.fillStyle = g;
  } else c.fillStyle = 'rgba(14,13,17,' + Math.min(0.8, veil * 0.9 + 0.36).toFixed(3) + ')';
  c.fillRect(0, 0, W, H);
}

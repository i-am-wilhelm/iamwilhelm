/**
 * IX, the code, then the colour. One eye, drawn to be looked back at: the
 * iris with its own collarette, crypts, furrows and flecks, the pupil, a
 * window caught in it, the white with its corner, and the lids, lashes,
 * and crease of the person it belongs to. Nine people, nine different
 * eyes. They blink, each in their own time, and look about a little.
 *
 * Everything is drawn in a space where the iris has a radius of 100 and
 * sits at the origin. This is the one place on the page with colour in it.
 */
import { C, DISP, L, TAU, clamp01, ease, hash, host, layer, lerp, still, sub, tx } from './pen';
import type { Ctx, Pt, Scene } from './pen';

const EYES = [
  [[160, 98, 40], [110, 62, 24], [52, 28, 12]],
  [[184, 190, 152], [120, 140, 106], [56, 74, 58]],
  [[150, 172, 92], [86, 130, 80], [34, 70, 50]],
  [[150, 190, 222], [80, 130, 182], [28, 58, 100]],
  [[196, 150, 62], [120, 124, 60], [58, 70, 40]],
  [[172, 182, 188], [118, 132, 144], [58, 68, 80]],
  [[226, 162, 60], [182, 112, 30], [90, 50, 14]],
  [[104, 62, 30], [68, 38, 16], [30, 16, 8]],
  [[124, 192, 182], [60, 142, 142], [20, 70, 80]],
];
const WHO = ['MOM', 'THE BARBER', 'COACH', 'YOUR BROTHER', 'YOU', 'NEXT DOOR', 'THE NEW GUY', 'AN OLD FRIEND', 'YOUR KID'];

type Trait = {
  open: number; hood: number; tilt: number; lash: number; nl: number; crow: number; bags: number;
  cr: number; teeth: number; crypts: number; furrows: number; spots: number; limbal: number; light: number; pupil: number;
  ring: number[] | null; ringA: number; white: number[]; arcus?: number;
};
/* who each of them is, as far as an eye says it */
const TR: Trait[] = [
  /* mom: brown, soft lines at the corner */
  { open: 0.92, hood: 20, tilt: -2, lash: 20, nl: 34, crow: 3, bags: 2, cr: 0.46, teeth: 26, crypts: 4, furrows: 3, spots: 1, limbal: 0.4, light: 0.36, pupil: 0.29, ring: [96, 52, 18], ringA: 0.35, white: [244, 238, 228] },
  /* the barber: grey-green under a heavy lid */
  { open: 0.8, hood: 10, tilt: 3, lash: 12, nl: 22, crow: 3, bags: 2, cr: 0.5, teeth: 34, crypts: 9, furrows: 2, spots: 3, limbal: 0.45, light: 0.6, pupil: 0.27, ring: [196, 176, 96], ringA: 0.4, white: [240, 232, 218] },
  /* coach: green with a gold ring */
  { open: 0.9, hood: 15, tilt: -4, lash: 14, nl: 26, crow: 2, bags: 1, cr: 0.44, teeth: 22, crypts: 7, furrows: 4, spots: 2, limbal: 0.5, light: 0.5, pupil: 0.3, ring: [206, 170, 70], ringA: 0.5, white: [245, 240, 232] },
  /* your brother: blue, full of crypts, a pale ring at the pupil */
  { open: 1, hood: 22, tilt: -3, lash: 15, nl: 28, crow: 0, bags: 0, cr: 0.5, teeth: 30, crypts: 14, furrows: 1, spots: 0, limbal: 0.6, light: 0.7, pupil: 0.31, ring: [226, 226, 200], ringA: 0.42, white: [246, 243, 238] },
  /* you: hazel, amber at the centre and green at the rim */
  { open: 1, hood: 24, tilt: -5, lash: 20, nl: 34, crow: 0, bags: 0, cr: 0.52, teeth: 28, crypts: 8, furrows: 3, spots: 2, limbal: 0.5, light: 0.5, pupil: 0.3, ring: [176, 98, 28], ringA: 0.6, white: [246, 242, 235] },
  /* next door: grey, the oldest eye here, a pale arc at the rim */
  { open: 0.86, hood: 12, tilt: 4, lash: 13, nl: 20, crow: 4, bags: 3, cr: 0.48, teeth: 38, crypts: 6, furrows: 2, spots: 1, limbal: 0.2, light: 0.66, pupil: 0.25, ring: [206, 200, 180], ringA: 0.3, white: [238, 231, 216], arcus: 0.4 },
  /* the new guy: amber, wide open */
  { open: 1.04, hood: 26, tilt: -6, lash: 14, nl: 26, crow: 0, bags: 0, cr: 0.42, teeth: 20, crypts: 5, furrows: 4, spots: 0, limbal: 0.55, light: 0.45, pupil: 0.3, ring: [250, 200, 96], ringA: 0.35, white: [246, 242, 236] },
  /* an old friend: nearly black, the furrows showing, laugh lines */
  { open: 0.94, hood: 18, tilt: -2, lash: 18, nl: 30, crow: 3, bags: 1, cr: 0.45, teeth: 24, crypts: 2, furrows: 5, spots: 0, limbal: 0.3, light: 0.28, pupil: 0.29, ring: [40, 20, 8], ringA: 0.4, white: [242, 236, 226] },
  /* your kid: sea green, big and round, long lashes, a dark rim */
  { open: 1.16, hood: 30, tilt: -4, lash: 26, nl: 40, crow: 0, bags: 0, cr: 0.5, teeth: 26, crypts: 10, furrows: 1, spots: 0, limbal: 0.75, light: 0.62, pupil: 0.34, ring: [200, 226, 190], ringA: 0.4, white: [240, 244, 246] },
];

const rgb = (v: number[], a = 1) => 'rgba(' + Math.round(v[0]) + ',' + Math.round(v[1]) + ',' + Math.round(v[2]) + ',' + a + ')';
const mul = (v: number[], k: number) => [v[0] * k, v[1] * k, v[2] * k];

/* ---------- the iris ---------- */
function irisDisc(c: Ctx, i: number) {
  const col = EYES[i], T = TR[i], sd = i * 17 + 3, P = (a: number, r: number): Pt => [r * Math.cos(a), r * Math.sin(a)];
  const g = c.createRadialGradient(0, 0, 26, 0, 0, 100);
  g.addColorStop(0, rgb(col[0])); g.addColorStop(0.5, rgb(col[1])); g.addColorStop(0.9, rgb(col[2])); g.addColorStop(1, rgb(mul(col[2], 0.45)));
  c.fillStyle = g; c.beginPath(); c.arc(0, 0, 100, 0, TAU); c.fill();
  c.save(); c.beginPath(); c.arc(0, 0, 100, 0, TAU); c.clip();
  c.lineCap = 'round'; c.lineJoin = 'round';
  /* the pupillary zone: its own colour, breaking out past the collarette in rays */
  if (T.ring) {
    c.fillStyle = rgb(T.ring, T.ringA); c.beginPath();
    for (let k = 0; k < 72; k++) { const a = (k / 72) * TAU, r = 100 * T.cr * (0.86 + 0.8 * hash(k * 3 + sd) * hash(k * 7 + sd)), p = P(a - 0.055, 27), q = P(a + (hash(k + sd) - 0.5) * 0.05, r), e = P(a + 0.055, 27); c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); c.lineTo(e[0], e[1]); }
    c.fill();
    c.fillStyle = rgb(T.ring, T.ringA * 0.7); c.beginPath(); c.arc(0, 0, 100 * T.cr * 0.84, 0, TAU); c.fill();
  }
  /* the stroma: fibres running out from the pupil, light over dark, none of them straight */
  /* first a fine ground of them, then the ones that can be told apart */
  c.lineWidth = 0.45;
  for (let pass = 0; pass < 2; pass++) {
    c.strokeStyle = pass ? 'rgba(255,246,228,.1)' : 'rgba(18,10,6,.12)'; c.beginPath();
    for (let k = 0; k < 420; k++) { const a = hash(k * 2.3 + sd + pass * 50) * TAU, r0 = 30 + hash(k * 3.1 + sd) * 30, r1 = r0 + 14 + hash(k * 5.7 + sd) * 40, p = P(a, r0), m = P(a + (hash(k + pass) - 0.5) * 0.05, (r0 + r1) / 2), q = P(a + (hash(k * 7 + pass) - 0.5) * 0.03, Math.min(99, r1)); c.moveTo(p[0], p[1]); c.quadraticCurveTo(m[0], m[1], q[0], q[1]); }
    c.stroke();
  }
  const N = 300;
  for (let k = 0; k < N; k++) {
    const a0 = (k / N) * TAU + (hash(k * 1.7 + sd) - 0.5) * 0.05, r0 = 29 + hash(k * 3 + sd) * 12, r1 = 58 + hash(k * 5 + sd) * 41, light = hash(k * 7 + sd) < T.light, wob = (hash(k * 11 + sd) - 0.5) * 0.1, f1 = 2 + hash(k * 23 + sd) * 3;
    c.strokeStyle = light ? 'rgba(255,244,222,' + (0.07 + hash(k * 13 + sd) * 0.2).toFixed(3) + ')' : 'rgba(22,12,6,' + (0.08 + hash(k * 13 + sd) * 0.26).toFixed(3) + ')';
    c.lineWidth = 0.4 + hash(k * 17 + sd) * 1.0; c.beginPath();
    for (let j = 0; j <= 12; j++) { const u = j / 12, p = P(a0 + wob * Math.sin(u * f1 + k) * u + 0.012 * Math.sin(u * 8 + k * 2), lerp(r0, r1, u)); if (!j) c.moveTo(p[0], p[1]); else c.lineTo(p[0], p[1]); }
    c.stroke();
    /* some fibres fork on the way out */
    if (hash(k * 19 + sd) > 0.72) { const p = P(a0 + wob * 0.4, lerp(r0, r1, 0.5)), m = P(a0 + wob * 0.9, lerp(r0, r1, 0.75)), q = P(a0 + wob + (hash(k) - 0.5) * 0.09, r1 * 0.96); c.beginPath(); c.moveTo(p[0], p[1]); c.quadraticCurveTo(m[0], m[1], q[0], q[1]); c.stroke(); }
  }
  /* contraction furrows: broken arcs near the rim, none of them a true circle */
  for (let f = 0; f < T.furrows; f++) {
    const r = 75 + ((f + 0.5) * 20) / T.furrows + (hash(f + sd) - 0.5) * 4;
    let a = hash(f * 3 + sd) * TAU;
    for (let q = 0; q < 5; q++) {
      const span = 0.16 + hash(f * 7 + q + sd) * hash(f * 5 + q + sd) * 0.8, wob = (dr: number) => { c.beginPath(); for (let j = 0; j <= 10; j++) { const u = j / 10, an = a + span * u, p = P(an, r + dr + 1.3 * Math.sin(an * 9 + f * 2) + 0.8 * Math.sin(an * 23 + sd) - 2.6 * Math.sin(u * Math.PI)); if (j) c.lineTo(p[0], p[1]); else c.moveTo(p[0], p[1]); } c.stroke(); };
      c.strokeStyle = 'rgba(12,7,4,' + (0.08 + hash(f * 13 + q + sd) * 0.09).toFixed(2) + ')'; c.lineWidth = 0.8 + hash(f * 17 + q + sd) * 0.8; wob(0);
      c.strokeStyle = 'rgba(255,242,218,.055)'; c.lineWidth = 0.8; wob(1.9);
      a += span + 0.35 + hash(f * 11 + q + sd) * 0.9;
    }
  }
  /* crypts: small pits where the front layer is missing, most of them just outside the collarette */
  for (let k = 0; k < T.crypts; k++) {
    const a = ((k + hash(k * 5 + sd) * 0.8) / T.crypts) * TAU, r = 100 * (T.cr + 0.05 + hash(k * 9 + sd) * 0.2), len = 6 + hash(k * 3 + sd) * 9, wid = 2.4 + hash(k * 13 + sd) * 3.2;
    const p0 = P(a, r - len), p1 = P(a, r + len), s0 = P(a + wid / r, r), s1 = P(a - wid / r, r);
    c.beginPath(); c.moveTo(p0[0], p0[1]); c.quadraticCurveTo(s0[0], s0[1], p1[0], p1[1]); c.quadraticCurveTo(s1[0], s1[1], p0[0], p0[1]); c.closePath();
    c.fillStyle = rgb(mul(col[2], 0.3), 0.78); c.fill();
    c.strokeStyle = 'rgba(255,244,222,.34)'; c.lineWidth = 0.8; c.beginPath(); c.moveTo(p0[0], p0[1]); c.quadraticCurveTo(s0[0], s0[1], p1[0], p1[1]); c.stroke();
  }
  /* the collarette: an irregular zig-zag where the two zones meet, a thick fibre running out from each point of it */
  {
    const base = (an: number) => 100 * (T.cr + 0.03 * Math.sin(an * 3 + sd) + 0.018 * Math.sin(an * 7 + sd * 2));
    const zz: Pt[] = []; let an = hash(sd) * 0.2, k = 0;
    while (an < TAU - 0.03) { const amp = 2.9 * (0.3 + 1.2 * hash(k * 3 + sd * 5)); zz.push([an, base(an) + (k % 2 ? -amp * 0.8 : amp)]); an += (TAU / (T.teeth * 2)) * (0.4 + 1.2 * hash(k * 7 + sd * 3)); k++; }
    if (zz.length % 2) zz.pop();
    /* each side of each tooth is its own soft, slightly bent stroke; some are missing, so it never closes into an outline */
    const line = (dr: number, col: string, al: number, w: number) => { zz.forEach((z, j) => { const h = hash(j * 21 + sd * 7); if (h > 0.8) return; const y = zz[(j + 1) % zz.length], a1 = y[0] < z[0] ? y[0] + TAU : y[0], p = P(z[0], z[1] + dr), q = P(a1, y[1] + dr), m = P((z[0] + a1) / 2 + (hash(j * 5 + sd) - 0.5) * 0.02, (z[1] + y[1]) / 2 + dr + (hash(j * 9 + sd) - 0.5) * 2.4); c.strokeStyle = col + (al * (0.35 + h)).toFixed(3) + ')'; c.lineWidth = w * (0.6 + hash(j * 3 + sd) * 0.8); c.beginPath(); c.moveTo(p[0], p[1]); c.quadraticCurveTo(m[0], m[1], q[0], q[1]); c.stroke(); }); };
    line(2.1, 'rgba(18,10,5,', 0.2, 1.7);
    zz.forEach((z, j) => {
      if (j % 2) return;
      const h1 = hash(j * 5 + sd), len = 8 + h1 * h1 * 46, wob = (hash(j * 11 + sd) - 0.5) * 0.14, al = 0.08 + hash(j * 13 + sd) * 0.17, w = 0.7 + hash(j * 9 + sd) * 1.3;
      /* drawn twice, the second time only its root, so it thins as it goes out */
      [1, 0.45].forEach((part, pass) => {
        c.strokeStyle = 'rgba(255,244,222,' + al.toFixed(3) + ')'; c.lineWidth = pass ? w * 0.9 : w * 0.55; c.beginPath();
        for (let q = 0; q <= 8; q++) { const u = (q / 8) * part, p = P(z[0] + wob * u * u + 0.012 * Math.sin(u * 7 + j), Math.min(98, z[1] + len * u)); if (q) c.lineTo(p[0], p[1]); else c.moveTo(p[0], p[1]); }
        c.stroke();
      });
      /* and a short dark cleft beside some of them */
      if (hash(j * 17 + sd) > 0.55) { const p = P(z[0] + 0.03, z[1] + 2), q = P(z[0] + 0.03 + wob * 0.4, z[1] + len * 0.5); c.strokeStyle = 'rgba(16,9,5,.2)'; c.lineWidth = 0.9; c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); c.stroke(); }
    });
    line(0, 'rgba(255,246,226,', 0.3, 1);
    /* the pleats of the pupillary zone running in from it */
    c.strokeStyle = 'rgba(255,246,226,.2)'; c.lineWidth = 0.7; c.beginPath();
    zz.forEach((z, j) => { const p = P(z[0], z[1] - 1.5), q = P(z[0] + (hash(j + sd) - 0.5) * 0.03, 31 + hash(j * 3 + sd) * (z[1] - 38)); c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); });
    c.stroke();
  }
  /* flecks of pigment */
  for (let k = 0; k < T.spots; k++) { const p = P(hash(k * 31 + sd) * TAU, 52 + hash(k * 37 + sd) * 32); c.fillStyle = 'rgba(74,40,14,.72)'; c.beginPath(); c.ellipse(p[0], p[1], 2.6 + hash(k + sd) * 3.4, 2 + hash(k * 3 + sd) * 2.4, hash(k * 5) * 3, 0, TAU); c.fill(); }
  /* the dark rim, and in an old eye the pale arc inside it */
  const g2 = c.createRadialGradient(0, 0, 80, 0, 0, 100); g2.addColorStop(0, 'rgba(8,6,6,0)'); g2.addColorStop(1, 'rgba(8,6,6,' + T.limbal + ')');
  c.fillStyle = g2; c.beginPath(); c.arc(0, 0, 100, 0, TAU); c.fill();
  const g3 = c.createRadialGradient(0, 0, 87, 0, 0, 100); g3.addColorStop(0, 'rgba(10,8,10,0)'); g3.addColorStop(0.7, 'rgba(10,8,10,' + (0.2 + T.limbal * 0.3).toFixed(2) + ')'); g3.addColorStop(1, 'rgba(10,8,10,' + (0.3 + T.limbal * 0.45).toFixed(2) + ')');
  c.fillStyle = g3; c.beginPath(); c.arc(0, 0, 100, 0, TAU); c.fill();
  if (T.arcus) { c.strokeStyle = 'rgba(224,228,236,' + T.arcus + ')'; c.lineWidth = 6; c.beginPath(); c.arc(0, 0, 93, Math.PI * 1.05, Math.PI * 1.95); c.stroke(); c.lineWidth = 4; c.beginPath(); c.arc(0, 0, 94, Math.PI * 0.15, Math.PI * 0.85); c.stroke(); }
  /* the ruff at the pupil's edge */
  c.strokeStyle = 'rgba(16,8,4,.62)'; c.lineWidth = 1.5; c.beginPath();
  for (let k = 0; k < 46; k++) { const a = (k / 46) * TAU, p = P(a, 24), q = P(a + 0.03, 30 + hash(k + sd) * 4); c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); }
  c.stroke();
  c.restore();
}

/** The whole ball of the eye as the lids would show it: the white, its vessels, the pink corner, the iris. */
function ball(c: Ctx, i: number) {
  const T = TR[i], w = T.white;
  const g = c.createRadialGradient(-10, -10, 50, 0, 0, 195);
  g.addColorStop(0, rgb(w)); g.addColorStop(0.6, rgb(mul(w, 0.95))); g.addColorStop(1, rgb(mul(w, 0.7)));
  c.fillStyle = g; c.fillRect(-176, -136, 352, 272);
  c.lineCap = 'round';
  for (let k = 0; k < 8; k++) {
    const left = k % 2 === 0, x0 = left ? -156 : 142, y0 = -44 + hash(k * 3 + i) * 104, len = 22 + hash(k * 5 + i) * 30, dir = left ? 1 : -1, dy = (hash(k * 9 + i) - 0.5) * 22;
    c.strokeStyle = 'rgba(176,70,58,' + (0.1 + hash(k + i) * 0.14).toFixed(2) + ')'; c.lineWidth = 0.5 + hash(k * 7 + i) * 0.5; c.beginPath(); c.moveTo(x0, y0);
    c.bezierCurveTo(x0 + dir * len * 0.3, y0 + 6 * Math.sin(k), x0 + dir * len * 0.6, y0 + dy - 5 * Math.cos(k), x0 + dir * len, y0 + dy);
    c.stroke();
    if (k % 3 === 0) { c.beginPath(); c.moveTo(x0 + dir * len * 0.55, y0 + dy * 0.5); c.quadraticCurveTo(x0 + dir * len * 0.8, y0 + dy * 0.5 + 8, x0 + dir * len * 1.05, y0 + dy + 12); c.stroke(); }
  }
  /* the corner by the nose */
  const cg = c.createRadialGradient(-141, 10, 2, -141, 12, 22); cg.addColorStop(0, 'rgb(226,158,146)'); cg.addColorStop(1, 'rgba(206,130,120,0)');
  c.fillStyle = cg; c.fillRect(-176, -20, 60, 60);
  c.fillStyle = 'rgba(255,240,232,.7)'; c.beginPath(); c.arc(-138, 6, 2.2, 0, TAU); c.fill();
  c.strokeStyle = 'rgba(150,90,80,.35)'; c.lineWidth = 1; c.beginPath(); c.arc(-150, 12, 26, -0.9, 0.8); c.stroke();
  irisDisc(c, i);
  /* light through the cornea: it pools on the side away from the window */
  const sg = c.createRadialGradient(34, 40, 4, 30, 36, 62); sg.addColorStop(0, 'rgba(255,250,236,.22)'); sg.addColorStop(1, 'rgba(255,250,236,0)');
  c.fillStyle = sg; c.beginPath(); c.arc(0, 0, 98, 0, TAU); c.fill();
  const tg = c.createLinearGradient(0, -100, 0, -20); tg.addColorStop(0, 'rgba(14,10,8,.42)'); tg.addColorStop(1, 'rgba(14,10,8,0)');
  c.fillStyle = tg; c.beginPath(); c.arc(0, 0, 100, 0, TAU); c.fill();
  const lg = c.createRadialGradient(0, 0, 95, 0, 0, 105); lg.addColorStop(0, 'rgba(20,16,14,0)'); lg.addColorStop(0.5, 'rgba(20,16,14,.3)'); lg.addColorStop(1, 'rgba(20,16,14,0)');
  c.fillStyle = lg; c.beginPath(); c.arc(0, 0, 105, 0, TAU); c.fill();
}

/* ---------- the lids ---------- */
type Lids = { a: Pt; b: Pt; u1: Pt; u2: Pt; l1: Pt; l2: Pt };
function lids(T: Trait, bl: number): Lids {
  const up = 16 * bl, l1: Pt = [70, 118 + (T.open - 1) * 20 - up], l2: Pt = [-80, 122 + (T.open - 1) * 20 - up];
  return { a: [-152, 14], b: [138, -8 + T.tilt], u1: [lerp(-85, l2[0], bl), lerp(-112 * T.open, l2[1], bl)], u2: [lerp(70, l1[0], bl), lerp(-118 * T.open, l1[1], bl)], l1, l2 };
}
function bez(p0: Pt, p1: Pt, p2: Pt, p3: Pt, t: number): number[] {
  const m = 1 - t, a = m * m * m, b = 3 * m * m * t, d = 3 * m * t * t, e = t * t * t;
  return [a * p0[0] + b * p1[0] + d * p2[0] + e * p3[0], a * p0[1] + b * p1[1] + d * p2[1] + e * p3[1],
    3 * m * m * (p1[0] - p0[0]) + 6 * m * t * (p2[0] - p1[0]) + 3 * t * t * (p3[0] - p2[0]), 3 * m * m * (p1[1] - p0[1]) + 6 * m * t * (p2[1] - p1[1]) + 3 * t * t * (p3[1] - p2[1])];
}

export type EyeOpt = { up?: number; cache?: string; bare?: boolean };
/**
 * One person's eye, in the space where the iris is 100 across its radius.
 * `bl` is the blink, 0 open to 1 shut. `bare` leaves the lids off and
 * shows the iris alone, whole.
 */
export function drawEye(c: Ctx, i: number, bl: number, t: number, o: EyeOpt = {}) {
  const T = TR[i], Ld = lids(T, bl), INK = C('ink'), A = c.globalAlpha;
  /* a glance: a small jump to somewhere new every few seconds */
  let gx = 0, gy = 0;
  if (!still) {
    const per = 2.6 + hash(i * 3) * 1.6, n = Math.floor((t + i * 1.3) / per), u = (t + i * 1.3) / per - n, e = ease(clamp01(u / 0.05));
    gx = lerp((hash(n * 3 + i) - 0.5) * 12, (hash(n * 3 + 3 + i) - 0.5) * 12, e); gy = lerp((hash(n * 5 + i) - 0.5) * 6, (hash(n * 5 + 5 + i) - 0.5) * 6, e);
  }
  const almond = new Path2D();
  almond.moveTo(Ld.a[0], Ld.a[1]); almond.bezierCurveTo(Ld.u1[0], Ld.u1[1], Ld.u2[0], Ld.u2[1], Ld.b[0], Ld.b[1]); almond.bezierCurveTo(Ld.l1[0], Ld.l1[1], Ld.l2[0], Ld.l2[1], Ld.a[0], Ld.a[1]); almond.closePath();
  const upper = new Path2D(); upper.moveTo(Ld.a[0], Ld.a[1]); upper.bezierCurveTo(Ld.u1[0], Ld.u1[1], Ld.u2[0], Ld.u2[1], Ld.b[0], Ld.b[1]);
  c.save();
  if (o.bare) { c.beginPath(); c.arc(0, 0, 100, 0, TAU); c.clip(); gx = gy = 0; } else c.clip(almond);
  if (bl < 0.985) {
  c.save(); c.translate(gx, gy);
  layer(c, (o.cache || 'eye.ball') + i, 'c', [-176, -136, 352, 272], (g) => ball(g, i), o.up || 1);
  /* the pupil, never quite still */
  const pr = 100 * T.pupil * (1 + (still ? 0 : 0.07 * Math.sin(t * 0.9 + i * 2.3)));
  c.fillStyle = 'rgb(9,8,8)'; c.beginPath(); c.arc(0, 0, pr, 0, TAU); c.fill();
  c.restore();
  /* a window caught in the cornea, and its faint second image */
  c.save(); c.translate(gx * 0.4 - 36, gy * 0.4 - 42); c.transform(1, 0.1, -0.16, 1, 0, 0);
  c.fillStyle = 'rgba(255,255,255,.16)'; c.beginPath(); c.ellipse(0, 0, 21, 25, 0, 0, TAU); c.fill();
  c.fillStyle = 'rgba(255,255,255,.88)';
  [[-11, -14, 9.5, 11], [1.5, -14, 9.5, 11], [-11, 0, 9.5, 14], [1.5, 0, 9.5, 14]].forEach((q) => { c.beginPath(); if (c.roundRect) c.roundRect(q[0], q[1], q[2], q[3], 2); else c.rect(q[0], q[1], q[2], q[3]); c.fill(); });
  c.restore();
  c.fillStyle = 'rgba(255,255,255,.3)'; c.beginPath(); c.ellipse(gx * 0.4 + 34, gy * 0.4 + 40, 9, 6, -0.5, 0, TAU); c.fill();
  if (!o.bare) {
    /* the shadow the upper lid and its lashes throw on the ball */
    c.lineCap = 'round'; c.strokeStyle = 'rgba(24,16,12,.075)'; [52, 40, 29, 19, 11, 6].forEach((w) => { c.lineWidth = w; c.stroke(upper); });
    /* a deeper shade where it lies across the top of the iris */
    c.save(); c.beginPath(); c.arc(gx, gy, 100, 0, TAU); c.clip(); c.strokeStyle = 'rgba(16,10,8,.085)'; [104, 74, 46].forEach((w) => { c.lineWidth = w; c.stroke(upper); }); c.restore();
    /* and the wet line along the lower lid */
    c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 2.2; c.beginPath(); c.moveTo(Ld.b[0] - 30, Ld.b[1] + 22); c.bezierCurveTo(Ld.l1[0], Ld.l1[1] - 4.5, Ld.l2[0], Ld.l2[1] - 4.5, Ld.a[0] + 34, Ld.a[1] + 20); c.stroke();
  }
  }
  c.restore();
  if (o.bare) { c.strokeStyle = INK; c.lineWidth = 1.2; c.beginPath(); c.arc(0, 0, 100, 0, TAU); c.stroke(); return; }

  c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = INK;
  /* the lid margins */
  c.lineWidth = 4.4; c.stroke(upper);
  c.lineWidth = 1.7; c.beginPath(); c.moveTo(Ld.b[0], Ld.b[1]); c.bezierCurveTo(Ld.l1[0], Ld.l1[1], Ld.l2[0], Ld.l2[1], Ld.a[0], Ld.a[1]); c.stroke();
  c.globalAlpha = A * 0.5; c.lineWidth = 1; c.beginPath(); c.moveTo(Ld.b[0] - 12, Ld.b[1] + 12); c.bezierCurveTo(Ld.l1[0], Ld.l1[1] + 9, Ld.l2[0], Ld.l2[1] + 9, Ld.a[0] + 18, Ld.a[1] + 12); c.stroke();
  /* the crease above stays where it is; the lid comes down from under it */
  const hd = T.hood, O = lids(T, 0);
  c.globalAlpha = A * 0.85; c.lineWidth = 1.7; c.beginPath(); c.moveTo(Ld.a[0] + 14, Ld.a[1] - 16); c.bezierCurveTo(-85, O.u1[1] - hd - 10 + 14 * bl, 70, O.u2[1] - hd - 8 + 14 * bl, Ld.b[0] + 8, Ld.b[1] - 10 - hd * 0.3); c.stroke();
  if (bl > 0.03) {
    /* the skin of the lid: a tone over it, and the lines that turn it round the ball */
    const sk = new Path2D(); sk.moveTo(O.a[0], O.a[1]); sk.bezierCurveTo(O.u1[0], O.u1[1], O.u2[0], O.u2[1], O.b[0], O.b[1]); sk.bezierCurveTo(Ld.u2[0], Ld.u2[1], Ld.u1[0], Ld.u1[1], Ld.a[0], Ld.a[1]); sk.closePath();
    c.globalAlpha = A * 0.05; c.fillStyle = INK; c.fill(sk);
    c.lineWidth = 1.1;
    [0.3, 0.62].forEach((u, j) => { c.globalAlpha = A * bl * (0.34 - j * 0.1); c.beginPath(); c.moveTo(Ld.a[0] + 26 + j * 10, lerp(O.a[1], Ld.a[1], u) - 4 + 6 * j); c.bezierCurveTo(lerp(O.u1[0], Ld.u1[0], u), lerp(O.u1[1], Ld.u1[1], u), lerp(O.u2[0], Ld.u2[0], u), lerp(O.u2[1], Ld.u2[1], u), Ld.b[0] - 24 - j * 10, lerp(O.b[1], Ld.b[1], u) - 2 + 6 * j); c.stroke(); });
    c.globalAlpha = A; c.lineWidth = 4.4; c.stroke(upper);
  }
  /* lashes: each one a tapered hair, curling up and outward from the upper lid, in loose clumps */
  c.globalAlpha = A; c.fillStyle = INK; c.beginPath();
  const hair = (x: number, y: number, ang: number, len: number, w: number, curl: number) => {
    const dx = Math.cos(ang), dy = Math.sin(ang), nx = -dy, ny = dx, tx1 = x + dx * len, ty1 = y + dy * len, mx = x + dx * len * 0.5 + nx * curl * len, my = y + dy * len * 0.5 + ny * curl * len;
    c.moveTo(x - nx * w, y - ny * w); c.quadraticCurveTo(mx - nx * w * 0.6, my - ny * w * 0.6, tx1, ty1); c.quadraticCurveTo(mx + nx * w * 0.6, my + ny * w * 0.6, x + nx * w, y + ny * w); c.closePath();
  };
  const nu = Math.round(T.nl * 1.5);
  for (let k = 0; k < nu; k++) {
    const u = 0.1 + (0.89 * (k + hash(k * 3 + i) * 0.8)) / nu, p = bez(Ld.a, Ld.u1, Ld.u2, Ld.b, u), d = Math.hypot(p[2], p[3]) || 1;
    let ang = Math.atan2(-p[2] / d, p[3] / d) + (u - 0.34) * 1.35 + (hash(k * 7 + i) - 0.5) * 0.3 + 0.16 * Math.sin(k * 2.1);
    ang = lerp(ang, Math.PI / 2 + (u - 0.4) * -0.9, bl);
    const len = T.lash * (0.5 + 0.85 * Math.sin(Math.PI * Math.min(1, u * 1.06))) * (0.7 + hash(k * 11 + i) * 0.55);
    hair(p[0], p[1], ang, len, 1.15, (u < 0.34 ? -0.16 : 0.16) * (1 - bl));
  }
  const nlow = Math.round(T.nl * 0.5);
  for (let k = 0; k < nlow; k++) {
    const u = 0.06 + (0.6 * (k + hash(k * 5 + i) * 0.7)) / nlow, p = bez(Ld.b, Ld.l1, Ld.l2, Ld.a, u), len = T.lash * 0.34 * (0.6 + hash(k * 13 + i) * 0.6) * (1 - u * 0.6), ang = Math.PI / 2 - (0.42 - u) * 1.5 + (hash(k * 3 + i) - 0.5) * 0.3;
    hair(p[0], p[1] + 2.5, ang, len, 0.7, -0.14);
  }
  c.fill();
  /* what the years have drawn: lines under the eye and at its outer corner */
  c.lineWidth = 1.1;
  for (let k = 0; k < T.bags; k++) { c.globalAlpha = A * (0.5 - k * 0.1); c.beginPath(); c.moveTo(-112 + k * 10, 66 + k * 13); c.quadraticCurveTo(0, 150 + k * 17, 116 - k * 8, 56 + k * 13); c.stroke(); }
  c.globalAlpha = A * 0.6;
  for (let k = 0; k < T.crow; k++) { const a = -0.5 + (k / Math.max(1, T.crow - 1)) * 1.0 + (T.crow === 1 ? 0.5 : 0), x0 = Ld.b[0] + 12, y0 = Ld.b[1] + (k - (T.crow - 1) / 2) * 7, len = 24 + hash(k + i) * 16; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(x0 + Math.cos(a) * len * 0.5, y0 + Math.sin(a) * len * 0.5 - 3, x0 + Math.cos(a) * len, y0 + Math.sin(a) * len); c.stroke(); }
  c.globalAlpha = A;
}

/** When this eye blinks: 0 open, 1 shut. Each has its own interval. */
function blink(i: number, t: number) {
  if (still || t < 0) return 0;
  const per = 4.6 + hash(i * 7 + 1) * 4.4, u = (t + hash(i * 3 + 2) * per) % per;
  return u < 0.07 ? ease(u / 0.07) : u < 0.21 ? 1 - ease((u - 0.07) / 0.14) : 0;
}

function irisCode(c: Ctx, x: number, y: number, r0: number, r1: number, nr: number, ns: number, seed: number) {
  const th = (r1 - r0) / nr;
  c.save(); c.lineCap = 'butt'; c.lineWidth = Math.max(1, th - 3); c.strokeStyle = C('ink');
  for (let i = 0; i < nr; i++) for (let j = 0; j < ns; j++) if (hash(i * 97 + j * 13 + seed) > 0.5) { c.beginPath(); c.arc(x, y, r0 + th * (i + 0.5), (j / ns) * TAU + 0.012, ((j + 1) / ns) * TAU - 0.012); c.stroke(); }
  c.restore();
}

const GRID = (i: number): Pt => [184 + (i % 3) * 320, 170 + Math.floor(i / 3) * 302];

export function eyes(c: Ctx, s: Scene, t: number) {
  /* nobody blinks in the first seconds after they arrive: they are being looked at */
  const st = s as unknown as { t2?: number; t3?: number };
  if (s.at(2) < 0.5) st.t2 = undefined; else if (st.t2 == null) st.t2 = t;
  if (s.at(3) < 0.5) st.t3 = undefined; else if (st.t3 == null) st.t3 = t;
  const tb = t - Math.max(st.t2 ?? 1e9, st.t3 ?? -1e9) - 6;
  const k2 = s.at(2), k3 = s.at(3), cx = lerp(516, GRID(4)[0], k3), cy = lerp(450, GRID(4)[1], k3), R = lerp(296, 90, k3);
  /* the other eight, each arriving in its own time */
  if (k3 > 0.01) {
    for (let i = 0; i < 9; i++) {
      if (i === 4) continue;
      const a = ease(sub(s.k[3], 0.2 + hash(i) * 0.3, 0.75 + hash(i) * 0.25)); if (a <= 0.01) continue;
      const g = GRID(i);
      c.save(); c.globalAlpha = a; c.translate(g[0], g[1]); c.scale(0.9 * (0.85 + 0.15 * a), 0.9 * (0.85 + 0.15 * a));
      drawEye(c, i, blink(i, tb), t);
      c.restore();
    }
  }
  /* what the reader keeps: rings of code, a hand going round them */
  if (k2 < 0.995) {
    const sa = still ? -0.6 : t * 1.1;
    c.save(); c.globalAlpha = 1 - k2;
    c.strokeStyle = C('ink'); c.lineWidth = 3; c.beginPath(); c.arc(cx, cy, R, 0, TAU); c.stroke();
    irisCode(c, cx, cy, R * 0.34, R * 0.96, 7, 56, 5);
    c.fillStyle = C('ink'); c.beginPath(); c.arc(cx, cy, R * 0.3, 0, TAU); c.fill();
    c.strokeStyle = C('acc'); c.lineWidth = 4; L(c, cx + R * 0.3 * Math.cos(sa), cy + R * 0.3 * Math.sin(sa), cx + R * Math.cos(sa), cy + R * Math.sin(sa));
    tx(c, 'CODE 0110 1001 1101 0010 1011', 500, 872, 30, C('ink'), { a: 'center', w: 700 });
    c.restore();
  }
  /* and what it was a reading of: the colour comes out from the pupil, then the lids close round it */
  if (k2 > 0.01) {
    const rev = ease(sub(s.k[2], 0, 0.7)), lidA = ease(sub(s.k[2], 0.45, 1)), up = 296 / R;
    c.save(); c.translate(cx, cy); c.scale(R / 100, R / 100);
    if (lidA < 0.99) { c.save(); c.globalAlpha = 1 - lidA; c.beginPath(); c.arc(0, 0, 30 + 70 * rev + 0.5, 0, TAU); c.clip(); drawEye(c, 4, 0, t, { bare: true, up }); c.restore(); }
    if (lidA > 0.01) { c.globalAlpha = lidA; drawEye(c, 4, blink(4, tb), t, { up }); }
    c.restore();
    if (k3 < 0.99) { c.globalAlpha = k2 * (1 - k3); tx(c, 'HAZEL', 500, 922, 116, C('ink'), { f: DISP, w: 800, a: 'center' }); c.globalAlpha = 1; }
  }
  const k4 = s.at(4);
  if (k4 > 0.01) {
    for (let i = 0; i < 9; i++) { const g = GRID(i); c.globalAlpha = ease(sub(s.k[4], i * 0.07, 0.4 + i * 0.07)); tx(c, WHO[i], g[0] - 4, g[1] + 142, 24, i === 4 ? C('acc') : C('ink'), { a: 'center', w: 700 }); }
    c.globalAlpha = 1;
  }
}

/** The coda: one eye that is somebody else's every time it opens. */
export function mountCoda() {
  host.coda = (c, w, h, t) => {
    const phone = w < 700, R = phone ? w * 0.3 : Math.min(w * 0.15, 215), x = phone ? w * 0.53 : Math.max(w * 0.68, w - R * 2), y = Math.min(h * 0.5, R * 2 + 70);
    const per = 4.4, n = Math.floor(t / per), u = t / per - n;
    const who = still ? 4 : (4 + n) % 9, bl = still ? 0 : u > 0.955 ? ease((u - 0.955) / 0.045) : u < 0.06 ? 1 - ease(u / 0.06) : 0;
    c.save(); c.translate(x, y); c.scale(R / 100, R / 100); c.lineJoin = 'round';
    drawEye(c, who, bl, t, { cache: 'coda.ball' });
    c.restore();
  };
}

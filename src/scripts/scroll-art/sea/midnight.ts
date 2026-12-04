/**
 * The midnight zone, lit only by its animals. Each is drawn twice over:
 * the light it makes, which is always there, and its body, which is black
 * or red in black water and shows only as far as some light falls on it:
 * its own, the reader's tap, or the diver's lamp.
 *
 * The anglerfish (Melanocetus): a black globe that is mostly mouth, needle
 * teeth, a pinhead eye, and the rod on her brow with its lit bulb.
 * The comb jelly: a glass egg with eight rows of combs that break light
 * into colours as they beat, two long tentacles behind.
 * Atolla: the crown jelly, a dome inside a deep groove, a ring of lappets,
 * one tentacle far longer than the rest; touched, it runs a wheel of blue
 * light round its rim.
 * The dragonfish: a long black body, fangs, a lit barbel under the chin,
 * and under the eye the red lamp that only it can see by.
 * The vampire squid: two fins like ears, a cloak of web between its arms
 * with soft spines down the inside, a lamp at each arm tip.
 */
import { TAU, clamp01, hash, lerp, smooth } from '../kit';
import { BIO, col, curve, glow, hull, light, lin, mark, plate, poly, reach, seen, spine, spot } from './stage';
import type { Pt, Stage } from './stage';
import { lamp } from './twilight';
import type { Part } from './mount';

/* ---- the anglerfish ----------------------------------------------------- */

function angler(S: Stage, x: number, y: number, L: number, a: number) {
  const { c, t } = S;
  const bob = Math.sin(t * 0.7) * L * 0.02, gape = 0.5 + 0.5 * Math.sin(t * 0.45);
  const ex = -0.64 * L + Math.sin(t * 0.9) * L * 0.02, ey = -0.5 * L + Math.cos(t * 1.3) * L * 0.015;
  const lit = clamp01(light(S, x, y) * 1.3), pulse = 0.75 + 0.25 * Math.sin(t * 2.1);
  c.save(); c.translate(x, y + bob); c.globalAlpha = a;
  const jy = (0.1 + gape * 0.05) * L;
  const body = curve([[-0.5 * L, -0.1 * L], [-0.42 * L, -0.26 * L], [-0.22 * L, -0.38 * L], [0.04 * L, -0.37 * L], [0.26 * L, -0.25 * L], [0.4 * L, -0.1 * L], [0.42 * L, 0], [0.4 * L, 0.08 * L], [0.22 * L, 0.3 * L], [0, 0.4 * L], [-0.22 * L, 0.41 * L], [-0.43 * L, 0.3 * L + jy * 0.3], [-0.57 * L, jy], [-0.4 * L, jy - 0.01 * L], [-0.2 * L, 0], [-0.37 * L, -0.07 * L]], true, 0.13);
  /* the fins: tail fan, a small dorsal and anal set far back, a paddle on the flank */
  const fan = (ox: number, oy: number, a0: number, a1: number, len: number, n: number, al: number) => {
    c.strokeStyle = col('150,190,214', al); c.lineWidth = 1; c.beginPath();
    for (let i = 0; i < n; i++) { const an = lerp(a0, a1, i / (n - 1)) + Math.sin(t * 1.6 + i * 0.4) * 0.06; c.moveTo(ox, oy); c.lineTo(ox + Math.cos(an) * len, oy + Math.sin(an) * len); }
    c.stroke();
    c.fillStyle = col('20,40,56', al * 1.4); c.beginPath(); c.moveTo(ox, oy); c.arc(ox, oy, len * 0.94, a0, a1); c.closePath(); c.fill();
  };
  const fa = 0.2 + 0.6 * lit;
  fan(0.38 * L, -0.01 * L, -0.62, 0.62, 0.26 * L, 9, fa); fan(0.2 * L, -0.27 * L, -1.25, -0.5, 0.15 * L, 5, fa); fan(0.2 * L, 0.3 * L, 0.5, 1.2, 0.14 * L, 5, fa);
  /* the black of her, the little of her that any light finds, and the face her own lamp shows */
  c.fillStyle = 'rgb(2,6,10)'; c.fill(body);
  c.save(); c.clip(body);
  if (lit > 0.02) { c.fillStyle = lin(c, 0, -0.4 * L, 0, 0.42 * L, [[0, col('70,84,100', 0.95 * lit)], [0.55, col('30,40,52', 0.9 * lit)], [1, col('10,16,22', 0.9 * lit)]]); c.fillRect(-0.6 * L, -0.42 * L, 1.1 * L, 0.9 * L); }
  glow(c, ex, ey, 1.0 * L, '120,200,255', 0.85 * pulse);
  /* the skin: small thorns, where the light lets them show */
  c.fillStyle = col('170,210,230', 0.25 + 0.4 * lit);
  for (let i = 0; i < 46; i++) { const px = (-0.36 + hash(i * 1.7) * 0.7) * L, py = (-0.3 + hash(i * 3.9) * 0.62) * L; if (Math.hypot(px - ex, py - ey) < 0.7 * L || lit > 0.3) c.fillRect(px, py, 1.3, 1.3); }
  /* the inside of the mouth */
  c.fillStyle = 'rgba(0,0,0,.85)'; c.fill(poly([[-0.52 * L, -0.07 * L], [-0.2 * L, 0], [-0.55 * L, jy - 0.015 * L], [-0.4 * L, jy], [-0.36 * L, -0.06 * L]]));
  c.restore();
  c.strokeStyle = col('150,200,230', 0.16 + 0.7 * lit); c.lineWidth = 1.2; c.lineJoin = 'round'; c.stroke(body);
  /* the brow and the upper jaw catch her own light always */
  c.strokeStyle = col('190,230,255', 0.75 * pulse); c.lineWidth = 1.5; c.lineCap = 'round'; c.beginPath(); c.moveTo(-0.28 * L, -0.37 * L); c.quadraticCurveTo(-0.44 * L, -0.26 * L, -0.5 * L, -0.1 * L); c.stroke();
  /* the teeth: long, thin, curved in, uneven; longer in the lower jaw */
  c.strokeStyle = col('226,244,255', 0.6 * pulse + 0.4 * lit); c.lineWidth = 1.1; c.beginPath();
  for (let i = 0; i < 11; i++) {
    const f = i / 10, ux = lerp(-0.5, -0.24, f) * L, uy = lerp(-0.095, -0.012, f) * L, len = (0.05 + 0.1 * hash(i * 2.3)) * L * (1 - f * 0.5);
    c.moveTo(ux, uy); c.quadraticCurveTo(ux + 0.012 * L, uy + len * 0.6, ux + 0.03 * L, uy + len);
    const lx = lerp(-0.56, -0.25, f) * L, ly = lerp(jy, 0.02 * L, f), l2 = (0.07 + 0.13 * hash(i * 5.1)) * L * (1 - f * 0.55);
    c.moveTo(lx, ly); c.quadraticCurveTo(lx + 0.015 * L, ly - l2 * 0.6, lx + 0.04 * L, ly - l2);
  }
  c.stroke();
  /* the pinhead eye */
  c.fillStyle = col('200,236,255', 0.9); c.beginPath(); c.arc(-0.33 * L, -0.2 * L, 0.02 * L, 0, TAU); c.fill();
  c.fillStyle = '#000'; c.beginPath(); c.arc(-0.333 * L, -0.2 * L, 0.011 * L, 0, TAU); c.fill();
  /* the rod and its bulb */
  c.strokeStyle = col('170,220,250', 0.8); c.lineWidth = 1.4; c.beginPath(); c.moveTo(-0.38 * L, -0.3 * L); c.bezierCurveTo(-0.4 * L, -0.52 * L, -0.56 * L, -0.62 * L, ex, ey); c.stroke();
  glow(c, ex, ey, 0.34 * L, '130,206,255', 0.5 * pulse);
  c.fillStyle = col('236,250,255', 1); c.beginPath(); c.ellipse(ex, ey, 0.032 * L, 0.04 * L, 0.3, 0, TAU); c.fill();
  c.strokeStyle = col('200,240,255', 0.8); c.lineWidth = 0.8; c.beginPath();
  for (let i = 0; i < 3; i++) { c.moveTo(ex, ey + 0.03 * L); c.quadraticCurveTo(ex + (i - 1) * 0.03 * L, ey + 0.07 * L, ex + (i - 1) * 0.045 * L + Math.sin(t * 2 + i) * 2, ey + 0.1 * L); }
  c.stroke();
  c.restore();
}

/* ---- the comb jelly ----------------------------------------------------- */

function comb(S: Stage, x: number, y: number, R: number, a: number) {
  const { c, t } = S, lit = clamp01(0.55 + light(S, x, y));
  c.save(); c.translate(x, y + Math.sin(t * 0.5) * R * 0.08); c.rotate(-0.35 + Math.sin(t * 0.3) * 0.08); c.globalAlpha = a;
  const rx = R * 0.62, ry = R;
  /* the two tentacles, long, with their side threads, trailing from the sheaths */
  c.strokeStyle = col('190,230,250', 0.4 * lit); c.lineWidth = 0.8; c.lineCap = 'round';
  for (const sd of [-1, 1]) {
    c.beginPath(); let px = sd * rx * 0.4, py = ry * 0.2; c.moveTo(px, py);
    for (let i = 1; i <= 22; i++) { const f = i / 22; px = sd * rx * (0.4 + f * 1.1) + Math.sin(t * 0.9 + f * 5 + sd) * R * 0.12 * f; py = ry * (0.2 + f * 2.5); c.lineTo(px, py); if (i % 2 === 0) { c.lineTo(px + sd * R * 0.14, py + R * 0.12); c.moveTo(px, py); } }
    c.stroke();
  }
  /* the glass of the body, the gut down its middle, the balance organ at the top */
  const egg = curve([[0, -ry], [rx * 0.72, -ry * 0.62], [rx, 0], [rx * 0.8, ry * 0.66], [rx * 0.3, ry], [-rx * 0.3, ry], [-rx * 0.8, ry * 0.66], [-rx, 0], [-rx * 0.72, -ry * 0.62]]);
  c.fillStyle = lin(c, -rx, 0, rx, 0, [[0, col('150,210,240', 0.05 * lit)], [0.4, col('150,210,240', 0.14 * lit)], [1, col('150,210,240', 0.04 * lit)]]); c.fill(egg);
  c.strokeStyle = col('200,236,255', 0.5 * lit); c.lineWidth = 1; c.stroke(egg);
  c.strokeStyle = col('200,236,255', 0.32 * lit); c.beginPath(); c.moveTo(0, -ry * 0.82); c.lineTo(0, ry * 0.9); c.moveTo(-rx * 0.4, ry * 0.2); c.quadraticCurveTo(-rx * 0.2, -ry * 0.2, 0, -ry * 0.3); c.moveTo(rx * 0.4, ry * 0.2); c.quadraticCurveTo(rx * 0.2, -ry * 0.2, 0, -ry * 0.3); c.stroke();
  c.fillStyle = col('255,255,255', 0.8 * lit); c.beginPath(); c.arc(0, -ry * 0.88, 1.8, 0, TAU); c.fill();
  /* the comb rows: five of the eight are on the near side. Each comb is a short bar, and a wave of colour runs down the row as the combs beat */
  c.lineCap = 'butt';
  for (let r = 0; r < 5; r++) {
    const m = (r - 2) / 2.35, bow = Math.sin(m * 1.45), wide = Math.cos(m * 1.2);
    for (let i = 0; i < 26; i++) {
      const f = i / 25, th = lerp(-1.28, 1.28, f), px = bow * rx * Math.cos(th) * 0.98, py = Math.sin(th) * ry * 0.93;
      const beat = 0.5 + 0.5 * Math.sin(f * 15 - t * 7 + r * 1.3);
      c.strokeStyle = `hsla(${((f * 520 - t * 150 + r * 47) % 360 + 360) % 360},95%,${62 + 12 * beat}%,${(0.35 + 0.65 * beat) * clamp01(0.55 + lit * 0.5)})`;
      c.lineWidth = 2 + beat * 1.4;
      const w = R * 0.06 * (0.3 + 0.7 * wide) * Math.cos(th * 0.6);
      c.beginPath(); c.moveTo(px - w, py); c.lineTo(px + w, py); c.stroke();
    }
  }
  c.restore();
}

/* ---- Atolla ------------------------------------------------------------- */

function atolla(S: Stage, x: number, y: number, R: number, a: number) {
  const { c, t } = S, lit = clamp01(light(S, x, y) * 1.2);
  /* the alarm: a tap near it sets the wheel running */
  let alarm = 0;
  for (const tp of S.taps) if (Math.hypot(tp.x - x, tp.y - y) < 460) alarm = Math.max(alarm, 1 - tp.age / 4.2);
  const pu = 1 + 0.05 * Math.sin(t * 1.4), tilt = 0.42;
  c.save(); c.translate(x, y + Math.sin(t * 0.6) * R * 0.06); c.rotate(-0.18); c.globalAlpha = a;
  const body = 0.22 + 0.78 * lit, RED = '168,30,36';
  const el = (rx: number, ry: number, yy: number, fill: string, edge: string, w = 1) => { c.beginPath(); c.ellipse(0, yy, rx, ry, 0, 0, TAU); if (fill) { c.fillStyle = fill; c.fill(); } if (edge) { c.strokeStyle = edge; c.lineWidth = w; c.stroke(); } };
  /* the one long tentacle, and the short stiff ones round the rim held up and out */
  c.lineCap = 'round'; c.strokeStyle = col('220,90,90', 0.3 + 0.5 * lit); c.lineWidth = 1.5; c.beginPath(); c.moveTo(R * 0.7, R * 0.1);
  for (let i = 1; i <= 30; i++) { const f = i / 30; c.lineTo(R * (0.7 + f * 0.5) + Math.sin(f * 6 - t * 0.8) * R * 0.14 * f, R * (0.1 + f * 3.4)); }
  c.stroke();
  const n = 22;
  for (let half = 0; half < 2; half++) {
    /* the far half of the crown first, then the bell, then the near half */
    c.strokeStyle = col('214,84,84', (0.25 + 0.55 * lit) * (half ? 1 : 0.6)); c.lineWidth = 1.1; c.beginPath();
    for (let i = 0; i < n; i++) {
      const th = (i / n) * TAU + 0.07, near = Math.sin(th) > 0;
      if (near !== !!half) continue;
      const px = Math.cos(th) * R * pu, py = Math.sin(th) * R * tilt * pu, sway = Math.sin(t * 1.1 + i) * 0.1;
      c.moveTo(px, py); c.quadraticCurveTo(px * 1.25, py * 1.2 - R * 0.2, px * (1.42 + sway * 0.2), py * 1.5 - R * (0.42 + sway));
    }
    c.stroke();
    if (half) break;
    /* the outer ring with its lappets, the deep groove, the dome inside it */
    const lap = new Path2D();
    for (let i = 0; i <= n * 6; i++) { const th = (i / (n * 6)) * TAU, r = R * pu * (1 + 0.07 * Math.abs(Math.sin(th * n * 0.5))); const px = Math.cos(th) * r, py = Math.sin(th) * r * tilt; if (i) lap.lineTo(px, py); else lap.moveTo(px, py); }
    lap.closePath();
    c.fillStyle = lin(c, 0, -R * tilt, 0, R * tilt, [[0, col('60,8,12', 0.9 * body + 0.1)], [1, col(RED, 0.9 * body)]]); c.fill(lap);
    c.strokeStyle = col('240,120,120', 0.2 + 0.6 * lit); c.lineWidth = 1; c.stroke(lap);
    c.strokeStyle = col('240,120,120', 0.14 + 0.4 * lit); c.beginPath();
    for (let i = 0; i < n; i++) { const th = (i / n) * TAU; c.moveTo(Math.cos(th) * R * 0.66, Math.sin(th) * R * 0.66 * tilt); c.lineTo(Math.cos(th) * R * pu, Math.sin(th) * R * tilt * pu); }
    c.stroke();
    el(R * 0.66, R * 0.66 * tilt, 0, col('16,2,4', 0.95), col('240,120,120', 0.2 + 0.5 * lit));
    const dome = new Path2D(); dome.moveTo(-R * 0.56, -R * 0.03); dome.bezierCurveTo(-R * 0.52, -R * 0.62, R * 0.52, -R * 0.62, R * 0.56, -R * 0.03); dome.ellipse(0, -R * 0.03, R * 0.56, R * 0.56 * tilt, 0, 0, Math.PI); dome.closePath();
    c.fillStyle = lin(c, -R * 0.5, -R * 0.5, R * 0.5, R * 0.2, [[0, col('230,80,80', 0.85 * body)], [0.5, col(RED, 0.9 * body)], [1, col('60,8,12', 0.95 * body + 0.05)]]); c.fill(dome);
    c.strokeStyle = col('255,150,150', 0.22 + 0.6 * lit); c.stroke(dome);
    /* the stomach, dark, seen through the dome */
    el(R * 0.24, R * 0.13, -R * 0.2, col('40,4,8', 0.6 * body), '');
  }
  /* the wheel of light round the rim */
  for (let i = 0; i < n; i++) {
    const th = (i / n) * TAU, px = Math.cos(th) * R * 0.84 * pu, py = Math.sin(th) * R * 0.84 * tilt * pu;
    const run = Math.pow(Math.max(0, Math.cos(th - t * (2 + alarm * 7))), 6);
    lamp(c, px, py, R * 0.03 * (1 + alarm), clamp01(0.1 + 0.28 * run + alarm * (0.25 + run)));
  }
  if (alarm > 0.02) glow(c, 0, 0, R * 2.1, BIO, 0.2 * alarm);
  c.restore();
}

/* ---- the dragonfish ----------------------------------------------------- */

function dragon(S: Stage, x: number, y: number, L: number, a: number) {
  const { c, t } = S, lit = clamp01(light(S, x + L * 0.3, y) * 1.2);
  c.save(); c.translate(x, y); c.rotate(0.2 + Math.sin(t * 0.3) * 0.04); c.globalAlpha = a;
  const at = spine(L, (s) => 0.07 * (s * s + 0.04) * Math.sin(t * 1.8 - s * 7) - 0.03 * s);
  const back: Pt[] = [[0, -0.005], [0.03, -0.045], [0.09, -0.058], [0.2, -0.05], [0.5, -0.04], [0.8, -0.026], [0.94, -0.012], [1, -0.008]];
  const belly: Pt[] = [[0.01, 0.02], [0.06, 0.05], [0.12, 0.055], [0.3, 0.046], [0.6, 0.034], [0.85, 0.02], [1, 0.008]];
  const body = hull(at, back, belly);
  /* the red lamp under the eye and the red it throws ahead: light its prey has no eyes for */
  const rl = at(0.075, 0.008);
  const beam = c.createRadialGradient(rl[0], rl[1], 0, rl[0], rl[1], L * 0.62);
  beam.addColorStop(0, col('255,60,50', 0.5)); beam.addColorStop(0.3, col('255,40,40', 0.16)); beam.addColorStop(1, col('255,40,40', 0));
  c.fillStyle = beam; c.globalAlpha = a * 0.4;
  for (const k of [1, 0.72, 0.46]) { c.beginPath(); c.moveTo(rl[0], rl[1]); c.arc(rl[0], rl[1], L * 0.62, Math.PI - 0.04 - 0.46 * k, Math.PI - 0.04 + 0.4 * k); c.closePath(); c.fill(); }
  c.globalAlpha = a;
  /* the fins set far back, by the tail */
  c.fillStyle = col('120,150,170', 0.14 + 0.3 * lit);
  c.fill(poly([at(0.8, -0.026), at(0.86, -0.085), at(0.96, -0.012)])); c.fill(poly([at(0.76, 0.024), at(0.86, 0.085), at(0.96, 0.012)])); c.fill(poly([at(1, -0.008), at(1.06, -0.04), at(1.04, 0), at(1.06, 0.04), at(1, 0.008)]));
  c.fillStyle = 'rgb(2,5,9)'; c.fill(body);
  if (lit > 0.02) { c.save(); c.clip(body); c.fillStyle = col('56,66,84', 0.9 * lit); c.fillRect(-L * 0.1, -L * 0.3, L * 1.3, L * 0.6); c.restore(); }
  c.strokeStyle = col('150,200,230', 0.14 + 0.7 * lit); c.lineWidth = 1.1; c.lineJoin = 'round'; c.stroke(body);
  /* the jaw: longer than the skull, hinged far back, with fangs */
  const j0 = at(0.115, 0.03), j1 = at(-0.012, 0.05 + 0.012 * Math.sin(t * 0.8));
  c.strokeStyle = col('150,200,230', 0.3 + 0.6 * lit); c.lineWidth = 1.4; c.beginPath(); c.moveTo(j0[0], j0[1]); c.lineTo(j1[0], j1[1]); c.stroke();
  c.strokeStyle = col('236,246,255', 0.55 + 0.45 * lit); c.lineWidth = 1; c.lineCap = 'round'; c.beginPath();
  for (let i = 0; i < 8; i++) { const f = i / 7, p = at(lerp(0, 0.1, f), 0.018 + f * 0.01), q = at(lerp(-0.008, 0.1, f), 0.046 - f * 0.014), len = L * (0.012 + 0.026 * hash(i * 3.1)) * (i === 1 ? 1.5 : 1); c.moveTo(p[0], p[1]); c.lineTo(p[0] + len * 0.2, p[1] + len); c.moveTo(q[0], q[1]); c.lineTo(q[0] + len * 0.2, q[1] - len * 1.2); }
  c.stroke();
  /* the eye, the red lamp under it, the small blue one behind it */
  const e = at(0.05, -0.022); c.fillStyle = col('210,236,246', 0.9); c.beginPath(); c.arc(e[0], e[1], L * 0.016, 0, TAU); c.fill(); c.fillStyle = '#000'; c.beginPath(); c.arc(e[0], e[1], L * 0.009, 0, TAU); c.fill();
  lamp(c, rl[0], rl[1], L * 0.02, 1, '255,56,44'); c.fillStyle = 'rgb(255,120,100)'; c.beginPath(); c.ellipse(rl[0], rl[1], L * 0.02, L * 0.011, 0.2, 0, TAU); c.fill();
  lamp(c, ...at(0.1, -0.012), L * 0.011, 0.9);
  /* the barbel from the chin, with its lit tip */
  const b0 = at(0.03, 0.05), bx = b0[0] - L * 0.05 + Math.sin(t * 1.1) * L * 0.02, by = b0[1] + L * 0.2;
  c.strokeStyle = col('170,220,250', 0.6); c.lineWidth = 1; c.beginPath(); c.moveTo(b0[0], b0[1]); c.quadraticCurveTo(b0[0] + L * 0.03, b0[1] + L * 0.12, bx, by); c.stroke();
  lamp(c, bx, by, L * 0.022, 0.95);
  /* the two rows of lamps along the belly */
  const tw = 0.7 + 0.3 * Math.sin(t * 1.5);
  for (let i = 0; i < 30; i++) { const s = 0.13 + i * 0.027; lamp(c, ...at(s, lerp(0.044, 0.014, i / 29)), L * 0.007, tw); if (i % 2) lamp(c, ...at(s, lerp(0.018, 0.002, i / 29)), L * 0.005, tw * 0.7); }
  c.restore();
}

/* ---- the vampire squid -------------------------------------------------- */

function vampire(S: Stage, x: number, y: number, R: number, a: number) {
  const { c, t } = S, lit = clamp01(light(S, x, y) * 1.2), body = 0.42 + 0.58 * lit;
  const open = 0.5 + 0.5 * Math.sin(t * 0.8), flap = Math.sin(t * 2.2);
  c.save(); c.translate(x, y + Math.sin(t * 0.5) * R * 0.05); c.rotate(0.3); c.globalAlpha = a;
  /* the cloak: eight arms as ribs with web between them, a bell that opens and closes. Each rib bows out, then comes down */
  const spread = lerp(0.72, 1.12, open);
  const rib = (i: number, g: number): Pt => {
    const f = (i - 3.5) / 3.5, rx = f * R * 0.34, ry = R * 0.12, cx = f * R * 1.3 * spread, cy = R * 0.55, tx = f * R * 1.02 * spread, ty = R * (1.3 - 0.28 * f * f);
    const u = 1 - g;
    return [u * u * rx + 2 * u * g * cx + g * g * tx, u * u * ry + 2 * u * g * cy + g * g * ty];
  };
  const web = new Path2D();
  for (let j = 0; j <= 10; j++) { const p = rib(0, j / 10); if (j) web.lineTo(p[0], p[1]); else web.moveTo(p[0], p[1]); }
  for (let i = 1; i < 8; i++) { const p0 = rib(i - 1, 1), p1 = rib(i, 1); web.quadraticCurveTo((p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2 - R * 0.17, p1[0], p1[1]); }
  for (let j = 10; j >= 0; j--) { const p = rib(7, j / 10); web.lineTo(p[0], p[1]); }
  web.closePath();
  c.fillStyle = lin(c, -R, 0, R, 0, [[0, col('190,44,50', 0.95 * body)], [0.45, col('120,18,28', 0.95 * body)], [1, col('34,4,10', 0.95 * body + 0.05)]]); c.fill(web);
  /* the dark inside of the bell, seen under its hem */
  c.save(); c.clip(web); c.fillStyle = lin(c, 0, R * 0.7, 0, R * 1.35, [[0, 'rgba(8,0,2,0)'], [1, 'rgba(8,0,2,.7)']]); c.fillRect(-R * 1.4, R * 0.6, R * 2.8, R); c.restore();
  c.strokeStyle = col('255,140,136', 0.3 + 0.55 * lit); c.lineWidth = 1.1; c.lineJoin = 'round'; c.stroke(web);
  /* each rib, the soft spines along it, the lamp at its tip */
  for (let i = 0; i < 8; i++) {
    c.strokeStyle = col('236,104,104', 0.36 + 0.5 * lit); c.lineWidth = 1.6; c.lineCap = 'round'; c.beginPath();
    for (let j = 0; j <= 10; j++) { const p = rib(i, j / 10); if (j) c.lineTo(p[0], p[1]); else c.moveTo(p[0], p[1]); }
    c.stroke();
    c.strokeStyle = col('255,180,170', 0.3 + 0.5 * lit); c.lineWidth = 0.9; c.beginPath();
    for (let j = 3; j < 10; j++) { const p = rib(i, j / 10), sd = j % 2 ? 1 : -1; c.moveTo(p[0], p[1]); c.lineTo(p[0] + sd * R * 0.05, p[1] + R * 0.05); }
    c.stroke();
    const tp = rib(i, 1); lamp(c, tp[0], tp[1], R * 0.034, 0.6 + 0.4 * Math.sin(t * 1.7 + i));
  }
  /* the two ear fins, then mantle and head in one soft mass that runs straight into the cloak */
  for (const sd of [-1, 1]) {
    c.save(); c.translate(sd * R * 0.3, -R * 0.5); c.rotate(sd * (1.0 + flap * 0.32));
    const ear = curve([[0, R * 0.06], [R * 0.11, -R * 0.08], [R * 0.09, -R * 0.3], [0, -R * 0.38], [-R * 0.09, -R * 0.3], [-R * 0.11, -R * 0.08]]);
    c.fillStyle = col('150,26,34', 0.95 * body); c.fill(ear); c.strokeStyle = col('255,140,136', 0.3 + 0.5 * lit); c.lineWidth = 1; c.stroke(ear); c.restore();
  }
  const man = curve([[0, -R * 0.92], [R * 0.27, -R * 0.74], [R * 0.4, -R * 0.3], [R * 0.42, R * 0.08], [R * 0.3, R * 0.3], [-R * 0.3, R * 0.3], [-R * 0.42, R * 0.08], [-R * 0.4, -R * 0.3], [-R * 0.27, -R * 0.74]]);
  c.fillStyle = lin(c, -R * 0.42, 0, R * 0.42, 0, [[0, col('206,56,58', 0.95 * body)], [0.45, col('124,20,30', 0.96 * body)], [1, col('40,6,12', 0.96 * body + 0.04)]]); c.fill(man);
  c.strokeStyle = col('255,150,146', 0.3 + 0.6 * lit); c.beginPath(); c.moveTo(-R * 0.3, R * 0.28); c.bezierCurveTo(-R * 0.5, -R * 0.1, -R * 0.36, -R * 0.8, 0, -R * 0.92); c.bezierCurveTo(R * 0.36, -R * 0.8, R * 0.5, -R * 0.1, R * 0.3, R * 0.28); c.stroke();
  /* the great pale eye */
  c.fillStyle = col('150,200,255', 0.55 + 0.4 * lit); c.beginPath(); c.arc(-R * 0.2, R * 0.04, R * 0.12, 0, TAU); c.fill();
  c.fillStyle = col('40,84,170', 0.9); c.beginPath(); c.arc(-R * 0.2, R * 0.04, R * 0.07, 0, TAU); c.fill();
  c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.arc(-R * 0.24, R * 0.0, R * 0.02, 0, TAU); c.fill();
  /* the two lamps behind the fins */
  lamp(c, -R * 0.2, -R * 0.72, R * 0.03, 0.8); lamp(c, R * 0.2, -R * 0.72, R * 0.03, 0.8);
  c.restore();
}

const CAST: [string, string, string, number, number, (S: Stage, x: number, y: number, u: number, a: number) => void, number, number][] = [
  /* name, plate, the line, side, height on a desk, the drawing, size as a share of the box, where down the box */
  ['angler', 'p-angler', 'something alive made it', 1, 460, angler, 0.66, 0.58],
  ['comb', 'p-comb', 'Three of every four animals', -1, 420, comb, 0.24, 0.32],
  ['atolla', 'p-atolla', 'Down here, the only light is the light you make', -1, 420, atolla, 0.27, 0.3],
  ['dragon', 'p-dragon', 'Then you test the meaning out in the world', 1, 400, dragon, 0.84, 0.4],
  ['vamp', 'p-vamp', 'Shallow meaning makes a costume', -1, 460, vampire, 0.32, 0.44],
];

export const midnight: Part = {
  setup() { for (const k of CAST) { mark(k[0], k[2]); plate(k[1]); } },
  front(S) {
    for (const [name, pl, , side, h, draw, size, down] of CAST) {
      const b = spot(S, pl, name, side, h, 20);
      if (!seen(S, b)) continue;
      const p = smooth(reach(S, name, 1.0, 0.6));
      if (p <= 0.01) continue;
      const u = Math.min(b.w, b.h * 1.1) * size;
      draw(S, b.x + b.w * (name === 'dragon' ? 0.1 : name === 'angler' ? 0.58 : 0.5), b.y + b.h * down, u, p);
    }
  },
};

/**
 * The way up.
 *
 * Plato's cave, in one wide plate: the wall, the row of prisoners chained
 * by neck and ankle and facing it, the low parapet behind them, the people
 * who carry shapes along it (a horse, a jar, a man), the fire that throws
 * the shadows, and the passage up to daylight with the one who got loose
 * on it. As the plate goes by, the wall squares off into a lit screen and
 * the shadows that crossed it line up as a feed.
 *
 * Then the dawn. Near the top of the ascent Snell's window comes back
 * overhead, gold this time, with the Twins still in it. It widens until
 * it is the whole view, the waterline goes down past the eye, and there is
 * the sea from above again: a level horizon, the sun coming over it, the
 * Twins going out in the light, and the diver's head in the swell.
 */
import { TAU, cache, clamp01, hash, lerp, memo, noise, seg, smooth } from '../kit';
import { flame } from '../flame';
import { constellation } from '../constellation';
import { boxOf, col, curve, glow, limb, lin, markEl, plate, poly, seen } from './stage';
import type { Pt, Stage } from './stage';
import { bump } from './mount';
import { swell } from './cover';
import type { Part } from './mount';

/* ---- the cave ----------------------------------------------------------- */

const HORSE: Pt[] = [[-0.5, -0.02], [-0.42, -0.3], [-0.5, -0.5], [-0.42, -0.56], [-0.3, -0.36], [0.12, -0.38], [0.26, -0.72], [0.4, -0.86], [0.44, -0.74], [0.58, -0.62], [0.54, -0.52], [0.4, -0.56], [0.34, -0.3], [0.36, 0.0], [0.4, 0.42], [0.3, 0.42], [0.24, 0.04], [0.14, -0.02], [0.12, 0.42], [0.02, 0.42], [0.02, 0.0], [-0.22, 0.0], [-0.26, 0.42], [-0.36, 0.42], [-0.34, 0.02], [-0.42, 0.42], [-0.52, 0.42]];
const JAR: Pt[] = [[-0.1, -0.5], [0.1, -0.5], [0.08, -0.36], [0.26, -0.3], [0.3, -0.12], [0.16, -0.16], [0.3, 0.0], [0.24, 0.26], [0.08, 0.42], [0.12, 0.5], [-0.12, 0.5], [-0.08, 0.42], [-0.24, 0.26], [-0.3, 0.0], [-0.16, -0.16], [-0.3, -0.12], [-0.26, -0.3], [-0.08, -0.36]];
const MAN: Pt[] = [[-0.07, -0.5], [0.07, -0.5], [0.09, -0.36], [0.05, -0.3], [0.18, -0.26], [0.36, -0.42], [0.42, -0.36], [0.22, -0.14], [0.14, -0.14], [0.14, 0.1], [0.18, 0.5], [0.06, 0.5], [0, 0.16], [-0.06, 0.5], [-0.18, 0.5], [-0.14, 0.1], [-0.14, -0.14], [-0.26, 0.02], [-0.34, -0.02], [-0.18, -0.26], [-0.05, -0.3], [-0.09, -0.36]];
const SHAPES = [HORSE, JAR, MAN];
const shape = (k: number, s: number): Path2D => (k === 1 ? curve(SHAPES[k].map(([x, y]) => [x * s, y * s] as Pt), true, 0.12) : poly(SHAPES[k].map(([x, y]) => [x * s, y * s] as Pt)));

function cave(S: Stage) {
  const b = boxOf(S, 'p-cave');
  if (!b || b.h < 40 || !seen(S, b)) return;
  const { c, W, H, t } = S;
  const a = smooth(clamp01((H * 0.98 - b.y) / (H * 0.3)));
  if (a <= 0.01) return;
  /* how far the wall has turned into a screen */
  const q = smooth(seg((H * 0.9 - b.y) / (H * 0.9), 0.5, 0.86));
  const u = S.phone ? Math.min((W * 0.95) / 6.2, b.h / 7.9) : Math.min((W * 0.95) / 12.6, b.h / 5.5), U = (v: number) => v * u;
  const cx = W * 0.5, gy = b.y + b.h * (S.phone ? 0.94 : 0.9);
  /* on a phone the room is stacked so each part reads: the wall and the row in front, the parapet and the fire on the higher ground behind them */
  const o1: Pt = S.phone ? [2.9, 0] : [0, 0], o2: Pt = S.phone ? [-1.7, -3.75] : [0, 0];
  const G = (o: Pt) => c.translate(Math.round(U(o[0])), Math.round(U(o[1])));
  const tt = S.still ? 3 : t;
  c.save(); c.translate(Math.round(cx), Math.round(gy)); c.globalAlpha = a; c.lineJoin = 'round'; c.lineCap = 'round';

  /* the roof and the floor, and the firelight in the room */
  const fx = 4.25, fy = -0.42;
  c.save(); G(o2); c.globalAlpha = a * (1 - 0.4 * q); cache(c, 'sea-cave-fire', String(Math.round(u * 10)), [U(fx - 3.8), U(fy - 4.3), U(7.6), U(7.6)], (k) => glow(k, U(fx), U(fy - 0.5), U(3.8), '255,150,60', 0.24)); c.restore();
  if (S.phone) {
    /* the floor in front, and the ledge the parapet stands on, its face going down into the dark */
    c.strokeStyle = col('170,120,80', 0.45); c.lineWidth = 1.3; c.beginPath(); c.moveTo(U(-3.3), U(0.12)); c.lineTo(U(3.3), U(0.12));
    c.moveTo(U(3.3), U(o2[1] + 0.12)); c.lineTo(U(-1.0), U(o2[1] + 0.12)); c.quadraticCurveTo(U(-1.3), U(o2[1] + 0.5), U(-1.1), U(o2[1] + 1.1)); c.stroke();
    c.fillStyle = lin(c, 0, U(o2[1] + 0.12), 0, U(o2[1] + 1.3), [[0, col('90,60,40', 0.34)], [1, col('90,60,40', 0)]]); c.fillRect(U(-1.0), U(o2[1] + 0.12), U(4.3), U(1.2));
    c.fillStyle = lin(c, 0, U(0.12), 0, U(0.6), [[0, col('90,60,40', 0.3)], [1, col('90,60,40', 0)]]); c.fillRect(U(-3.3), U(0.12), U(6.6), U(0.5));
  }
  const roof: Pt[] = [[U(-6.3), U(-4.5)], [U(-4), U(-4.75)], [U(-1.5), U(-4.95)], [U(1.5), U(-4.7)], [U(3.6), U(-4.35)], [U(4.6), U(-4.5)]];
  if (!S.phone) {
    c.strokeStyle = col('170,120,80', 0.5); c.lineWidth = 1.3; c.stroke(curve(roof, false));
    c.strokeStyle = col('170,120,80', 0.45); c.beginPath(); c.moveTo(U(-6.3), U(0.12)); c.lineTo(U(6.3), U(0.12)); c.stroke();
    c.fillStyle = lin(c, 0, U(0.12), 0, U(0.6), [[0, col('90,60,40', 0.3)], [1, col('90,60,40', 0)]]); c.fillRect(U(-6.3), U(0.12), U(12.6), U(0.5));
  }

  /* the way out: a ramp up to a ragged hole full of day, and the one who got loose */
  if (!S.phone) {
    glow(c, U(5.6), U(-4.0), U(1.5), '214,236,255', 0.4);
    /* day comes down the passage in one shaft */
    c.fillStyle = lin(c, U(5.6), U(-4), U(4.2), U(-1.2), [[0, col('214,236,255', 0.22)], [1, col('214,236,255', 0)]]); c.beginPath(); c.moveTo(U(5.25), U(-4.2)); c.lineTo(U(5.95), U(-3.7)); c.lineTo(U(4.9), U(-1.0)); c.lineTo(U(3.6), U(-1.6)); c.closePath(); c.fill();
    const hole = poly([[U(5.2), U(-4.3)], [U(5.42), U(-4.52)], [U(5.66), U(-4.44)], [U(5.8), U(-4.58)], [U(6.02), U(-4.3)], [U(5.96), U(-4.04)], [U(6.1), U(-3.84)], [U(5.86), U(-3.62)], [U(5.56), U(-3.7)], [U(5.36), U(-3.56)], [U(5.16), U(-3.86)], [U(5.28), U(-4.06)]]);
    c.fillStyle = 'rgb(226,242,255)'; c.fill(hole);
    c.strokeStyle = col('170,120,80', 0.5); c.lineWidth = 1.3; c.beginPath(); c.moveTo(U(4.9), U(0.1)); c.quadraticCurveTo(U(6.2), U(-1.2), U(5.3), U(-2.2)); c.quadraticCurveTo(U(4.7), U(-3.0), U(5.3), U(-3.6)); c.stroke();
    c.save(); c.translate(U(-0.25), U(0.62));
    const man: Path2D[] = [limb(U(5.36), U(-2.9), U(0.075), U(5.42), U(-2.48), U(0.07)), limb(U(5.4), U(-2.5), U(0.06), U(5.3), U(-2.12), U(0.045)), limb(U(5.42), U(-2.5), U(0.06), U(5.5), U(-2.12), U(0.045)), limb(U(5.36), U(-2.86), U(0.04), U(5.5), U(-3.0), U(0.03)), limb(U(5.5), U(-3.0), U(0.03), U(5.42), U(-3.1), U(0.028))];
    const hd = new Path2D(); hd.arc(U(5.33), U(-3.06), U(0.075), 0, TAU); man.push(hd);
    c.strokeStyle = col('214,236,255', 0.9); c.lineWidth = 1.6; for (const p of man) c.stroke(p);
    c.fillStyle = 'rgb(16,12,10)'; for (const p of man) c.fill(p);
    c.restore();
  }

  /* the wall: a slab of rock that squares off into a screen */
  const wx = -4.75, wy = S.phone ? -1.72 : -2.15, ww = 1.28, wh = S.phone ? 1.56 : 2.0, rr = 0.26;
  c.save(); G(o1);
  const slab = new Path2D();
  for (let i = 0; i < 72; i++) {
    const an = (i / 72) * TAU, co = Math.cos(an), si = Math.sin(an);
    /* a rounded rectangle, by angle, pushed out of true while it is still rock */
    const k = Math.min((ww - rr * 0.3) / Math.max(1e-3, Math.abs(co)), (wh - rr * 0.3) / Math.max(1e-3, Math.abs(si))), rough = 1 + (hash(i * 3.7) - 0.5) * 0.2 * (1 - q) + 0.12 * (1 - q);
    const px = U(wx + co * k * rough), py = U(wy + si * k * rough);
    if (i) slab.lineTo(px, py); else slab.moveTo(px, py);
  }
  slab.closePath();
  if (q > 0.01) { c.save(); c.globalAlpha = a * q; cache(c, 'sea-cave-screen', String(Math.round(u * 10)) + wy, [U(wx - 3.6), U(wy - 3.6), U(7.2), U(7.2)], (k) => glow(k, U(wx), U(wy), U(3.6), '170,214,255', 0.26)); c.restore(); }
  c.fillStyle = lin(c, U(wx - ww), 0, U(wx + ww), 0, [[0, 'rgb(70,46,28)'], [1, 'rgb(146,100,58)']]); c.fill(slab);
  c.fillStyle = lin(c, 0, U(wy - wh), 0, U(wy + wh), [[0, col('226,242,252', q)], [1, col('150,204,240', q)]]); c.fill(slab);
  c.save(); c.clip(slab);
  /* the shadows: crossing in file while it is a wall, running up it as a feed once it is a screen */
  for (let i = 0; i < 3; i++) {
    const f = (tt * 0.05 + i / 3) % 1;
    const sx = lerp(lerp(wx + ww + 0.7, wx - ww - 0.7, f), wx, q), sy = lerp(wy - 0.1, lerp(wy + wh + 0.8, wy - wh - 0.8, f), q), sz = lerp(1.5, 1.05, q);
    c.save(); c.translate(U(sx), U(sy));
    if (q > 0.02) {
      c.strokeStyle = col('20,50,80', 0.55 * q); c.lineWidth = 1.2; c.beginPath(); c.roundRect(U(-1.02), U(-0.74), U(2.04), U(1.62), U(0.12)); c.stroke();
      c.fillStyle = col('20,50,80', 0.45 * q); c.fillRect(U(-0.86), U(0.64), U(0.9), U(0.05)); c.beginPath(); c.arc(U(0.8), U(0.66), U(0.06), 0, TAU); c.fill();
    }
    c.fillStyle = col(q > 0.5 ? '12,34,56' : '24,14,8', 0.82); c.fill(shape(i, U(sz)));
    c.restore();
  }
  /* their own heads, along the foot of the wall */
  c.fillStyle = col('24,14,8', 0.6 * (1 - q));
  for (let i = 0; i < 4; i++) { c.beginPath(); c.ellipse(U(wx - 0.9 + i * 0.6), U(wy + wh - 0.02), U(0.2), U(0.42), 0, Math.PI, TAU); c.fill(); }
  c.restore();
  c.strokeStyle = col(q > 0.5 ? '20,30,40' : '200,150,100', 0.5 + 0.4 * q); c.lineWidth = lerp(1.3, U(0.07), q); c.stroke(slab);
  if (q > 0.3) { c.fillStyle = col('20,30,40', q); c.beginPath(); c.roundRect(U(wx - 0.26), U(wy - wh + 0.07), U(0.52), U(0.09), U(0.045)); c.fill(); }
  c.restore();

  /* the fire's light going over the parapet to the wall */
  c.fillStyle = lin(c, U(fx + o2[0]), 0, U(wx + ww + o1[0]), 0, [[0, col('255,170,90', 0.12 * (1 - q))], [1, col('255,170,90', 0.02 * (1 - q))]]);
  c.beginPath(); c.moveTo(U(fx + o2[0]), U(fy - 0.5 + o2[1])); c.lineTo(U(wx + ww + o1[0]), U(wy - wh * 0.9 + o1[1])); c.lineTo(U(wx + ww + o1[0]), U(wy + wh * 0.9 + o1[1])); c.closePath(); c.fill();

  /* the carriers behind the parapet, each with a shape held up on a pole */
  c.save(); G(o2);
  const pl = 0.55, pr = 3.2;
  for (let i = 0; i < 3; i++) {
    const f = (tt * 0.05 + i / 3) % 1, px = lerp(pr + 0.3, pl - 0.3, f), bob = Math.abs(Math.sin(tt * 2.4 + i * 2)) * 0.04;
    if (px < pl - 0.1 || px > pr + 0.1) continue;
    const parts: Path2D[] = [limb(U(px), U(-0.9), U(0.26), U(px), U(-1.2 - bob), U(0.2)), limb(U(px + 0.12), U(-1.2 - bob), U(0.07), U(px - 0.06), U(-1.86 - bob), U(0.055))];
    const hd = new Path2D(); hd.arc(U(px - 0.03), U(-1.55 - bob), U(0.15), 0, TAU); parts.push(hd);
    c.strokeStyle = col('255,170,90', 0.8); c.lineWidth = 1.6; for (const p of parts) c.stroke(p);
    c.beginPath(); c.moveTo(U(px - 0.06), U(-1.86 - bob)); c.lineTo(U(px - 0.06), U(-2.5 - bob)); c.stroke();
    c.fillStyle = 'rgb(38,25,16)'; for (const p of parts) c.fill(p);
    c.save(); c.translate(U(px - 0.06), U(-2.86 - bob)); const sp = shape(i, U(0.74)); c.stroke(sp); c.fill(sp); c.restore();
  }
  const par = new Path2D(); par.rect(U(pl), U(-1.02), U(pr - pl), U(1.12));
  c.fillStyle = lin(c, 0, U(-1.02), 0, U(0.1), [[0, 'rgb(58,40,26)'], [1, 'rgb(26,18,12)']]); c.fill(par);
  c.strokeStyle = 'rgba(10,6,4,.6)'; c.lineWidth = 1; c.beginPath();
  for (let r = 0; r < 3; r++) { c.moveTo(U(pl), U(-0.66 + r * 0.36)); c.lineTo(U(pr), U(-0.66 + r * 0.36)); for (let k = 0; k < 6; k++) { const bx = pl + 0.2 + k * 0.46 + (r % 2) * 0.22; if (bx < pr) { c.moveTo(U(bx), U(-1.02 + r * 0.36)); c.lineTo(U(bx), U(-0.66 + r * 0.36)); } } }
  c.stroke();
  c.strokeStyle = col('255,180,100', 0.8); c.lineWidth = 1.4; c.beginPath(); c.moveTo(U(pl), U(-1.02)); c.lineTo(U(pr), U(-1.02)); c.lineTo(U(pr), U(0.1)); c.stroke();

  /* the fire on its hearth */
  c.fillStyle = 'rgb(40,28,20)'; for (let i = 0; i < 5; i++) { c.beginPath(); c.ellipse(U(fx - 0.5 + i * 0.25), U(fy + 0.36 - 0.05 * (i % 2)), U(0.2), U(0.14), 0, 0, TAU); c.fill(); }
  glow(c, U(fx), U(fy - 0.1), U(0.95), '255,206,120', 0.85);
  flame(c, U(fx), U(fy + 0.3), U(1.5), S.still ? 0 : t, { a: 1, halo: 1.8, seed: 5 });
  flame(c, U(fx - 0.3), U(fy + 0.32), U(0.9), S.still ? 0 : t, { a: 0.9, halo: 0, seed: 9 });
  flame(c, U(fx + 0.32), U(fy + 0.32), U(1.0), S.still ? 0 : t, { a: 0.9, halo: 0, seed: 2 });
  c.restore();

  /* the prisoners: seated, facing the wall, a ring at every neck and ankle and one chain through them all */
  c.save(); G(o1);
  const n = 4, necks: Pt[] = [], ankles: Pt[] = [];
  for (let i = 0; i < n; i++) {
    const x = -2.9 + i * 0.68, sway = Math.sin(tt * 0.5 + i * 1.7) * 0.012;
    const parts: Path2D[] = [limb(U(x), U(-0.2), U(0.21), U(x - 0.1 + sway), U(-1.0), U(0.19)), limb(U(x), U(-0.2), U(0.16), U(x - 0.56), U(-0.46), U(0.12)), limb(U(x - 0.56), U(-0.46), U(0.11), U(x - 0.72), U(-0.02), U(0.08)), limb(U(x - 0.72), U(0.0), U(0.07), U(x - 0.92), U(0.02), U(0.055)), limb(U(x - 0.12), U(-0.96), U(0.085), U(x - 0.46), U(-0.54), U(0.065))];
    const hx = x - 0.17 + sway, hy = -1.36;
    const hd = new Path2D(); hd.ellipse(U(hx), U(hy), U(0.165), U(0.185), 0, 0, TAU); parts.push(hd);
    parts.push(limb(U(x - 0.12 + sway), U(-1.1), U(0.08), U(hx + 0.02), U(hy + 0.12), U(0.075)));
    c.strokeStyle = col('255,170,90', 0.85 * (1 - 0.3 * q)); c.lineWidth = 1.8; for (const p of parts) c.stroke(p);
    c.fillStyle = lin(c, U(x - 0.9), 0, U(x + 0.25), 0, [[0, 'rgb(20,14,10)'], [1, 'rgb(64,40,22)']]); for (const p of parts) c.fill(p);
    /* the cold light of the screen on the face and the shins */
    if (q > 0.02) { c.strokeStyle = col('170,214,255', 0.95 * q); c.lineWidth = 1.8; c.beginPath(); c.ellipse(U(hx), U(hy), U(0.165), U(0.185), 0, Math.PI * 0.62, Math.PI * 1.38); c.moveTo(U(x - 0.67), U(-0.46)); c.lineTo(U(x - 0.8), U(-0.06)); c.stroke(); }
    necks.push([hx + 0.05, hy + 0.2]); ankles.push([x - 0.74, -0.04]);
  }
  c.strokeStyle = col('214,200,180', 0.85); c.lineWidth = 1.4;
  for (const [nx, ny] of necks) { c.beginPath(); c.ellipse(U(nx), U(ny), U(0.11), U(0.04), -0.2, 0, TAU); c.stroke(); }
  for (const [ax, ay] of ankles) { c.beginPath(); c.ellipse(U(ax), U(ay), U(0.04), U(0.085), 0.2, 0, TAU); c.stroke(); }
  c.setLineDash([U(0.05), U(0.045)]); c.lineWidth = 1.6; c.beginPath();
  necks.forEach(([nx, ny], i) => { if (i) c.quadraticCurveTo(U(nx - 0.2), U(ny + 0.2), U(nx + 0.1), U(ny + 0.02)); else c.moveTo(U(nx + 0.1), U(ny + 0.02)); c.moveTo(U(nx + 0.1), U(ny + 0.02)); });
  const last = necks[n - 1]; c.moveTo(U(last[0] + 0.1), U(last[1])); c.quadraticCurveTo(U(last[0] + 0.5), U(-0.9), U(last[0] + 0.62), U(0.06));
  for (let i = 0; i < n - 1; i++) { c.moveTo(U(ankles[i][0]), U(0.05)); c.quadraticCurveTo(U(ankles[i][0] + 0.3), U(0.14), U(ankles[i + 1][0]), U(0.05)); }
  c.stroke(); c.setLineDash([]);
  c.restore();
  c.restore();
}

/* ---- the dawn ----------------------------------------------------------- */

const GEM = '255,250,236';

/**
 * Snell's window again, at dawn, built as the blue one is: the dark mirror
 * of total internal reflection round it, the whole sky squeezed into the
 * disc (the zenith still night in the middle, the horizon a gold band at
 * the rim, brightest on the side where the sun is coming), a thick rim and
 * the swell seams sliding across. `g` is how far it has opened into the
 * whole view. What does not move is painted once and laid down larger as
 * it opens.
 */
function goldWindow(S: Stage, a: number, g: number, back = false) {
  if (a <= 0.01) return;
  const { c, W, H, t } = S;
  const base = Math.round(Math.min(W * (S.phone ? 0.6 : 0.36), H * 0.66)), flat = 0.4;
  /* on a desk the rim is off the screen three quarters of the way open, and from there the view holds still */
  const cap = S.phone ? 1 : 0.75, gz = Math.min(g, cap);
  const rx = base * (1 + 3.4 * gz * gz), ry = rx * lerp(flat, 0.9, gz);
  const cx = W / 2, cy = lerp(H * 0.17, H * 0.4, gz);
  const R = 1.76, sc = S.phone ? 1.5 : 1;
  const still = memo('sea-gold-' + base + (S.phone ? 'p' : 'd'), () => {
    const cv = document.createElement('canvas'); cv.width = Math.ceil(base * R * 2 * sc); cv.height = Math.ceil(base * flat * R * 2 * sc);
    const k = cv.getContext('2d');
    if (!k) return cv;
    k.scale(sc, sc); k.translate(base * R, base * flat * R); k.scale(1, flat);
    const ring = k.createRadialGradient(0, 0, base * 0.96, 0, 0, base * 1.75);
    ring.addColorStop(0, col('22,12,10', 0.7)); ring.addColorStop(0.45, col('22,12,10', 0.26)); ring.addColorStop(1, col('22,12,10', 0));
    k.fillStyle = ring; k.beginPath(); k.arc(0, 0, base * 1.75, 0, TAU); k.fill();
    k.save(); k.beginPath(); k.arc(0, 0, base * 0.975, 0, TAU); k.clip();
    const sky = k.createRadialGradient(-base * 0.12, -base * 0.1, 0, 0, 0, base);
    sky.addColorStop(0, 'rgb(34,40,84)'); sky.addColorStop(0.4, 'rgb(72,66,112)'); sky.addColorStop(0.68, 'rgb(150,108,118)'); sky.addColorStop(0.86, 'rgb(236,170,112)'); sky.addColorStop(1, 'rgb(255,226,168)');
    k.fillStyle = sky; k.fillRect(-base, -base, base * 2, base * 2);
    /* the side the sun is coming up on */
    glow(k, base * 0.74, base * 0.5, base * 0.8, '255,232,176', 0.95);
    /* the last stars, in the middle where it is still night */
    for (let i = 0; i < 26; i++) { const th = hash(i * 3.7) * TAU, rr = Math.sqrt(hash(i * 5.3)) * base * 0.5; k.fillStyle = col(GEM, 0.25 + 0.5 * hash(i * 9.1)); k.fillRect(-base * 0.12 + Math.cos(th) * rr, -base * 0.1 + Math.sin(th) * rr, 1.6, 1.6 / flat); }
    k.restore();
    k.strokeStyle = 'rgba(250,200,128,.6)'; k.lineWidth = base * 0.07; k.beginPath(); k.arc(0, 0, base, 0, TAU); k.stroke();
    return cv;
  });
  /* behind the words it is the same picture with the column already thinned out of it, so nothing is cut from the canvas each frame */
  const pic = !back ? still : memo('sea-gold-back-' + base + '|' + Math.round(S.colL) + '|' + Math.round(S.colR) + (S.phone ? 'p' : 'd'), () => {
    const cv = document.createElement('canvas'); cv.width = still.width; cv.height = still.height;
    const k = cv.getContext('2d');
    if (!k) return still;
    k.drawImage(still, 0, 0); k.globalCompositeOperation = 'destination-out';
    if (S.phone) { k.fillStyle = 'rgba(0,0,0,.72)'; k.fillRect(0, 0, cv.width, cv.height); }
    else {
      const x0 = (S.colL - 70 - W / 2 + base * R) * sc, x1 = (S.colR + 70 - W / 2 + base * R) * sc, f = (70 * sc) / (x1 - x0), v = k.createLinearGradient(x0, 0, x1, 0);
      v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(f, 'rgba(0,0,0,.66)'); v.addColorStop(1 - f, 'rgba(0,0,0,.66)'); v.addColorStop(1, 'rgba(0,0,0,0)');
      k.fillStyle = v; k.fillRect(x0, 0, x1 - x0, cv.height);
    }
    return cv;
  });
  c.save(); c.translate(Math.round(cx), Math.round(cy)); c.globalAlpha = a;
  const kx = rx / base, ky = ry / (base * flat);
  /* opened wide it is all soft colour: laid down without smoothing, which is most of what a frame of it costs */
  if (g >= cap && !back) {
    /* wide open it is one picture the size of the screen, painted once */
    c.save(); c.translate(-Math.round(cx), -Math.round(cy));
    cache(c, 'sea-gold-open', `${W}x${H}`, [0, 0, W, H], (k) => { k.save(); k.translate(Math.round(cx), Math.round(cy)); k.drawImage(still, -base * R * kx, -base * flat * R * ky, base * R * 2 * kx, base * flat * R * 2 * ky); k.restore(); });
    c.restore();
  } else {
    c.imageSmoothingEnabled = kx < 1.15;
    c.drawImage(pic, -base * R * kx, -base * flat * R * ky, base * R * 2 * kx, base * flat * R * 2 * ky);
    c.imageSmoothingEnabled = true;
  }
  c.scale(1, ry / rx);
  if (!back) {
  /* the swell from underneath: each seam stops short of the rim, so nothing needs clipping */
  c.strokeStyle = 'rgba(255,244,214,.34)'; c.lineWidth = 2; c.beginPath();
  for (let i = 0; i < 9; i++) {
    const yy = -rx + (i + 0.5) * rx * 0.22 + Math.sin(t * 0.5 + i) * rx * 0.03, half = rx * 0.95 * Math.sqrt(Math.max(0, 1 - (yy * yy) / (rx * rx)));
    if (half < rx * 0.2) continue;
    for (let k = 0; k <= 28; k++) { const x = -half + (k / 14) * half, y2 = yy + Math.sin((k / 28) * 9 + i * 2.1 + t * 0.7) * rx * 0.04 * Math.sin((k / 28) * Math.PI); if (k) c.lineTo(x, y2); else c.moveTo(x, y2); }
  }
  c.stroke();
  /* its rim wavers with the swell above */
  if (g < 0.9) {
    c.beginPath();
    for (let i = 0; i <= 72; i++) { const th = (i / 72) * TAU, r = rx * (1 + 0.022 * Math.sin(th * 7 + t * 1.1) + 0.014 * Math.sin(th * 13 - t * 1.7)); if (i) c.lineTo(Math.cos(th) * r, Math.sin(th) * r); else c.moveTo(Math.cos(th) * r, Math.sin(th) * r); }
    c.closePath(); c.strokeStyle = 'rgba(255,246,220,.9)'; c.lineWidth = 2.2; c.stroke();
  }
  }
  c.restore();
  /* the Twins, still out, in the middle of the window where the sky is darkest */
  constellation(c, 'gemini', cx - rx * 0.42, cy - ry * 0.56, rx * 0.6, ry * 0.62, 1, { rgb: GEM, a: a * (back ? 0.34 : 0.95) * (1 - g), t: S.still ? 0 : t, lines: 0.45 });
}

/** The window comes back as the end of the ascent's copy comes up the screen. */
function windowAlpha(S: Stage) { const z = boxOf(S, 'zone-up'); return z && S.up ? smooth(clamp01((S.H * 1.7 - (z.y + z.h)) / (S.H * 0.9))) : 0; }
/** How far it has opened into the whole view: it starts once the words are gone and is done as the bumper begins. */
function opened(S: Stage) { const z = boxOf(S, 'zone-up'); return z ? smooth(clamp01((S.H * 0.22 - (z.y + z.h)) / (S.H * 0.6))) : 0; }
/** How far the end of the ascent's copy has gone off the top: the window stands in front once the words are out of its way. */
function clear(S: Stage) { const z = boxOf(S, 'zone-up'); return z ? clamp01((S.H * 0.22 - (z.y + z.h)) / (S.H * 0.2)) : 0; }

function wipeAt(S: Stage, p: number) { return lerp(-40, S.H + 40, smooth(seg(p, 0.3, 0.62))); }

const FACE: Pt[] = [[-0.74, -0.5], [-0.9, -0.14], [-0.88, 0.02], [-1.16, 0.32], [-0.94, 0.42], [-0.99, 0.54], [-0.9, 0.61], [-0.96, 0.72], [-0.84, 0.98], [-0.45, 1.08], [0.25, 0.78], [0.82, 0.3], [0.9, -0.3], [0.5, -0.86], [-0.1, -0.98], [-0.56, -0.82]];
const HAIR: Pt[] = [[-0.68, -0.56], [-0.52, -0.98], [0.0, -1.13], [0.62, -1.02], [1.03, -0.56], [1.13, 0.05], [1.02, 0.62], [0.74, 1.04], [0.62, 0.62], [0.44, 0.22], [0.2, -0.08], [-0.06, -0.4], [-0.4, -0.6]];
const TORSO: Pt[] = [[-0.34, 0.74], [-0.8, 1.26], [-1.8, 1.72], [-2.15, 2.7], [2.35, 2.7], [2.08, 1.66], [1.12, 1.2], [0.56, 0.7]];

/**
 * The one who went down, up again: head and shoulders out of the swell,
 * hair wet and slicked back, the mask pushed up on the forehead, the face
 * turned to the sun and lit along its edge, rings going out from the neck
 * and the water still falling off him. He looks left, at the sun.
 */
function swimmer(S: Stage, x: number, y: number, r: number, up: number) {
  const { c, t } = S, lit = 'rgb(255,236,190)', suit = 'rgb(14,22,28)';
  for (let i = 0; i < 3; i++) { const q = S.still ? (i + 0.6) / 3 : (t * 0.22 + i / 3) % 1; c.strokeStyle = col('96,56,26', 0.55 * (1 - q) * up); c.lineWidth = 1.2; c.beginPath(); c.ellipse(x, y, r * (2.1 + q * 5.4), r * (0.36 + q * 1.1), 0, 0, TAU); c.stroke(); }
  c.save(); c.beginPath(); c.rect(x - r * 5, y - r * 8, r * 10, r * 8 + Math.sin(t * 1.4) * 1.5); c.clip();
  c.translate(x, y - r * 2.3 + (1 - up) * r * 3.4); c.scale(r, r);
  const w = (px: number) => px / r;
  c.lineJoin = 'round'; c.lineCap = 'round';
  /* the neck, in the shade of the head */
  c.fillStyle = 'rgb(84,52,40)'; c.fill(curve([[-0.42, 0.66], [-0.4, 1.2], [0.64, 1.16], [0.66, 0.4]], true, 0.1));
  /* the shoulders in the suit, the near one catching the sun */
  const torso = curve(TORSO, true, 0.14);
  c.fillStyle = suit; c.fill(torso);
  c.strokeStyle = 'rgba(255,236,190,.3)'; c.lineWidth = w(1.2); c.stroke(torso);
  c.strokeStyle = lit; c.lineWidth = w(2.2); c.stroke(curve([[-0.34, 0.74], [-0.8, 1.26], [-1.8, 1.72], [-2.15, 2.7]], false, 0.14));
  /* the collar */
  c.strokeStyle = 'rgba(255,236,190,.45)'; c.lineWidth = w(1.2); c.stroke(curve([[-0.4, 1.0], [0.1, 1.2], [0.64, 1.02]], false, 0.2));
  /* the head in profile: the face goes from sunlit at the front to shade at the ear */
  const face = curve(FACE, true, 0.13);
  c.fillStyle = lin(c, -1.15, 0, 0.5, 0, [[0, 'rgb(244,190,128)'], [0.3, 'rgb(190,126,84)'], [0.7, 'rgb(104,64,46)'], [1, 'rgb(66,42,34)']]); c.fill(face);
  /* the ear, the closed eye, the brow, the mouth */
  c.fillStyle = 'rgb(120,74,52)'; c.beginPath(); c.ellipse(0.3, 0.1, 0.13, 0.2, 0.15, 0, TAU); c.fill();
  c.strokeStyle = 'rgba(40,22,16,.8)'; c.lineWidth = w(1.3);
  c.beginPath(); c.ellipse(0.3, 0.1, 0.13, 0.2, 0.15, 1.2, 4.6); c.moveTo(-0.7, -0.04); c.quadraticCurveTo(-0.6, 0.02, -0.48, -0.04); c.moveTo(-0.8, -0.2); c.quadraticCurveTo(-0.64, -0.28, -0.46, -0.2); c.moveTo(-0.9, 0.61); c.lineTo(-0.72, 0.6); c.stroke();
  /* wet hair, slicked back and clinging at the nape */
  c.fillStyle = 'rgb(22,16,16)'; c.fill(curve(HAIR, true, 0.14));
  c.strokeStyle = 'rgba(255,214,150,.42)'; c.lineWidth = w(1.1);
  c.stroke(curve([[-0.4, -0.86], [0.2, -0.98], [0.78, -0.62], [0.98, 0.1], [0.84, 0.8]], false, 0.16));
  c.stroke(curve([[-0.3, -0.7], [0.2, -0.74], [0.62, -0.4], [0.8, 0.2], [0.7, 0.7]], false, 0.16));
  c.stroke(curve([[-0.1, -0.5], [0.3, -0.42], [0.56, -0.05], [0.6, 0.4]], false, 0.16));
  c.strokeStyle = lit; c.lineWidth = w(1.8); c.stroke(curve([[-0.68, -0.56], [-0.52, -0.98], [0.0, -1.13], [0.5, -1.06]], false, 0.14));
  /* the lit edge of the face, brow to throat */
  c.strokeStyle = lit; c.lineWidth = w(2.2); c.stroke(curve(FACE.slice(0, 10), false, 0.13));
  /* the mask pushed up on the forehead, its glass to the sun, the strap round the back of the head */
  c.strokeStyle = suit; c.lineWidth = 0.15; c.stroke(curve([[-0.5, -0.76], [0.3, -0.8], [0.9, -0.5], [1.1, -0.2]], false, 0.16));
  c.strokeStyle = 'rgba(206,232,240,.6)'; c.lineWidth = w(1); c.stroke(curve([[-0.5, -0.81], [0.3, -0.85], [0.9, -0.55], [1.12, -0.25]], false, 0.16));
  c.save(); c.translate(-0.74, -0.8); c.rotate(-0.3);
  c.fillStyle = suit; c.beginPath(); c.roundRect(-0.36, -0.27, 0.62, 0.54, 0.12); c.fill();
  c.strokeStyle = 'rgba(255,236,190,.55)'; c.lineWidth = w(1.2); c.stroke();
  c.fillStyle = 'rgb(255,240,204)'; c.beginPath(); c.roundRect(-0.37, -0.2, 0.12, 0.4, 0.05); c.fill();
  c.restore();
  /* the water still coming off him */
  const from: Pt[] = [[-1.14, 0.36], [-0.82, 1.02], [0.82, 1.02], [-1.0, -0.5], [0.3, 0.32], [-1.9, 1.9], [2.1, 1.8]];
  from.forEach(([dx, dy], i) => {
    const q = (t * (0.55 + 0.2 * hash(i)) + i * 0.37) % 1;
    c.fillStyle = col('255,246,220', 0.9 * (1 - q) * up); c.beginPath(); c.ellipse(dx, dy + 0.06 + q * q * 1.5, 0.04, 0.06 + q * 0.06, 0, 0, TAU); c.fill();
  });
  c.restore();
  /* where he stands in the water: a bright line round the chest */
  c.strokeStyle = col('255,250,230', 0.85 * up); c.lineWidth = 1.6; c.beginPath(); c.ellipse(x + r * 0.1, y, r * 2.2, r * 0.3, 0, 0, TAU); c.stroke();
}

function dawn(S: Stage) {
  const b = boxOf(S, 'bump-surface');
  if (!b || b.y > S.H * 1.1 || b.y + b.h < -S.H * 0.2) return;
  const { c, W, H, t } = S, p = bump('breaking-the-surface');
  const wy = wipeAt(S, p), ua = smooth(seg(p, 0.14, 0.3)) * clear(S);
  if (ua <= 0.01) return;
  const wave = (x: number) => wy + Math.sin(x * 0.021 + t * 2.1) * 7 + Math.sin(x * 0.0063 - t * 1.2) * 13;
  const wiping = wy < H + 24;

  const limit = wiping ? wy + 34 : 1e9;
  if (wy > -30) above();
  /* under the line the lens is still in the sea: dark teal, going gold only in the last of it under the surface, the light coming down in it. It is laid over the picture above, so nothing has to be cut to the line. */
  if (wiping) {
    c.save(); c.globalAlpha = ua;
    c.fillStyle = 'rgb(250,222,160)'; c.beginPath(); c.moveTo(0, wave(0)); for (let x = 12; x <= W + 12; x += 12) c.lineTo(x, wave(x)); c.lineTo(W + 12, wy + 21); c.lineTo(0, wy + 21); c.closePath(); c.fill();
    c.translate(0, Math.round(wy));
    cache(c, 'sea-dawn-under', `${W}x${H}`, [0, 20, W, H + 30], (k) => {
      k.fillStyle = lin(k, 0, 20, 0, H + 50, [[0, 'rgb(250,222,160)'], [0.03, 'rgb(240,198,128)'], [0.09, 'rgb(168,162,122)'], [0.2, 'rgb(62,120,118)'], [0.4, 'rgb(18,74,88)'], [0.7, 'rgb(8,46,60)'], [1, 'rgb(5,30,42)']]);
      k.fillRect(0, 20, W, H + 30);
      k.globalCompositeOperation = 'lighter';
      const n = W < 760 ? 5 : 9;
      for (let i = 0; i < n; i++) {
        const x0 = ((i + hash(i * 3.7)) / n) * W * 1.1, wd = 22 + hash(i * 5.1) * 64, len = H * (0.4 + 0.4 * hash(i * 9.3)), lean = -0.24 * len;
        k.fillStyle = lin(k, 0, 0, 0, len, [[0, 'rgba(255,214,140,.13)'], [0.5, 'rgba(255,214,140,.07)'], [1, 'rgba(255,214,140,0)']]);
        k.beginPath(); k.moveTo(x0, 20); k.lineTo(x0 + wd, 20); k.lineTo(x0 + wd * 1.6 + lean, len); k.lineTo(x0 + lean - wd * 0.3, len); k.closePath(); k.fill();
      }
      k.globalCompositeOperation = 'source-over';
    });
    c.restore();
    /* bubbles going up to the line */
    const nb = S.phone ? 10 : 18;
    c.lineWidth = 1;
    for (let i = 0; i < nb; i++) {
      const q = (hash(i * 9.3) + t * (0.07 + hash(i * 1.7) * 0.1)) % 1, x = hash(i * 4.1) * W + Math.sin(t * 1.3 + i) * 6, y = wave(x) + 8 + (1 - q) * H * 0.5;
      if (y > H + 10) continue;
      const r = 1.5 + hash(i * 2.9) * 5.5;
      c.strokeStyle = col('255,240,206', ua * 0.75 * Math.min(1, (1 - q) * 5)); c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke();
      if (r > 3.5) { c.beginPath(); c.arc(x, y, r * 0.6, -2.5, -1.5); c.stroke(); }
    }
  }

  /* what is above the waterline, which is going down past the eye: drawn first, and only as far down as the line has come */
  function above() {
  const bottom = b!.y + b!.h, seaH = Math.round(H * 0.44), hz = bottom - seaH, top = -20;
  c.save();

  /* the sky before sunrise with the last stars in it, and the sea from above going off to a level horizon: one picture */
  const sr = Math.min(H * 0.075, W * 0.12), sx = W * 0.5, hzi = Math.round(hz), skyH = Math.round(H * 0.82);
  const spread = (f: number) => lerp(sr * 0.8, sr * (S.phone ? 3 : 4.6), f);
  if (hzi - skyH > top) { c.fillStyle = 'rgb(46,56,96)'; c.fillRect(0, top, W, hzi - skyH - top + 2); }
  c.save(); c.translate(0, hzi);
  cache(c, 'sea-dawn-sky', `${W}x${H}`, [0, -skyH, W, skyH + seaH], (k) => {
    k.fillStyle = lin(k, 0, -skyH, 0, 0, [[0, 'rgb(46,56,96)'], [0.45, 'rgb(128,108,132)'], [0.8, 'rgb(232,176,124)'], [1, 'rgb(255,226,168)']]); k.fillRect(0, -skyH, W, skyH);
    for (let i = 0; i < 46; i++) { const f = hash(i * 5.3) * 0.5, s = 0.8 + hash(i * 2.1) * 1.2; k.fillStyle = col(GEM, (0.75 - f) * (0.3 + 0.7 * hash(i * 9.7))); k.fillRect(hash(i * 3.7) * W, -skyH + f * skyH, s, s); }
    glow(k, sx, 0, sr * 7, '255,214,150', 0.5);
    k.fillStyle = lin(k, 0, 0, 0, seaH, [[0, 'rgb(190,128,76)'], [0.08, 'rgb(206,150,92)'], [0.4, 'rgb(220,174,110)'], [0.72, 'rgba(226,190,130,.9)'], [1, 'rgba(228,196,140,0)']]); k.fillRect(0, 0, W, seaH);
    k.strokeStyle = 'rgba(96,56,26,.6)'; k.lineWidth = 1; k.beginPath(); k.moveTo(0, 0); k.lineTo(W, 0); k.stroke();
    /* the glitter path: a band of water lit under the sun, widening toward the eye */
    const bands = 20, bh = seaH / bands;
    for (let j = 0; j < bands; j++) {
      const f = (j + 0.5) / bands, half = spread(f) * 1.7, a = 0.5 * (1 - f * 0.8) * (1 - smooth(seg(f, 0.7, 1)));
      k.fillStyle = lin(k, sx - half, 0, sx + half, 0, [[0, 'rgba(255,238,196,0)'], [0.3, col('255,238,196', a * 0.5)], [0.5, col('255,244,214', a)], [0.7, col('255,238,196', a * 0.5)], [1, 'rgba(255,238,196,0)']]);
      k.fillRect(sx - half, j * bh, half * 2, bh + 0.5);
    }
  });
  c.restore();
  const gw = S.phone ? W * 0.56 : Math.min(W * 0.26, 380);
  constellation(c, 'gemini', S.phone ? W * 0.06 : W * 0.1, H * 0.05, gw, H * 0.2, 1, { rgb: GEM, a: 0.95 * (1 - smooth(seg(p, 0.7, 0.98))), t: S.still ? 0 : t, lines: 0.45, w: 0.9 });
  /* the sun coming over the edge of the sea */
  const sy = hz + sr * (0.7 - 1.0 * smooth(seg(p, 0.55, 1)));
  c.save(); c.beginPath(); c.rect(0, top, W, hz - top); c.clip(); c.fillStyle = 'rgb(255,248,226)'; c.beginPath(); c.arc(sx, sy, sr, 0, TAU); c.fill(); c.restore();

  /* the swell, as on the opening: each line a crest, shaded above and lit below, closer together toward the horizon */
  const N = S.phone ? 14 : 17, step = S.phone ? 15 : 24;
  c.lineCap = 'round';
  for (let k = 1; k < N; k++) {
    const f = k / N, y = hz + seaH * Math.pow(f, 1.7), amp = 1 + 8 * f, fade = 1 - smooth(seg(f, 0.72, 1));
    if (y < -20 || y > H + 20 || y > limit || fade < 0.02) continue;
    for (let pass = 0; pass < 2; pass++) {
      c.beginPath();
      let down = false;
      for (let x = -step; x <= W + step; x += step) {
        const yy = y + swell(x, f, t) * amp + (pass ? 1.2 + 2 * f : 0);
        const on = noise(x * 0.0042 / (0.35 + f) + k * 5.7 + t * 0.03) > 0.36;
        if (on && down) c.lineTo(x, yy); else if (on) c.moveTo(x, yy);
        down = on;
      }
      c.strokeStyle = pass ? col('255,240,204', 0.5 * fade) : col('96,56,26', (0.2 + 0.3 * f) * fade);
      c.lineWidth = pass ? 0.8 + f : 0.7 + 1.0 * f; c.stroke();
    }
  }
  /* the glints on the glitter path */
  const G = S.phone ? 60 : 96;
  for (let i = 0; i < G; i++) {
    const f = Math.pow(hash(i * 3.1), 1.8) * 0.86, y = hz + seaH * f + 2;
    if (y < -10 || y > H + 10 || y > limit) continue;
    const tw = Math.max(0, Math.sin(t * (1.2 + hash(i) * 2.6) + i * 1.7)), a = tw * tw * (0.95 - 0.4 * f);
    if (a < 0.03) continue;
    const g1 = hash(i * 7.7) + hash(i * 1.3) - 1, x = sx + g1 * spread(f), w = (2.5 + 18 * f) * (0.5 + hash(i * 5.9));
    const yy = y + swell(x, f, t) * (1 + 8 * f);
    c.strokeStyle = i % 3 ? col('255,252,238', a) : col('255,222,150', a);
    c.lineWidth = 1.2 + 2.2 * f;
    c.beginPath(); c.moveTo(x - w, yy); c.lineTo(x + w, yy); c.stroke();
  }

  /* the diver, up */
  const up = smooth(seg(p, 0.56, 0.84));
  if (up > 0.01) swimmer(S, sx + (S.phone ? W * 0.24 : H * 0.34), hz + seaH * 0.5, Math.min(H * 0.046, W * 0.09), up);
  c.restore();
  }

  /* the water still running off the glass above the line: drops with their tracks behind them */
  const wet = smooth(seg(p, 0.3, 0.36)) * (1 - smooth(seg(p, 0.68, 0.92)));
  if (wet > 0.01) {
    const nd = S.phone ? 9 : 16;
    for (let i = 0; i < nd; i++) {
      const x = (i + 0.2 + 0.6 * hash(i * 6.7)) / nd * W, k = 0.3 + 0.62 * hash(i * 2.3);
      const y = Math.min(wave(x) - 10, wy * k + seg(p, 0.5, 0.92) * 60 * hash(i * 4.9)), r = 3 + hash(i * 8.1) * 3.5, len = 26 + hash(i * 3.3) * 70;
      if (y < 6) continue;
      c.strokeStyle = col('255,255,255', 0.2 * wet); c.lineWidth = r * 0.5; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, Math.max(0, y - len)); c.lineTo(x, y - r); c.stroke();
      c.fillStyle = col('255,255,255', 0.2 * wet); c.strokeStyle = col('255,255,255', 0.8 * wet); c.lineWidth = 1.1;
      c.beginPath(); c.moveTo(x, y - r * 1.9); c.quadraticCurveTo(x + r * 1.1, y - r * 0.2, x + r * 0.7, y + r * 0.5); c.arc(x, y + r * 0.3, r * 0.74, 0.3, Math.PI - 0.3); c.quadraticCurveTo(x - r * 1.1, y - r * 0.2, x, y - r * 1.9); c.fill(); c.stroke();
      c.beginPath(); c.arc(x, y + r * 0.2, r * 0.4, -2.6, -1.6); c.stroke();
    }
  }
  /* the waterline itself, a meniscus on the glass: the film above it, the bright lip, and the dark underside of the surface just below */
  if (wy < H + 30) {
    const line = () => { c.beginPath(); for (let x = 0; x <= W; x += 12) { if (x) c.lineTo(x, 0 + wave(x)); else c.moveTo(x, wave(x)); } };
    c.lineJoin = 'round';
    c.save(); c.translate(0, -5); line(); c.strokeStyle = 'rgba(255,255,255,.28)'; c.lineWidth = 9; c.stroke(); c.restore();
    c.save(); c.translate(0, 6); line(); c.strokeStyle = 'rgba(8,46,60,.5)'; c.lineWidth = 6; c.stroke(); c.restore();
    c.save(); c.translate(0, 12); line(); c.strokeStyle = 'rgba(255,236,190,.5)'; c.lineWidth = 3; c.stroke(); c.restore();
    line(); c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = 3; c.stroke();
  }
}

export const ascent: Part = {
  setup() {
    plate('p-cave'); markEl('zone-up', 'section.zone.up'); markEl('bump-surface', '[data-bumper-name="breaking-the-surface"]');
  },
  back(S) {
    const a = windowAlpha(S);
    const k = a * 0.6 * (1 - clear(S));
    if (k > 0.01) goldWindow(S, k, 0, true);
  },
  front(S) {
    cave(S);
    const a = windowAlpha(S), k = clear(S);
    const sb = boxOf(S, 'bump-surface');
    if (a > 0.01 && k > 0.01 && sb && sb.y + sb.h > S.H * 0.86 && bump('breaking-the-surface') < 0.31) goldWindow(S, a * k, opened(S));
    dawn(S);
  },
};

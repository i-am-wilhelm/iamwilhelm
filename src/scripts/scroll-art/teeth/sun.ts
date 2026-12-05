/**
 * Questions Wearing Teeth: the black sun (sol niger), and the belt.
 *
 * The sun is half in the floor of the deepest room: a black disc with a
 * real corona, streamers of unequal length, a thin bright ring at the limb,
 * two or three prominences standing off it, and its eclipse light lying
 * along the floor. Dug at, it goes red, then orange, then gold. Lifted, it
 * is the morning.
 *
 * Beside the neuroscience there is a head in profile, cut away to the
 * brain, with the cingulate drawn as what its name says it is: a belt round
 * the middle. Press and hold, and the belt is cinched a hole tighter.
 */
import { env } from './env';
import type { RGB } from './env';
import { phrase, reach } from '../kit';
import { bump } from './bump';
import { Layer, TAU, blob, glow, hash, lerp, limb, lit, mix, rgb, ss } from './pen';
import type { Pt } from './pen';

const RING = 'AVRVM · NOSTRVM · NON · EST · AVRVM · VVLGI · ';
function ringText(str: string, rad: number, a: number) {
  const e = env(), c = e.ctx, n = str.length, fs = Math.max(7, Math.min(rad * 0.12, (TAU * rad) / n * 0.78));
  c.font = '600 ' + fs.toFixed(1) + 'px ' + e.SERIF; c.fillStyle = rgb([255, 242, 212], 0.82 * a); c.textAlign = 'center'; c.textBaseline = 'middle';
  for (let i = 0; i < n; i++) { c.save(); c.rotate((i / n) * TAU); c.translate(0, -rad); c.fillText(str[i], 0, 0); c.restore(); }
  c.textAlign = 'start'; c.textBaseline = 'alphabetic';
}
function mandala(x: number, y: number, r: number, a: number) {
  const e = env(), c = e.ctx, T = e.reduce ? 0 : e.T, len = Math.hypot(e.W, e.H);
  c.save(); c.translate(x, y);
  c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 16; i++) {
    const an = T * 0.02 + (i * TAU) / 16, g = c.createLinearGradient(0, 0, Math.cos(an) * len * 0.7, Math.sin(an) * len * 0.7);
    g.addColorStop(0, rgb([255, 222, 150], 0.1 * a)); g.addColorStop(1, rgb([255, 222, 150], 0));
    c.fillStyle = g; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, len * 0.7, an - 0.022, an + 0.022); c.closePath(); c.fill();
  }
  c.globalCompositeOperation = 'source-over';
  c.strokeStyle = rgb([255, 240, 200], 0.55 * a); c.lineWidth = 1;
  for (const k of [1.5, 2.25, 3.2]) { c.beginPath(); c.arc(0, 0, r * k, 0, TAU); c.stroke(); }
  c.save(); c.rotate(-T * 0.03);
  for (let i = 0; i < 8; i++) { c.rotate(TAU / 8); c.beginPath(); c.ellipse(r * 2.72, 0, r * 0.46, r * 0.18, 0, 0, TAU); c.stroke(); }
  c.restore();
  c.rotate(T * 0.012); ringText(RING, r * 1.87, a);
  c.restore();
}

/** The corona: streamers of unequal length, longest along one axis as a real one is. Painted once for each step of its heat. */
const coronaL = new Layer();
function paintCorona(c: CanvasRenderingContext2D, r: number, lt: number) {
  const fire = mix([255, 70, 30], [255, 208, 120], lt);
  c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 40; i++) {
    const an = (i / 40) * TAU + hash(i * 3.1) * 0.12, eq = Math.abs(Math.cos(an - 0.35));
    const len = r * (0.7 + 3.4 * hash(i * 7.7) * (0.25 + 0.75 * eq * eq) + 1.1 * lt), w = 0.03 + 0.07 * hash(i * 1.9);
    const x0 = Math.cos(an) * r * 0.96, y0 = Math.sin(an) * r * 0.96, x1 = Math.cos(an) * (r + len), y1 = Math.sin(an) * (r + len);
    const g = c.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, rgb(mix(fire, [255, 240, 220], 0.35), 0.5)); g.addColorStop(0.35, rgb(fire, 0.2)); g.addColorStop(1, rgb(fire, 0));
    c.fillStyle = g; c.beginPath(); c.moveTo(Math.cos(an - w) * r * 0.97, Math.sin(an - w) * r * 0.97); c.lineTo(x1, y1); c.lineTo(Math.cos(an + w) * r * 0.97, Math.sin(an + w) * r * 0.97); c.closePath(); c.fill();
  }
}
export function goldSun(s: number, morning: number) {
  const vis = ss(8.85, 9.15, s); if (vis < 0.01) return;
  const e = env(), c = e.ctx, { W, H, M } = e, S = e.S, T = e.reduce ? 0 : e.T;
  const bs = e.blackSun(), lt = Math.max(S.dig, ss(9.95, 10.4, s)), lift = ss(9.95, 10.95, s), le = 1 - Math.pow(1 - lift, 2.2);
  const sx = e.wide ? 0.74 * W : 0.7 * W, sy = H * (e.wide ? 0.36 : 0.3);
  const x = lerp(bs.x, sx, ss(9.95, 10.7, s)), y = lerp(bs.y - S.dig * bs.r * 0.7 - (bump['the-lift'] || 0) * bs.r * 1.75, sy, le), r = lerp(bs.r, M * 0.085, lift);
  const core: RGB = lt < 0.33 ? mix([7, 4, 5], [120, 20, 12], lt / 0.33) : lt < 0.66 ? mix([120, 20, 12], [240, 110, 40], (lt - 0.33) / 0.33) : mix([240, 110, 40], [255, 214, 120], (lt - 0.66) / 0.34);
  const c2 = mix(core, [255, 248, 226], morning * 0.75), fire = mix([255, 70, 30], [255, 208, 120], lt);
  const floorY = e.floorAt(bs.x, s, 1);
  /* its light on the floor: a long low pool, the colour of an eclipse */
  if (lift < 0.25) {
    const fa = vis * (1 - lift * 4);
    c.save(); c.globalCompositeOperation = 'lighter'; c.translate(x, floorY); c.scale(1, 0.16);
    glow(c, 0, 0, r * (4.5 + 5 * lt), fire, (0.3 + 0.35 * lt) * fa); c.restore();
    c.globalCompositeOperation = 'lighter'; c.lineWidth = 1.2;
    for (let i = 0; i < 13; i++) { const an = Math.PI + (i / 12) * Math.PI, ln = r * (2.4 + 5 * S.dig) * (0.6 + 0.4 * Math.sin(i * 7.3)); c.strokeStyle = rgb(mix([255, 96, 50], [255, 196, 96], lt), (0.22 + 0.4 * S.dig) * fa); c.beginPath(); c.moveTo(x + Math.cos(an) * r, floorY); c.lineTo(x + Math.cos(an) * ln, floorY + Math.abs(Math.sin(an)) * ln * 0.22 + 1); c.stroke(); }
    c.globalCompositeOperation = 'source-over';
  }
  c.save();
  if (lift < 0.25) { const clipB = lerp(floorY, H * 2, lift * 4); c.beginPath(); c.rect(0, 0, W, clipB); c.clip(); }
  c.globalCompositeOperation = 'lighter';
  /* once it is up there is one wide light round it, not two laid over each other */
  const one = ss(0.5, 0.8, lift);
  if (one < 0.99) glow(c, x, y, r * lerp(2.2, 7, Math.max(lt * 0.7, lift)), mix([255, 80, 36], [255, 204, 116], lt), (0.2 + 0.5 * lt) * vis * (1 - one));
  if (lift > 0.15) glow(c, x, y, M * 0.95, [255, 200, 118], 0.46 * ss(10.15, 10.9, s) * (1 - morning * 0.45) + 0.2 * ss(10.95, 11.45, s) + 0.34 * one * vis);
  /* the corona: streamers of unequal length, longest along one axis as a real one is */
  const ca = vis * (1 - morning * 0.55), r0 = M * 0.085, ql = Math.round(lt * 14) / 14, breathe = 1 + 0.012 * Math.sin(T * 0.8);
  coronaL.ensure([Math.round(r0), ql].join(), [-r0 * 6.4, -r0 * 6.4, r0 * 12.8, r0 * 12.8], Math.min(e.DPR, 1.5), (lc) => paintCorona(lc, r0, ql));
  c.save(); c.translate(x, y); c.scale((r / r0) * breathe, (r / r0) * breathe); coronaL.draw(c, ca); c.restore();
  /* prominences: loops of fire standing off the limb */
  c.lineCap = 'round';
  for (let i = 0; i < 4; i++) {
    const an = -2.5 + i * 0.62 + hash(i * 9.3) * 0.2, pr = r * (0.1 + 0.07 * hash(i * 4.4)) * (1 + 0.15 * Math.sin(T * 1.1 + i));
    const px = x + Math.cos(an) * (r + pr * 0.5), py = y + Math.sin(an) * (r + pr * 0.5);
    c.strokeStyle = rgb(mix([255, 110, 90], [255, 220, 150], lt), 0.6 * ca); c.lineWidth = Math.max(0.8, r * 0.014);
    c.beginPath(); c.ellipse(px, py, pr * 1.2, pr * 0.5, an + Math.PI / 2 + (i % 2 ? 0.5 : -0.4), Math.PI * 0.95, Math.PI * 2.05); c.stroke();
  }
  c.globalCompositeOperation = 'source-over';
  /* the disc */
  const dg = c.createRadialGradient(x - r * 0.25, y - r * 0.3, 0, x, y, r); dg.addColorStop(0, rgb(mix(c2, [255, 255, 240], 0.25 * lt), vis)); dg.addColorStop(0.75, rgb(c2, vis)); dg.addColorStop(1, rgb(mix(c2, [60, 10, 6], 0.35 * (1 - morning)), vis));
  c.fillStyle = dg; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
  /* the bright thread of the limb: all there is to see of a sun that is covered */
  c.strokeStyle = rgb(mix([255, 120, 70], [255, 236, 190], lt), (0.85 - 0.5 * lt) * vis * (1 - morning)); c.lineWidth = Math.max(1.2, r * 0.035); c.beginPath(); c.arc(x, y, r * 1.005, 0, TAU); c.stroke();
  c.restore();
  const mand = ss(10.45, 11.1, s); if (mand > 0.01) mandala(x, y, r, mand);
}

/* ---------- the belt ---------- */
let rB: Range | null | undefined;
export function belt(s: number) {
  if (s < 8.8 || s > 10.1) return;
  const e = env(), c = e.ctx, { W, H, M } = e, S = e.S, T = e.reduce ? 0 : e.T;
  if (rB === undefined) rB = phrase(document.querySelector('#will'), "There's a strip of your brain");
  const a = reach(rB ?? null, 0.95, 0.6) * (1 - ss(9.86, 10.02, s)) * (1 - Math.min(1, (bump['the-lift'] || 0) * 5)); if (a < 0.01) return;
  const bs = e.blackSun(), u = M * (e.wide ? 0.15 : 0.19), cx = e.wide ? bs.x + M * 0.02 : W * 0.5, cy = e.wide ? H * 0.36 : H * 0.3;
  const dig = S.dig;
  const P = (x: number, y: number): Pt => [x * u, y * u];
  c.save(); c.translate(cx, cy); c.globalAlpha = a; c.lineCap = 'round'; c.lineJoin = 'round';
  /* the head: a dark mass against the wall, lit from under by the thing in the floor */
  const hd = new Path2D();
  blob(hd, [P(-0.6, -0.58), P(-0.78, -0.22), P(-0.8, 0.0), P(-1.0, 0.27), P(-0.84, 0.36), P(-0.88, 0.5), P(-0.83, 0.63), P(-0.8, 0.86), P(-0.5, 1.02), P(-0.02, 0.84), P(-0.02, 1.45), P(0.64, 1.45), P(0.68, 0.72), P(0.96, 0.1), P(0.82, -0.6), P(0.22, -1.0), P(-0.34, -0.9)], 0.5);
  const fire = mix([255, 84, 40], [255, 204, 116], dig);
  lit(c, hd, [20, 13, 16], { x: bs.x - cx, y: bs.y - cy, col: fire, a: 0.9 }, 0, 0, Math.max(1.2, u * 0.022), 0.35);
  c.save(); c.clip(hd);
  /* the cut: the inside of the skull, and the brain in it */
  const br = new Path2D();
  blob(br, [P(-0.6, -0.2), P(-0.42, -0.66), P(0.15, -0.84), P(0.62, -0.64), P(0.84, -0.14), P(0.62, 0.14), P(0.12, 0.2), P(-0.3, 0.1), P(-0.57, 0.03)], 0.6);
  c.fillStyle = 'rgb(8,5,7)'; c.save(); c.translate(0, 0); c.lineWidth = u * 0.07; c.strokeStyle = 'rgb(8,5,7)'; c.stroke(br); c.restore();
  const bg = c.createRadialGradient(0.1 * u, -0.2 * u, 0, 0.1 * u, -0.3 * u, u); bg.addColorStop(0, rgb(mix([96, 56, 58], [150, 96, 70], dig))); bg.addColorStop(1, rgb([52, 30, 36]));
  c.fillStyle = bg; c.fill(br);
  /* the folds */
  c.save(); c.clip(br); c.strokeStyle = 'rgba(14,8,10,.7)'; c.lineWidth = Math.max(0.8, u * 0.014);
  for (let i = 0; i < 15; i++) {
    const an = Math.PI * (1.02 + (i / 14) * 0.98), r0 = 0.5 + 0.06 * hash(i * 3.3), r1 = 0.95, ax = 0.1, ay = -0.14; c.beginPath();
    for (let k = 0; k <= 6; k++) { const t = k / 6, rr = lerp(r0, r1, t), aa = an + Math.sin(t * 7 + i * 2.2) * 0.07; const q = P(ax + Math.cos(aa) * rr * 0.86, ay + Math.sin(aa) * rr * 0.8); if (k) c.lineTo(q[0], q[1]); else c.moveTo(q[0], q[1]); }
    c.stroke();
  }
  c.restore();
  /* the cerebellum, the stem */
  const cb = new Path2D(); cb.ellipse(0.56 * u, 0.3 * u, 0.25 * u, 0.17 * u, -0.2, 0, TAU); c.fillStyle = 'rgb(66,40,44)'; c.fill(cb);
  c.save(); c.clip(cb); c.strokeStyle = 'rgba(14,8,10,.6)'; c.lineWidth = 1; for (let i = 0; i < 7; i++) { c.beginPath(); c.moveTo(0.3 * u, (0.18 + i * 0.045) * u); c.quadraticCurveTo(0.56 * u, (0.14 + i * 0.05) * u, 0.82 * u, (0.22 + i * 0.04) * u); c.stroke(); } c.restore();
  const stem = new Path2D(); limb(stem, 0.2 * u, 0.12 * u, 0.1 * u, 0.3 * u, 0.5 * u, 0.065 * u); limb(stem, 0.3 * u, 0.5 * u, 0.065 * u, 0.36 * u, 1.3 * u, 0.045 * u); c.fillStyle = 'rgb(74,46,48)'; c.fill(stem);
  /* the corpus callosum: the pale arch the belt lies along */
  const ax = 0.1 * u, ay = -0.1 * u, a0 = Math.PI * 0.93, a1 = Math.PI * 2.06, rc = 0.3 * u;
  c.strokeStyle = 'rgb(160,132,122)'; c.lineWidth = u * 0.075; c.beginPath(); c.ellipse(ax, ay, rc * 1.12, rc * 0.78, 0, a0, a1); c.stroke();
  c.fillStyle = 'rgb(26,15,18)'; c.beginPath(); c.ellipse(ax, ay + u * 0.02, rc * 0.92, rc * 0.5, 0, 0, TAU); c.fill();
  c.restore();
  /* the belt: leather, stitched, buckled at the front of the middle. Held, it draws in and the tail runs out through the buckle */
  const pulse = e.reduce ? 0 : Math.sin(T * 5) * 0.012 * dig, tight = 1 - 0.09 * dig + pulse, rb = rc * 1.42 * tight, ry = rb * 0.74, b0 = Math.PI * 0.86, b1 = Math.PI * 2.14;
  const leather = mix([124, 66, 40], [236, 178, 84], dig), at = (an: number, k = 1): Pt => [ax + Math.cos(an) * rb * 1.12 * k, ay + Math.sin(an) * ry * k];
  c.strokeStyle = 'rgba(0,0,0,.6)'; c.lineWidth = u * 0.15; c.beginPath(); c.ellipse(ax, ay + u * 0.012, rb * 1.12, ry, 0, b0, b1); c.stroke();
  c.strokeStyle = rgb(leather); c.lineWidth = u * 0.115; c.beginPath(); c.ellipse(ax, ay, rb * 1.12, ry, 0, b0, b1); c.stroke();
  c.strokeStyle = rgb(mix(leather, [255, 236, 190], 0.5), 0.8); c.lineWidth = Math.max(0.7, u * 0.008); c.setLineDash([u * 0.03, u * 0.03]);
  for (const k of [0.9, 1.1]) { c.beginPath(); c.ellipse(ax, ay, rb * 1.12 * k, ry * k, 0, b0, b1); c.stroke(); }
  c.setLineDash([]);
  /* punched holes, back along the strap */
  c.fillStyle = 'rgba(10,6,6,.85)'; for (let i = 0; i < 5; i++) { const q = at(Math.PI * (1.52 + i * 0.075)); c.beginPath(); c.arc(q[0], q[1], Math.max(0.9, u * 0.014), 0, TAU); c.fill(); }
  /* the buckle, at the place the papers mean */
  const ban = Math.PI * 1.3, bq = at(ban), tan = Math.atan2(Math.cos(ban) * ry, -Math.sin(ban) * rb * 1.12);
  c.save(); c.translate(bq[0], bq[1]); c.rotate(tan);
  /* the tail of the strap, pulled further through the harder it is held */
  const tail = u * (0.16 + 0.26 * dig);
  c.strokeStyle = rgb(mix(leather, [0, 0, 0], 0.25)); c.lineWidth = u * 0.085; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-tail * 0.5, -u * 0.05, -tail, -u * (0.1 + 0.05 * dig)); c.stroke();
  c.strokeStyle = rgb(mix([196, 170, 130], [255, 238, 170], dig)); c.lineWidth = Math.max(1.4, u * 0.026); c.strokeRect(-u * 0.085, -u * 0.095, u * 0.17, u * 0.19);
  c.beginPath(); c.moveTo(-u * 0.085, 0); c.lineTo(u * 0.07, 0); c.stroke();
  c.restore();
  c.globalCompositeOperation = 'lighter'; glow(c, bq[0], bq[1], u * (0.3 + 0.5 * dig), [255, 196, 110], 0.25 + 0.5 * dig); c.globalCompositeOperation = 'source-over';
  /* its name, from the page's own line */
  c.font = '600 ' + Math.max(8, Math.round(u * 0.085)) + 'px ' + e.MONO; c.textAlign = 'left'; c.fillStyle = rgb([255, 190, 140], 0.75);
  const lq = at(ban, 1.0); c.strokeStyle = rgb([255, 190, 140], 0.45); c.lineWidth = 1; c.beginPath(); c.moveTo(lq[0] - u * 0.1, lq[1] - u * 0.12); c.lineTo(-u * 0.95, -u * 1.02); c.lineTo(-u * 1.12, -u * 1.02); c.stroke();
  c.textAlign = 'right'; c.fillText('CINGULUM', -u * 1.16, -u * 0.99); c.textAlign = 'start';
  c.restore();
}

/**
 * Questions Wearing Teeth: Room I, the masks (prosopon). Carved faces in
 * the manner of the Greek theatre: a cut mouth, cut eye holes, a heavy brow,
 * hair in ridges, cords at the temples. Six of them: the tragic one, the
 * comic one, the father's with its beard, the smooth one for work, the one
 * for the person you wanted, and the one that says it is fine.
 *
 * Each is carved once per direction of light (from the left, the right,
 * above, below, and unlit) and the page lays down the two that face the
 * lamp, so the relief turns as the lamp moves. The embers in the eye holes
 * are drawn live: they follow the lamp, and when the room is answered they
 * drop, turn gold, and go up with the masks like ash.
 */
import { env } from './env';
import type { RGB } from './env';
import { Layer, TAU, bell, blob, clamp, glow, lit, mix, oval, rgb } from './pen';
import type { Pt } from './pen';

type C2 = CanvasRenderingContext2D;
type Face = { out: Path2D; raised: Path2D[]; holes: Path2D[]; lines: Pt[][]; cords: boolean };
const KINDS = 6, U = 84, SW = 1.7, SH = 2.5;

const eye = (x: number, y: number, w: number, up: number, dn: number, tilt: number) => { const p = new Path2D(), c = Math.cos(tilt), s = Math.sin(tilt); const q = (a: number, b: number): Pt => [x + a * c - b * s, y + a * s + b * c]; const l = q(-w, 0), r = q(w, 0), t = q(0, -up), b = q(0, dn); p.moveTo(l[0], l[1]); p.quadraticCurveTo(t[0], t[1], r[0], r[1]); p.quadraticCurveTo(b[0], b[1], l[0], l[1]); p.closePath(); return p; };
const brow = (sx: number, y: number, lift: number, drop: number, th: number) => { const p = new Path2D(); blob(p, [[sx * 0.05, y + drop], [sx * 0.2, y - lift - th], [sx * 0.37, y - th * 0.4 + lift * 0.2], [sx * 0.36, y + th * 0.5 + lift * 0.3], [sx * 0.2, y - lift + th * 0.4], [sx * 0.06, y + drop + th]], 0.6); return p; };
const nose = (len: number, w: number) => { const p = new Path2D(); blob(p, [[-0.035, -0.2], [0.035, -0.2], [w * 0.7, len - 0.07], [w, len], [0, len + 0.045], [-w, len], [-w * 0.7, len - 0.07]], 0.5); return p; };
function face(kind: number): Face {
  const out = new Path2D(), raised: Path2D[] = [], holes: Path2D[] = [], lines: Pt[][] = [];
  const ring = (pts: Pt[], grow: number, cy: number) => { const p = new Path2D(); blob(p, pts.map(([x, y]) => [x * grow, cy + (y - cy) * grow] as Pt), 0.7); return p; };
  const hole = (pts: Pt[]) => { const p = new Path2D(); blob(p, pts, 0.7); return p; };
  const hair = (n: number, y: number, r: number, spread: number) => { for (let i = 0; i < n; i++) { const t = (i + 0.5) / n - 0.5, p = new Path2D(); oval(p, t * spread, y + Math.abs(t) * Math.abs(t) * 1.3, r, r * 1.25, t * 1.4); raised.push(p); } };
  if (kind === 0) { /* tragic: the tall onkos of hair, brows pulled up in the middle, the mouth a open frown */
    blob(out, [[0, -0.92], [0.4, -0.84], [0.52, -0.3], [0.47, 0.25], [0.3, 0.62], [0, 0.74], [-0.3, 0.62], [-0.47, 0.25], [-0.52, -0.3], [-0.4, -0.84]], 0.7);
    hair(7, -0.72, 0.085, 0.86); hair(6, -0.58, 0.075, 0.74);
    raised.push(brow(1, -0.3, -0.07, -0.05, 0.05), brow(-1, -0.3, -0.07, -0.05, 0.05), nose(0.14, 0.085));
    const m: Pt[] = [[-0.2, 0.52], [-0.17, 0.33], [0, 0.26], [0.17, 0.33], [0.2, 0.52], [0, 0.46]];
    raised.push(ring(m, 1.32, 0.4)); holes.push(hole(m), eye(-0.2, -0.13, 0.125, 0.05, 0.07, 0.3), eye(0.2, -0.13, 0.125, 0.05, 0.07, -0.3));
    lines.push([[-0.16, -0.46], [0, -0.5], [0.16, -0.46]], [[-0.1, 0.16], [-0.24, 0.3], [-0.27, 0.46]], [[0.1, 0.16], [0.24, 0.3], [0.27, 0.46]]);
  } else if (kind === 1) { /* comic: the trumpet grin, arched brows, a snub nose */
    blob(out, [[0, -0.72], [0.4, -0.64], [0.55, -0.2], [0.52, 0.28], [0.32, 0.64], [0, 0.72], [-0.32, 0.64], [-0.52, 0.28], [-0.55, -0.2], [-0.4, -0.64]], 0.7);
    hair(8, -0.6, 0.07, 0.8);
    raised.push(brow(1, -0.3, 0.09, 0.03, 0.045), brow(-1, -0.3, 0.09, 0.03, 0.045), nose(0.08, 0.1));
    const m: Pt[] = [[-0.3, 0.24], [0, 0.3], [0.3, 0.24], [0.24, 0.47], [0, 0.56], [-0.24, 0.47]];
    raised.push(ring(m, 1.25, 0.4)); holes.push(hole(m), eye(-0.2, -0.12, 0.12, 0.09, 0.02, -0.12), eye(0.2, -0.12, 0.12, 0.09, 0.02, 0.12));
    const ck = new Path2D(); oval(ck, -0.33, 0.14, 0.1, 0.075, -0.4); raised.push(ck); const ck2 = new Path2D(); oval(ck2, 0.33, 0.14, 0.1, 0.075, 0.4); raised.push(ck2);
    lines.push([[-0.2, -0.47], [0, -0.44], [0.2, -0.47]]);
  } else if (kind === 2) { /* the father: a straight heavy brow, a shut mouth, a beard in ridges */
    blob(out, [[0, -0.74], [0.42, -0.64], [0.5, -0.2], [0.46, 0.3], [0.36, 0.72], [0.14, 1.06], [0, 1.12], [-0.14, 1.06], [-0.36, 0.72], [-0.46, 0.3], [-0.5, -0.2], [-0.42, -0.64]], 0.6);
    hair(6, -0.6, 0.08, 0.76);
    const b = new Path2D(); blob(b, [[-0.4, -0.28], [0, -0.33], [0.4, -0.28], [0.38, -0.2], [0, -0.23], [-0.38, -0.2]], 0.5); raised.push(b, nose(0.17, 0.08));
    for (let i = 0; i < 7; i++) { const t = (i - 3) / 3, p = new Path2D(); blob(p, [[t * 0.3 - 0.03, 0.42 + Math.abs(t) * 0.02], [t * 0.3 + 0.03, 0.42 + Math.abs(t) * 0.02], [t * 0.2 + 0.03, 1.02 - Math.abs(t) * 0.24], [t * 0.2 - 0.03, 1.02 - Math.abs(t) * 0.24]], 0.6); raised.push(p); }
    const mu = new Path2D(); blob(mu, [[-0.26, 0.3], [0, 0.22], [0.26, 0.3], [0.22, 0.4], [0, 0.34], [-0.22, 0.4]], 0.7); raised.push(mu);
    holes.push(hole([[-0.11, 0.37], [0, 0.35], [0.11, 0.37], [0, 0.4]]), eye(-0.2, -0.11, 0.12, 0.035, 0.05, 0.06), eye(0.2, -0.11, 0.12, 0.035, 0.05, -0.06));
    lines.push([[-0.2, -0.45], [0.2, -0.45]], [[-0.24, -0.52], [0.24, -0.52]]);
  } else if (kind === 3) { /* the one for work: smooth, level, a band across the forehead, nothing given away */
    blob(out, [[0, -0.7], [0.36, -0.64], [0.47, -0.25], [0.44, 0.22], [0.27, 0.6], [0, 0.7], [-0.27, 0.6], [-0.44, 0.22], [-0.47, -0.25], [-0.36, -0.64]], 0.7);
    const band = new Path2D(); blob(band, [[-0.44, -0.5], [0, -0.56], [0.44, -0.5], [0.45, -0.4], [0, -0.46], [-0.45, -0.4]], 0.5); raised.push(band);
    raised.push(brow(1, -0.25, 0.015, 0, 0.03), brow(-1, -0.25, 0.015, 0, 0.03), nose(0.15, 0.065));
    const lips = new Path2D(); blob(lips, [[-0.15, 0.37], [0, 0.34], [0.15, 0.37], [0, 0.42]], 0.6); raised.push(lips);
    holes.push(hole([[-0.11, 0.375], [0, 0.368], [0.11, 0.375], [0, 0.385]]), eye(-0.19, -0.12, 0.115, 0.04, 0.04, 0), eye(0.19, -0.12, 0.115, 0.04, 0.04, 0));
  } else if (kind === 4) { /* the one for the person you wanted: young, curls, lips just parted */
    blob(out, [[0, -0.74], [0.4, -0.66], [0.5, -0.22], [0.44, 0.24], [0.24, 0.62], [0, 0.7], [-0.24, 0.62], [-0.44, 0.24], [-0.5, -0.22], [-0.4, -0.66]], 0.7);
    hair(9, -0.62, 0.075, 0.9); hair(2, -0.36, 0.07, 1.86);
    raised.push(brow(1, -0.28, 0.05, 0.01, 0.028), brow(-1, -0.28, 0.05, 0.01, 0.028), nose(0.13, 0.06));
    const m: Pt[] = [[-0.1, 0.36], [0, 0.34], [0.1, 0.36], [0, 0.41]];
    raised.push(ring([[-0.14, 0.36], [-0.05, 0.31], [0, 0.325], [0.05, 0.31], [0.14, 0.36], [0, 0.46]], 1.1, 0.37)); holes.push(hole(m), eye(-0.2, -0.12, 0.13, 0.07, 0.045, -0.08), eye(0.2, -0.12, 0.13, 0.07, 0.045, 0.08));
  } else { /* the one that says fine: a fixed smile, brows held up, the cheeks pushed into balls */
    blob(out, [[0, -0.7], [0.4, -0.62], [0.53, -0.2], [0.5, 0.26], [0.3, 0.62], [0, 0.7], [-0.3, 0.62], [-0.5, 0.26], [-0.53, -0.2], [-0.4, -0.62]], 0.7);
    hair(5, -0.6, 0.085, 0.66);
    raised.push(brow(1, -0.33, 0.06, 0.02, 0.035), brow(-1, -0.33, 0.06, 0.02, 0.035), nose(0.11, 0.075));
    const m: Pt[] = [[-0.27, 0.28], [0, 0.4], [0.27, 0.28], [0, 0.46]];
    raised.push(ring(m, 1.3, 0.37)); holes.push(hole(m), eye(-0.2, -0.13, 0.11, 0.075, -0.005, 0), eye(0.2, -0.13, 0.11, 0.075, -0.005, 0));
    const ck = new Path2D(); oval(ck, -0.31, 0.1, 0.11, 0.09, 0); raised.push(ck); const ck2 = new Path2D(); oval(ck2, 0.31, 0.1, 0.11, 0.09, 0); raised.push(ck2);
    lines.push([[-0.34, 0.2], [-0.36, 0.3], [-0.3, 0.38]], [[0.34, 0.2], [0.36, 0.3], [0.3, 0.38]]);
  }
  return { out, raised, holes, lines, cords: kind !== 2 };
}
const faces: Face[] = [];
/** Carve one face lit from (dx, dy); (0, 0) is the unlit one. Units: the face is one wide. */
function carve(c: C2, f: Face, dx: number, dy: number) {
  const on = dx !== 0 || dy !== 0, stone: RGB = on ? [92, 68, 52] : [30, 24, 26], hi: RGB = [255, 222, 176];
  const L = { x: dx * 100, y: dy * 100, col: hi, a: on ? 0.95 : 0 };
  c.lineCap = 'round'; c.lineJoin = 'round';
  if (f.cords) { /* the cords it was tied on with */
    c.strokeStyle = rgb(on ? [120, 96, 74] : [44, 36, 34]); c.lineWidth = 0.022;
    for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(sd * 0.47, -0.16); c.bezierCurveTo(sd * 0.66, 0.1, sd * 0.56, 0.7, sd * 0.62, 1.2); c.stroke(); c.beginPath(); c.moveTo(sd * 0.47, -0.16); c.bezierCurveTo(sd * 0.7, 0.2, sd * 0.68, 0.6, sd * 0.7, 0.98); c.stroke(); }
  }
  lit(c, f.out, stone, L, 0, 0, 0.035, 0.5);
  if (on) { /* the whole face is a shallow dome: one half in light */
    c.save(); c.clip(f.out);
    const g = c.createLinearGradient(dx * 0.6, dy * 0.8, -dx * 0.6, -dy * 0.8); g.addColorStop(0, rgb(hi, 0.5)); g.addColorStop(0.55, rgb(hi, 0.05)); g.addColorStop(1, 'rgba(0,0,0,.5)');
    c.fillStyle = g; c.fillRect(-1, -1.2, 2, 2.6); c.restore();
  }
  c.save(); c.clip(f.out);
  for (const r of f.raised) {
    if (on) { c.save(); c.translate(-dx * 0.04, -dy * 0.04); c.fillStyle = 'rgba(0,0,0,.55)'; c.fill(r); c.restore(); }
    lit(c, r, on ? [128, 96, 70] : [38, 30, 31], L, 0, 0, 0.022, 0.55);
    if (!on) { c.strokeStyle = 'rgba(0,0,0,.4)'; c.lineWidth = 0.012; c.stroke(r); }
  }
  for (const ln of f.lines) {
    for (const [o, col] of [[0, 'rgba(0,0,0,.6)'], [1, rgb(hi, on ? 0.4 : 0)]] as [number, string][]) {
      c.beginPath(); ln.forEach((q, i) => (i ? c.lineTo(q[0] - dx * 0.014 * o, q[1] - dy * 0.014 * o) : c.moveTo(q[0] - dx * 0.014 * o, q[1] - dy * 0.014 * o))); c.strokeStyle = col; c.lineWidth = 0.014; c.stroke();
    }
  }
  for (const h of f.holes) {
    c.fillStyle = 'rgb(5,3,5)'; c.fill(h);
    if (on) { /* light gets in and finds the far wall of the cut */
      c.save(); c.clip(h); c.fillStyle = rgb(hi, 0.6); c.fillRect(-1, -1.2, 2, 2.6); c.translate(dx * 0.026, dy * 0.026); c.fillStyle = 'rgb(5,3,5)'; c.fill(h); c.restore();
    }
  }
  c.restore();
}
const DIRS: [number, number][] = [[0, 0], [1, 0], [0, 1], [-1, 0], [0, -1]];
const sprites: Layer[] = [], own: Layer[] = [];
function sprite(kind: number, d: number) {
  const i = kind * 5 + d; let L = sprites[i];
  if (!L) { L = sprites[i] = new Layer(); if (!faces[kind]) faces[kind] = face(kind); L.ensure('m', [0, 0, U * SW, U * SH], 1.5, (c) => { c.translate(U * SW / 2, U * 1.05); c.scale(U, U); carve(c, faces[kind], DIRS[d][0], DIRS[d][1]); }); }
  return L;
}

/** The faces are carved a few at a time on the way to the room, so none of that work lands on the doorstep. */
export function warmMasks(i: number) { sprite(i % KINDS, Math.floor(i / KINDS) % 5); }
export function tickMasks(_s: number) { /* carved ahead of time by warmMasks */ }
export function masksBack() { /* the faces are drawn once, in front of the dark, by whatever light reaches them */ }
export function masksFront(s: number) {
  const e = env(), c = e.ctx, { W, H, M } = e, S = e.S, T = e.reduce ? 0 : e.T;
  const a = bell(s, 3.98, 4.2, 4.85, 5.1); if (a < 0.01) return;
  const st = S.rooms[0], chewP = e.ap(st.tc, 1), rise = e.ap(st.ts, 2.4), gold = e.ap(st.ts, 0.5), drop = e.ap(st.ts, 0.8);
  const L = e.lampPos(), fx = e.figureX(s), fy = e.floorAt(fx, s, 1) - Math.min(H * 0.16, M * 0.21) * 0.55;
  let fresh = e.reduce ? 99 : 5;
  e.masks.forEach((m, i) => {
    let al = a * (m.extra ? chewP : 1) * (1 - rise); if (al < 0.02) return;
    const x = m.x * W, y = m.y * H + Math.sin(T * 0.6 + m.ph) * M * 0.004 - rise * H * 0.45 * (0.6 + 0.4 * Math.sin(m.ph));
    al *= clamp((Math.hypot(x - fx, (y - fy) * 0.7) - m.sz * 0.9) / (m.sz * 0.8)); if (al < 0.02) return;
    const ddx = L.x - x, ddy = L.y - y, d = Math.hypot(ddx, ddy) || 1, near = clamp(1.22 - d / (M * 0.6)) ** 1.3;
    /* it turns a little toward the lamp, as a face follows you across a room */
    const rot = m.rot * 0.6 + clamp(ddx / (W * 0.5), -1, 1) * 0.16 + rise * Math.sin(m.ph) * 0.8, kind = i % KINDS;
    const cr = Math.cos(-rot), sr = Math.sin(-rot), lx = (ddx * cr - ddy * sr) / d, ly = (ddx * sr + ddy * cr) / d;
    const u = m.sz, reach = 0.1 + 0.9 * near, w = [Math.max(0, lx), Math.max(0, ly), Math.max(0, -lx), Math.max(0, -ly)];
    let p = 0; for (let k = 1; k < 4; k++) if (w[k] > w[p]) p = k;
    let q = -1; for (let k = 0; k < 4; k++) if (k !== p && w[k] > 0.22 && (q < 0 || w[k] > w[q])) q = k;
    const wq = q >= 0 ? w[q] / (w[p] + w[q]) : 0;
    const lay = (t: C2, rc: number, wc: number, k: number) => {
      const put = (dir: number, al2: number) => { const im = sprite(kind, dir).img; if (!im || al2 < 0.02) return; t.globalAlpha = clamp(al2); t.drawImage(im, -u * SW / 2, -u * 1.05, u * SW, u * SH); };
      if (rc < 0.93) put(0, k * 0.8); put(p + 1, k * rc); if (wc > 0.02) put(q + 1, k * rc * wc);
    };
    c.save(); c.translate(x, y);
    if (rise < 0.001) {
      /* each face as it stands is kept, and painted again only when the lamp has moved enough to change it */
      const qr = Math.round(rot / 0.03), qn = Math.round(near * 10), qw = Math.round(wq * 5), Lm = own[i] || (own[i] = new Layer());
      /* only a few are painted again in any one frame; the rest wait a frame as they were */
      const key = [Math.round(u * 10), qr, qn, p, q, qw].join();
      if (Lm.key !== key && fresh-- > 0) Lm.ensure(key, [-1.3 * u, -1.35 * u, 2.6 * u, 3.1 * u], Math.min(e.DPR, 1.4), (t) => { t.rotate(qr * 0.03); lay(t, 0.1 + 0.9 * (qn / 10), qw / 5, 1); });
      Lm.draw(c, al); c.rotate(rot);
    } else { c.rotate(rot); lay(c, reach, wq, al); }
    c.globalAlpha = 1;
    /* the embers in the eye holes */
    const blink = ((T * 0.7 + m.ph * 3) % 5.5) < 0.12 ? 0.1 : 1;
    const col = mix(mix([255, 66, 40], [255, 120, 60], near), [255, 206, 110], gold);
    const px = lx * u * 0.04 * (1 - drop), py = ly * u * 0.025 * (1 - drop) + drop * u * 0.035;
    c.globalCompositeOperation = 'lighter';
    for (const ex of [-0.2, 0.2]) {
      glow(c, ex * u + px, -0.125 * u + py, u * 0.42, col, al * 0.5 * (1 + 0.6 * S.flare + 0.5 * chewP) * blink * (1 - drop * 0.4));
      c.fillStyle = rgb(mix([255, 210, 180], [255, 240, 200], gold), al * 0.95 * blink);
      c.beginPath(); c.ellipse(ex * u + px, -0.125 * u + py, Math.max(1, u * 0.04), Math.max(0.8, u * 0.04 * (1 - drop * 0.6)), 0, 0, TAU); c.fill();
    }
    c.globalCompositeOperation = 'source-over';
    c.restore();
  });
}


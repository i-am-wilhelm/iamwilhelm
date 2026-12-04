/**
 * IV, the live version. A queue at the Orb on its stand, the first in line
 * with an eye to it. The iris it takes is unrolled from a ring into a
 * strip, the strip into a code, the code into a credential, and the tokens
 * drop from that. Under the twelve million, a field of heads to the
 * horizon.
 */
import { C, DISP, L, TAU, ball, box, hash, hatch, layer, lerp, lw, mix, night, put, still, stipple, tx } from './pen';
import type { Ctx, Scene } from './pen';
import { CAST, figure, joints } from './people';
import type { Pose } from './people';
import { parts } from './patent';

const GY = 548, LEAN: Pose = { lean: 0.16, nod: -0.05, thF: 0.1, shF: 0.02, thB: -0.14, shB: -0.1, uaF: 0.1, faF: 0.3, uaB: -0.1, faB: 0.1 };
const WAIT = (i: number): Pose => ({ lean: 0.02 * (i % 2), nod: i === 2 ? 0.25 : 0, thF: 0.04, shF: 0, thB: -0.05, shB: -0.04, uaF: i === 2 ? 0.3 : 0.03, faF: i === 2 ? 1.7 : 0.14, uaB: -0.05, faB: 0.08 });
const ORB = [468, 272, 56];

/** Fibres of an iris, as a ring (`ring` true) or unrolled along a strip. */
function fibres(c: Ctx, x: number, y: number, w: number, h: number, ring: boolean) {
  c.strokeStyle = C('ink'); c.lineWidth = lw(c, 1.2); c.beginPath();
  for (let i = 0; i < 90; i++) {
    const u = i / 90, a0 = 0.05 + 0.2 * hash(i * 3), a1 = 0.62 + 0.36 * hash(i * 5 + 1), wob = (hash(i * 7) - 0.5) * 0.012;
    for (let k = 0; k <= 4; k++) {
      const v = lerp(a0, a1, k / 4), uu = u + wob * k + 0.006 * Math.sin(k * 2 + i);
      const px = ring ? x + (h * 0.32 + v * h * 0.68) * Math.cos(uu * TAU) : x + uu * w, py = ring ? y + (h * 0.32 + v * h * 0.68) * Math.sin(uu * TAU) : y + h - v * h;
      if (!k) c.moveTo(px, py); else c.lineTo(px, py);
    }
  }
  c.stroke();
  /* the collarette: a wavering line a third of the way out */
  c.lineWidth = lw(c, 1.6); c.beginPath();
  for (let i = 0; i <= 90; i++) { const u = i / 90, v = 0.3 + 0.06 * Math.sin(u * TAU * 9) + 0.04 * Math.sin(u * TAU * 23); const px = ring ? x + (h * 0.32 + v * h * 0.68) * Math.cos(u * TAU) : x + u * w, py = ring ? y + (h * 0.32 + v * h * 0.68) * Math.sin(u * TAU) : y + h - v * h; if (!i) c.moveTo(px, py); else c.lineTo(px, py); }
  c.stroke();
}

function queue(c: Ctx) {
  c.strokeStyle = C('ink'); c.lineWidth = 2; L(c, 30, GY + 2, 600, GY + 2);
  c.lineWidth = lw(c, 1); c.beginPath(); for (let x = 36; x < 600; x += 14) { c.moveTo(x, GY + 2); c.lineTo(x - 8, GY + 12); } c.stroke();
  /* the queue, back to front */
  [[58, 286, 4], [136, 300, 1], [214, 276, 2], [290, 304, 5]].forEach((q, i) => figure(c, q[0], GY, q[1], WAIT(i), CAST[q[2]], { detail: true }));
  /* the stand and the Orb: a polished ball with one dark eye in it */
  const [ox, oy, r] = ORB;
  c.lineWidth = 5; L(c, ox + 8, oy + r - 4, ox + 8, GY); c.lineWidth = 3; L(c, ox - 26, GY, ox + 42, GY);
  put(c, new Path2D(`M${ox - 20} ${oy + r + 8} L${ox + 36} ${oy + r + 8} L${ox + 26} ${oy + r - 8} L${ox - 10} ${oy + r - 8} Z`), C('sheet'), C('ink'), 2);
  const ballp = new Path2D(); ballp.arc(ox, oy, r, 0, TAU);
  put(c, ballp, C('sheet'), null);
  stipple(c, ballp, [ox - r, oy - r, ox + r, oy + r], 2600, { r: 1, tone: ball(ox, oy, r, -0.25, 1.05), seed: 3 });
  hatch(c, ballp, [ox - r, oy - r, ox + r, oy + r], { ang: -0.6, gap: 4, bow: 0.8, tone: (x, y) => ball(ox, oy, r)(x, y) - 0.55 });
  put(c, ballp, null, C('ink'), 2.6);
  c.beginPath(); c.ellipse(ox - r * 0.62, oy - 4, 9, 20, 0, 0, TAU); c.fillStyle = C('ink'); c.fill();
  c.beginPath(); c.ellipse(ox - r * 0.62, oy - 4, 14, 26, 0, 0, TAU); c.strokeStyle = C('ink'); c.lineWidth = 2; c.stroke();
  c.beginPath(); c.ellipse(ox - 10, oy - r * 0.5, 16, 8, -0.5, 0, TAU); c.fillStyle = C('sheet'); c.fill();
  /* the one being read */
  figure(c, 372, GY, 296, LEAN, CAST[3], { detail: true });
}

/** Heads to the horizon: each row smaller, closer and paler than the one in front. */
function field(c: Ctx) {
  const dk = night();
  for (let j = 13; j >= 0; j--) {
    const z = 1 / (1 + j * 0.42), y = 868 + 92 * z, r = 17 * z, n = Math.ceil(940 / (r * 2.5)), a = 0.25 + 0.75 * z;
    for (let i = 0; i < n; i++) {
      const x = 30 + ((i + 0.5 * (j % 2) + hash(j * 31 + i) * 0.3) * 940) / n, yy = y + (hash(j * 7 + i * 3) - 0.5) * r * 0.5, tone = hash(j * 13 + i * 5);
      c.globalAlpha = a;
      c.beginPath(); c.ellipse(x, yy + r * 1.9, r * 1.45, r * 0.9, 0, Math.PI, 0); c.fillStyle = mix('sheet', 'ink', dk ? 0.12 + 0.3 * tone : tone > 0.5 ? 0.8 : 0.1); c.fill(); c.strokeStyle = C('ink'); c.lineWidth = lw(c, 1.2 * z + 0.4); c.stroke();
      c.beginPath(); c.arc(x, yy, r, 0, TAU); c.fillStyle = dk ? mix('sheet', 'ink', 0.8) : C('sheet'); c.fill(); c.stroke();
      if (r > 3) { c.beginPath(); c.arc(x, yy - r * 0.12, r, Math.PI * (1.02 - 0.2 * tone), Math.PI * (1.98 + 0.2 * tone)); c.lineTo(x, yy - r * (0.2 + 0.5 * hash(i + j))); c.closePath(); c.fillStyle = dk ? C('bg', 0.75 + 0.25 * hash(i * 9 + j)) : C('ink', 0.5 + 0.5 * hash(i * 9 + j)); c.fill(); }
    }
  }
  c.globalAlpha = 1;
}

function reading(c: Ctx) {
  const x = 648, w = 292;
  /* the iris as it is, a ring */
  c.beginPath(); c.arc(794, 150, 84, 0, TAU); c.fillStyle = C('sheet'); c.fill(); c.strokeStyle = C('ink'); c.lineWidth = 2.6; c.stroke();
  fibres(c, 794, 150, 0, 84, true);
  c.beginPath(); c.arc(794, 150, 26, 0, TAU); c.fillStyle = night() ? C('bg') : C('ink'); c.fill(); c.stroke();
  /* unrolled: the same fibres laid flat */
  c.fillStyle = C('sheet'); c.fillRect(x, 262, w, 56); fibres(c, x, 262, w, 56, false); c.strokeStyle = C('ink'); c.lineWidth = 2; c.strokeRect(x, 262, w, 56);
  /* and read off as a code */
  c.fillStyle = C('sheet'); c.fillRect(x, 344, w, 44); c.fillStyle = C('ink');
  for (let i = 0; i < 48; i++) for (let j = 0; j < 4; j++) if (hash(i * 97 + j * 13 + 7) > 0.5) c.fillRect(x + (i * w) / 48, 344 + j * 11, w / 48 - 1, 10);
  c.strokeStyle = C('ink'); c.strokeRect(x, 344, w, 44);
  c.lineWidth = 2.4; [[236, 258], [320, 340], [390, 410]].forEach((a) => { L(c, 794, a[0], 794, a[1]); c.beginPath(); c.moveTo(786, a[1] - 9); c.lineTo(794, a[1] + 2); c.lineTo(802, a[1] - 9); c.stroke(); });
  box(c, 630, 416, 322, 150, 10); c.fillStyle = C('sheet'); c.fill(); c.strokeStyle = C('ink'); c.lineWidth = 2.5; c.stroke();
  tx(c, 'CREDENTIAL', 652, 460, 28, C('ink'), { w: 700 });
  tx(c, 'unique human: yes', 652, 498, 22, C('soft'));
  tx(c, '0x7f3a91c20b5e', 652, 544, 22, C('soft'));
}

parts.scan = (c: Ctx, s: Scene, t: number) => {
  const p5 = s.only(5);
  if (p5 <= 0.01) return;
  c.save(); c.globalAlpha = p5;
  layer(c, 'scan.queue', 'q', [20, 200, 590, 366], queue);
  layer(c, 'scan.reading', 'r', [624, 60, 334, 512], reading);
  /* the scan: from the dark eye of the Orb to the eye held to it, and up to the plate */
  const eye = joints(372, GY, 296, LEAN, CAST[3]).head, ex = eye[0] + 12, ey = eye[1] - 3, sa = still ? 0.4 : (t * 0.9) % 1;
  c.strokeStyle = C('acc'); c.lineWidth = 2.6; L(c, ORB[0] - 44, ORB[1] - 4, ex, ey + (sa - 0.5) * 12);
  c.setLineDash([5, 6]); c.beginPath(); c.moveTo(ORB[0] + 10, ORB[1] - ORB[2]); c.quadraticCurveTo(540, 110, 706, 150); c.stroke(); c.setLineDash([]);
  /* the ring being read, a red hand going round it */
  const ra = still ? -0.7 : t * 1.4; c.lineWidth = 4; L(c, 794 + 26 * Math.cos(ra), 150 + 26 * Math.sin(ra), 794 + 84 * Math.cos(ra), 150 + 84 * Math.sin(ra));
  for (let i = 0; i < 4; i++) {
    const cu = still ? i * 0.25 : (t * 0.35 + i * 0.25) % 1, x = 690 + i * 62, y = 590 + cu * 112;
    c.strokeStyle = C('acc', 1 - cu); c.lineWidth = 3.5; c.beginPath(); c.ellipse(x, y, 20, 13, 0, 0, TAU); c.stroke(); c.beginPath(); c.ellipse(x, y + 5, 20, 13, 0, 0.1, Math.PI - 0.1); c.stroke();
  }
  layer(c, 'scan.field', 'f', [20, 872, 960, 128], field);
  tx(c, '12,000,000+', 60, 810, 112, C('ink'), { f: DISP, w: 800 });
  tx(c, 'people scanned', 64, 856, 26, C('soft'));
  tx(c, 'paid in tokens, on a schedule', 940, 856, 22, C('acc'), { a: 'right', w: 700 });
  c.restore();
};

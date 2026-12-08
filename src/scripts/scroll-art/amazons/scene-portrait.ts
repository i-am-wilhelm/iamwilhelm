/**
 * True Amazons, step VIII: the portrait, painted.
 *
 * A woman's head and shoulders in the vase painter's manner, the head in
 * profile over squared shoulders, but with form: lit from in front of her
 * face, the jaw, the neck and the far shoulder turning into shadow, the
 * skull carrying the hair, and the hair falling in three layers (hair.ts).
 *
 * The slider says how far past the record the picture goes, and the
 * picture is drawn in three hands to match it:
 *
 *   below 36   what the texts give, in solid line and full colour: the
 *              serpents of Medusa's hair growing out of hers, the speckle
 *              of Echidna's skin, the arrow shafts painted like adders.
 *              The hair itself is unstained.
 *   from 36    the texts stop. The stain of the work enters at the roots
 *              and travels to the tips, front locks first: iodine-dark,
 *              bruise-purple, rust-green at the ends. It is a reading, so
 *              it is drawn as one: hatched across the hair in the
 *              engraver's diagonals, never a solid colour. The serpents
 *              leave as it comes.
 *   from 68    Hillman's violet follows it down, and that is disputed, so
 *              it is a ghost: the lock under it thins until the wall
 *              shows through, the violet is a wash and a line of dots,
 *              and a faint double of the hair stands beside it.
 *
 * The page's script still owns the slider; this reads its value and the
 * opacity it writes on `#serp`.
 */
import { TAU, clamp01, hash, seg, smooth } from '../kit';
import { BONE, BRONZE, BRONZE_HI, INK, TYR_MID, VERD, VERD_HI, live, mix, rgba, serpent, writhe } from './paint';
import { STRANDS, front, mass, part } from './hair';

const W = 240, H = 300;
const slider = document.querySelector<HTMLInputElement>('input#hair');
const serp = document.getElementById('serp');
const cv = document.querySelector<HTMLCanvasElement>('#portrait-art');

const SKIN = '232,222,198', SKIN_LO = '150,122,104', UMBER = '54,40,26';
const dim = (rgb: string, b: number) => mix('0,0,0', rgb, b);
function glow(c: CanvasRenderingContext2D, x: number, y: number, r: number, rgb: string, a: number) {
  if (r <= 0 || a <= 0.003) return;
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, rgba(rgb, a)); g.addColorStop(0.5, rgba(rgb, a * 0.4)); g.addColorStop(1, rgba(rgb, 0));
  c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2);
}

/* ------------------------------------------------------------------ */
/* the head and shoulders                                              */
/* ------------------------------------------------------------------ */

const neckline = (c: CanvasRenderingContext2D) => { c.moveTo(56, 229); c.quadraticCurveTo(108, 288, 160, 226); };
function shoulders(c: CanvasRenderingContext2D) {
  c.beginPath(); c.moveTo(20, 302); c.bezierCurveTo(22, 268, 28, 246, 42, 237); c.bezierCurveTo(60, 228, 82, 222, 93, 207); c.bezierCurveTo(98, 196, 97, 180, 94, 164);
  c.lineTo(134, 150); c.bezierCurveTo(138, 176, 142, 196, 150, 205); c.bezierCurveTo(166, 220, 190, 226, 204, 234); c.bezierCurveTo(214, 244, 218, 270, 220, 302); c.closePath();
}
function face(c: CanvasRenderingContext2D) {
  c.beginPath(); c.moveTo(98, 69);
  c.bezierCurveTo(92, 74, 88.4, 82, 88, 91);
  c.bezierCurveTo(85.6, 99, 80, 110, 71.4, 123.4);
  c.bezierCurveTo(70.2, 126, 71.4, 128.6, 74.4, 129.4); c.lineTo(79.4, 130.6);
  c.bezierCurveTo(78.6, 133, 77.4, 135, 75.6, 137);
  c.bezierCurveTo(73.6, 138.4, 73.8, 140.6, 75.6, 141.6);
  c.bezierCurveTo(74.4, 143, 74.6, 145.2, 76.4, 146.2);
  c.bezierCurveTo(78.6, 147.6, 79.6, 149.4, 78.4, 151.4);
  c.bezierCurveTo(75.4, 155.4, 76.4, 162, 81.4, 165.6);
  c.bezierCurveTo(88, 169, 100, 168, 110, 163.4);
  c.bezierCurveTo(120, 159, 126, 154, 128, 148);
  c.lineTo(136, 128); c.lineTo(134, 92); c.lineTo(120, 62); c.closePath();
}

function body(c: CanvasRenderingContext2D, px: number) {
  let g: CanvasGradient;
  const ink = (w: number, a = 0.92) => { c.strokeStyle = rgba(INK, a); c.lineWidth = Math.max(px * w, w * 0.9); c.stroke(); };
  /* shoulders and neck: light from the left, the far shoulder turning away */
  g = c.createLinearGradient(30, 0, 215, 0); g.addColorStop(0, rgba(SKIN, 1)); g.addColorStop(0.4, rgba(mix(SKIN, SKIN_LO, 0.25), 1)); g.addColorStop(1, rgba(mix(SKIN_LO, '60,40,40', 0.45), 1));
  shoulders(c); c.fillStyle = g; c.fill();
  /* the shadow the jaw and the hair throw on the neck */
  c.save(); shoulders(c); c.clip();
  g = c.createLinearGradient(0, 160, 0, 206); g.addColorStop(0, rgba('58,34,34', 0.7)); g.addColorStop(1, rgba('58,34,34', 0));
  c.fillStyle = g; c.fillRect(88, 150, 70, 60);
  g = c.createLinearGradient(104, 0, 150, 0); g.addColorStop(0, rgba('58,34,34', 0)); g.addColorStop(1, rgba('58,34,34', 0.62));
  c.fillStyle = g; c.fillRect(100, 150, 60, 80);
  /* the engraver's turn of the neck: short strokes round the column of it */
  c.beginPath();
  for (let i = 0; i < 5; i++) { const x = 113 + i * 4.6; c.moveTo(x, 170 + i * 1.5); c.bezierCurveTo(x - 2, 184, x - 4.6, 196, x - 6 + i * 0.6, 207 - i); }
  c.strokeStyle = rgba('70,40,36', 0.3); c.lineWidth = Math.max(px * 0.8, 0.8); c.stroke();
  c.restore();
  shoulders(c); ink(1.5);
  /* the muscle from the ear to the pit of the throat, the two collarbones */
  c.beginPath(); c.moveTo(126, 160); c.quadraticCurveTo(116, 190, 108, 211);
  c.moveTo(103, 214); c.quadraticCurveTo(84, 214, 62, 226); c.moveTo(111, 214.6); c.quadraticCurveTo(132, 213, 152, 222);
  ink(1.1, 0.7);
  c.beginPath(); c.moveTo(103, 216.4); c.quadraticCurveTo(84, 216.6, 64, 228.4); c.strokeStyle = rgba('255,250,236', 0.6); c.lineWidth = Math.max(px, 1); c.stroke();

  /* the peplos: pinned at both shoulders, its folds falling from the pins, a worked border at the neck */
  c.beginPath(); neckline(c); c.bezierCurveTo(186, 228, 204, 234, 204, 234); c.bezierCurveTo(214, 244, 218, 270, 220, 302); c.lineTo(20, 302); c.bezierCurveTo(22, 268, 28, 246, 42, 237); c.closePath();
  g = c.createLinearGradient(30, 0, 215, 0); g.addColorStop(0, 'rgb(40,74,62)'); g.addColorStop(0.45, 'rgb(24,46,39)'); g.addColorStop(1, 'rgb(12,22,19)');
  c.fillStyle = g; c.fill(); ink(1.5);
  c.save(); c.clip();
  c.beginPath();
  for (let i = 0; i < 7; i++) { c.moveTo(56, 231); c.quadraticCurveTo(60 + i * 9, 262, 44 + i * 14, 304); }
  for (let i = 0; i < 6; i++) { c.moveTo(160, 228); c.quadraticCurveTo(156 - i * 7, 262, 176 - i * 12, 304); }
  c.strokeStyle = rgba('4,8,7', 0.7); c.lineWidth = Math.max(px * 1.1, 1.1); c.stroke();
  c.beginPath(); for (let i = 0; i < 5; i++) { c.moveTo(57.6, 231); c.quadraticCurveTo(62 + i * 9, 262, 46.4 + i * 14, 304); } c.strokeStyle = rgba(VERD_HI, 0.2); c.lineWidth = Math.max(px, 1); c.stroke();
  c.restore();
  c.beginPath(); neckline(c); c.strokeStyle = rgba(BRONZE, 1); c.lineWidth = 5.4; c.stroke(); c.strokeStyle = rgba(INK, 0.9); c.lineWidth = Math.max(px * 0.9, 0.9);
  c.beginPath(); c.moveTo(56, 232); c.quadraticCurveTo(108, 292, 160, 229); c.stroke();
  c.fillStyle = rgba(INK, 0.9);
  for (let i = 1; i < 16; i++) { const t = i / 16, u = 1 - t, x = u * u * 56 + 2 * u * t * 108 + t * t * 160, y = u * u * 229 + 2 * u * t * 288 + t * t * 226; c.beginPath(); c.arc(x, y, 1.05, 0, TAU); c.fill(); }
  for (const [x, y] of [[56, 229], [160, 226]]) {
    c.beginPath(); c.arc(x, y, 6.4, 0, TAU); g = c.createRadialGradient(x - 2, y - 2, 0.5, x, y, 6.4); g.addColorStop(0, rgba('255,236,180', 1)); g.addColorStop(0.5, rgba(BRONZE_HI, 1)); g.addColorStop(1, rgba(dim(BRONZE, 0.6), 1));
    c.fillStyle = g; c.fill(); ink(1.2);
    c.beginPath(); c.arc(x, y, 2.2, 0, TAU); c.fillStyle = rgba(INK, 0.8); c.fill();
  }
}

function head(c: CanvasRenderingContext2D, px: number) {
  let g: CanvasGradient;
  const ink = (w: number, a = 0.94) => { c.strokeStyle = rgba(INK, a); c.lineWidth = Math.max(px * w, w * 0.9); c.stroke(); };
  /* the face: lit on the brow, the nose and the cheekbone, falling off toward the ear and under the jaw */
  g = c.createRadialGradient(84, 104, 6, 100, 116, 72); g.addColorStop(0, rgba('242,233,210', 1)); g.addColorStop(0.36, rgba(SKIN, 1)); g.addColorStop(0.74, rgba(mix(SKIN, SKIN_LO, 0.72), 1)); g.addColorStop(1, rgba(mix(SKIN_LO, '70,44,44', 0.3), 1));
  face(c); c.fillStyle = g; c.fill();
  c.save(); face(c); c.clip();
  /* the hair's shadow on the temple, the hollow under the cheekbone, the socket, the side of the nose, under the lip */
  g = c.createLinearGradient(100, 0, 134, 0); g.addColorStop(0, rgba('58,34,34', 0)); g.addColorStop(1, rgba('58,34,34', 0.6)); c.fillStyle = g; c.fillRect(96, 60, 44, 110);
  c.save(); c.translate(104, 140); c.rotate(-0.5); c.scale(1, 0.44); glow(c, 0, 0, 30, '90,54,50', 0.36); c.restore();
  glow(c, 95, 102, 12, '90,54,50', 0.3);
  c.save(); c.translate(82, 121); c.rotate(-1.0); c.scale(1, 0.4); glow(c, 0, 0, 12, '90,54,50', 0.3); c.restore();
  glow(c, 81, 150, 5, '90,54,50', 0.34);
  g = c.createLinearGradient(0, 152, 0, 170); g.addColorStop(0, rgba('58,34,34', 0)); g.addColorStop(1, rgba('58,34,34', 0.5)); c.fillStyle = g; c.fillRect(74, 152, 60, 18);
  /* light on the cheekbone and down the bridge of the nose */
  c.globalCompositeOperation = 'lighter';
  c.save(); c.translate(100, 122); c.rotate(-0.42); c.scale(1, 0.5); glow(c, 0, 0, 16, '255,244,220', 0.2); c.restore();
  c.beginPath(); c.moveTo(87, 93); c.quadraticCurveTo(81.6, 108, 74.6, 122); c.strokeStyle = rgba('255,246,226', 0.34); c.lineWidth = 2.2; c.stroke();
  c.globalCompositeOperation = 'source-over';
  /* the engraver's lines where the cheek turns under the hair: three, long and faint */
  c.beginPath();
  for (let i = 0; i < 3; i++) { const x = 118 + i * 4.4; c.moveTo(x, 118 + i * 2); c.bezierCurveTo(x + 3, 130, x + 1, 144, x - 5 - i, 155 - i * 2); }
  c.strokeStyle = rgba('70,40,36', 0.26); c.lineWidth = Math.max(px * 0.8, 0.8); c.stroke();
  c.restore();
  face(c); c.lineJoin = 'round'; ink(1.5);

  /* the eye: long, level, heavy-lidded, looking where she is going */
  const lids = () => { c.beginPath(); c.moveTo(86, 108.4); c.bezierCurveTo(90.4, 103.6, 98.4, 102.8, 105, 106.2); c.bezierCurveTo(98.4, 110.6, 91, 110.8, 86, 108.4); c.closePath(); };
  lids(); c.fillStyle = rgba('248,244,232', 1); c.fill();
  c.save(); lids(); c.clip();
  c.beginPath(); c.arc(93, 106.4, 3.5, 0, TAU); c.fillStyle = rgba('92,62,30', 1); c.fill();
  c.beginPath(); c.arc(93, 106.4, 3.5, 0, TAU); ink(0.9);
  c.beginPath(); c.arc(92.6, 106.5, 1.6, 0, TAU); c.fillStyle = rgba('8,8,6', 1); c.fill();
  c.fillStyle = rgba('40,26,24', 0.34); c.fillRect(84, 100, 24, 4.8);
  c.restore();
  c.beginPath(); c.arc(91.6, 105.3, 0.8, 0, TAU); c.fillStyle = 'rgba(255,255,255,.95)'; c.fill();
  c.beginPath(); c.moveTo(86, 108.4); c.bezierCurveTo(90.4, 103.6, 98.4, 102.8, 105, 106.2); c.lineTo(107.4, 106.6); c.lineCap = 'round'; ink(1.9);
  c.beginPath(); c.moveTo(105, 106.2); c.bezierCurveTo(98.4, 110.6, 91, 110.8, 86, 108.4); ink(0.9, 0.8);
  c.beginPath(); c.moveTo(87.6, 102.6); c.bezierCurveTo(92, 99.8, 99, 99.6, 105.6, 102.6); ink(0.9, 0.5);
  /* the brow: one level stroke */
  c.beginPath(); c.moveTo(85.4, 98); c.bezierCurveTo(91, 94.6, 101, 94.2, 109.4, 97); ink(2.2);
  /* the nostril, the lips shut and level, the corner of the mouth turned a little down */
  c.beginPath(); c.moveTo(76.6, 126.6); c.quadraticCurveTo(79.6, 125, 80.4, 128.6); ink(1.1, 0.85);
  c.beginPath(); c.moveTo(74.6, 138.4); c.quadraticCurveTo(79, 137, 84, 141.8); c.lineTo(75.6, 141.6); c.closePath(); c.fillStyle = rgba(mix(SKIN, TYR_MID, 0.42), 1); c.fill();
  c.beginPath(); c.moveTo(75.6, 141.6); c.lineTo(84, 141.8); c.quadraticCurveTo(80.6, 146.6, 76.2, 146); c.closePath(); c.fillStyle = rgba(mix(SKIN, TYR_MID, 0.3), 1); c.fill();
  c.beginPath(); c.moveTo(75.4, 141.6); c.lineTo(84, 141.9); c.lineTo(85.4, 143.4); ink(1.4);
  /* under the chin, the line of the jaw running back */
  c.beginPath(); c.moveTo(86, 167.4); c.bezierCurveTo(98, 168.4, 112, 163, 122, 155); ink(1, 0.5);
}

/* ------------------------------------------------------------------ */
/* the hair                                                            */
/* ------------------------------------------------------------------ */

const DOT = [0.3, 3.3];
/* a second canvas, for cutting the stain into hatching */
const off = document.createElement('canvas'), oc = off.getContext('2d');

function hairLayer(c: CanvasRenderingContext2D, layer: number, d2: number, d3: number, px: number, dye: CanvasGradient, vio: CanvasGradient) {
  const S = STRANDS[layer], lit = [0.56, 0.78, 1][layer], w = [1.5, 1.7, 2][layer];
  let g: CanvasGradient;
  const f2 = S.map((s) => front(d2, s.k)), f3 = S.map((s) => front(d3, s.k));
  const gone = f3.reduce((a, b) => a + b, 0) / S.length;
  /* the mass of it under the strands, darker with depth; under the ghost it thins and the wall shows through */
  mass(c, layer, 3.4);
  g = c.createLinearGradient(60, 40, 200, 290); g.addColorStop(0, rgba(dim('58,43,28', lit), 1 - 0.5 * gone)); g.addColorStop(1, rgba(dim('24,18,13', lit), 1 - 0.62 * gone));
  c.fillStyle = g; c.fill();
  c.strokeStyle = rgba(INK, 0.95 - 0.45 * gone); c.lineWidth = Math.max(px * 1.4, 1.4); c.lineJoin = 'round'; c.stroke();
  c.lineCap = 'butt';
  /* the hair as it grows: solid below the stain, quieter under the reading, almost gone under the ghost */
  for (const tone of [0, 1]) {
    const rgb = dim(tone ? mix(UMBER, BRONZE_HI, 0.55) : mix(UMBER, BRONZE, 0.36), 0.5 + 0.5 * lit);
    const pass = (a: number, from: (i: number) => number, to: (i: number) => number) => {
      c.beginPath(); S.forEach((s, i) => { if ((s.tone > 0.55 ? 1 : 0) === tone) part(c, s, from(i), to(i)); });
      c.strokeStyle = rgba(rgb, a); c.lineWidth = w * (tone ? 0.8 : 1); c.stroke();
    };
    pass(0.95, (i) => f2[i], () => 1);
    pass(0.6, (i) => f3[i], (i) => f2[i]);
    pass(0.14, () => 0, (i) => f3[i]);
  }
  /* the sheen where the hair turns over the skull */
  if (layer > 0) {
    c.beginPath(); S.forEach((s) => part(c, s, 0.1 + s.tone * 0.04, 0.2 + s.tone * 0.07));
    c.strokeStyle = rgba(BRONZE_HI, 0.34 * lit * (1 - 0.8 * gone)); c.lineWidth = w; c.stroke();
  }
  /* the reading: the stain of the work, hatched. It is laid solid on the second canvas and cut to the engraver's diagonals, so it never reads as hair that is simply that colour */
  if (d2 > 0 && oc) {
    const m = c.getTransform();
    if (off.width !== c.canvas.width || off.height !== c.canvas.height) { off.width = c.canvas.width; off.height = c.canvas.height; }
    oc.setTransform(1, 0, 0, 1, 0, 0); oc.globalCompositeOperation = 'source-over'; oc.clearRect(0, 0, off.width, off.height);
    oc.setTransform(m.a, 0, 0, m.d, 0, 0); oc.lineCap = 'butt'; oc.lineJoin = 'round';
    oc.beginPath(); S.forEach((s, i) => part(oc, s, f3[i], f2[i]));
    oc.strokeStyle = dye; oc.lineWidth = w * 2.3; oc.stroke();
    oc.globalCompositeOperation = 'destination-in';
    oc.beginPath(); for (let x = -H * 0.5; x < W; x += 4.1) { oc.moveTo(x, 0); oc.lineTo(x + H * 0.5, H); }
    oc.strokeStyle = '#000'; oc.lineWidth = 2.05; oc.stroke();
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 0.62 + 0.38 * lit; c.drawImage(off, 0, 0); c.restore();
  }
  /* the disputed: violet, as a ghost. A thin wash where the lock was, its line in dots, and a faint double of it standing beside */
  if (d3 > 0) {
    c.lineCap = 'round';
    c.beginPath(); S.forEach((s, i) => part(c, s, 0, f3[i]));
    c.globalAlpha = 0.2 + 0.12 * lit; c.strokeStyle = vio; c.lineWidth = w * 2.6; c.stroke();
    c.beginPath(); S.forEach((s, i) => part(c, s, 0, f3[i], 4, -2.6));
    c.globalAlpha = 0.16 + 0.12 * lit; c.lineWidth = Math.max(px * 0.8, 0.8); c.stroke();
    c.setLineDash(DOT);
    c.beginPath(); S.forEach((s, i) => { if (i % 2 === 0) part(c, s, 0, f3[i]); });
    c.globalAlpha = 0.6 + 0.4 * lit; c.lineWidth = w * 0.95; c.stroke();
    c.globalAlpha = 1; c.setLineDash([]); c.lineCap = 'butt';
  }
}

/* ------------------------------------------------------------------ */
/* what the texts give                                                 */
/* ------------------------------------------------------------------ */

/* root, heading, length, radius, curl, wave; which layer of the hair each comes out of; when on the way to the tick it appears */
const SNAKES: { x: number; y: number; ang: number; len: number; r: number; curl: number; wave: number; depth: number; from: number }[] = [
  { x: 174, y: 52, ang: -1.25, len: 60, r: 5.2, curl: 0.95, wave: 1, depth: 0, from: 0 },
  { x: 198, y: 150, ang: 0.2, len: 42, r: 4.6, curl: -1.1, wave: 1, depth: 0, from: 0.3 },
  { x: 136, y: 42, ang: -1.75, len: 62, r: 5.4, curl: -0.9, wave: 1, depth: 1, from: 0 },
  { x: 190, y: 178, ang: 0.85, len: 52, r: 4.8, curl: -1.05, wave: 1.1, depth: 1, from: 0.45 },
  { x: 106, y: 62, ang: -2.75, len: 60, r: 4.6, curl: 0.55, wave: 0.9, depth: 2, from: 0.1 },
  { x: 136, y: 214, ang: 2.5, len: 56, r: 4.6, curl: -0.9, wave: 1, depth: 2, from: 0.6 },
];
function snakes(c: CanvasRenderingContext2D, depth: number, grown: number, a: number, t: number, px: number) {
  if (a <= 0.01) return;
  SNAKES.forEach((s, i) => {
    if (s.depth !== depth) return;
    const g = smooth(seg(grown, s.from * 0.8, s.from * 0.8 + 0.42));
    const len = s.len * (0.4 + 0.6 * g), n = 20;
    const [xs, ys] = writhe(s.x, s.y, s.ang, len, n, { curl: s.curl, wave: s.wave, freq: 2.4, t: t * 0.5 + i, phase: i * 1.7, sway: 0.2 });
    serpent(c, xs, ys, { r: s.r * (0.82 + 0.18 * g), px, a: a * (0.5 + 0.5 * g), seed: i * 7, flick: Math.pow(Math.max(0, Math.sin(t * 1.1 + i * 2.3)), 6), detail: 1 });
  });
}

/** The quiver at her far shoulder: three shafts painted like adders. */
function shafts(c: CanvasRenderingContext2D, a: number, px: number) {
  if (a <= 0.01) return;
  c.save(); c.globalAlpha = a; c.lineCap = 'butt';
  for (const [x0, y0, x1, y1] of [[204, 252, 224, 104], [212, 256, 235, 126], [197, 250, 211, 122]]) {
    const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l, nx = -uy, ny = ux;
    c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.strokeStyle = rgba(INK, 1); c.lineWidth = 5.2; c.stroke();
    c.strokeStyle = rgba(mix(BONE, BRONZE, 0.3), 1); c.lineWidth = 3.6; c.stroke();
    /* the adder down it: a zigzag, a spot in each bay */
    c.beginPath();
    for (let i = 0; i * 5 < l - 26; i++) { const d = i * 5, s = i % 2 ? 1.5 : -1.5; const X = x0 + ux * d + nx * s, Y = y0 + uy * d + ny * s; if (i) c.lineTo(X, Y); else c.moveTo(X, Y); }
    c.strokeStyle = rgba('20,26,20', 0.95); c.lineWidth = Math.max(px, 1.1); c.lineJoin = 'miter'; c.stroke();
    /* the fletching and the nock */
    for (const s of [-1, 1]) {
      c.beginPath(); c.moveTo(x1 - ux * 24, y1 - uy * 24); c.quadraticCurveTo(x1 - ux * 14 + nx * s * 7, y1 - uy * 14 + ny * s * 7, x1 - ux * 3 + nx * s * 4.4, y1 - uy * 3 + ny * s * 4.4); c.lineTo(x1 - ux * 3, y1 - uy * 3); c.closePath();
      c.fillStyle = rgba(mix(VERD, INK, 0.35), 1); c.fill(); c.strokeStyle = rgba(INK, 0.9); c.lineWidth = Math.max(px, 1); c.stroke();
    }
  }
  /* the mouth of the quiver */
  c.beginPath(); c.moveTo(190, 248); c.lineTo(222, 256); c.lineTo(224, 304); c.lineTo(184, 304); c.closePath();
  const g = c.createLinearGradient(186, 0, 224, 0); g.addColorStop(0, rgba(dim(BRONZE, 0.75), 1)); g.addColorStop(1, rgba(dim(BRONZE, 0.3), 1));
  c.fillStyle = g; c.fill(); c.strokeStyle = rgba(INK, 0.95); c.lineWidth = Math.max(px * 1.4, 1.4); c.lineJoin = 'round'; c.stroke();
  c.beginPath(); c.moveTo(189.6, 254); c.lineTo(222.4, 262); c.strokeStyle = rgba(BRONZE_HI, 0.9); c.lineWidth = 2; c.stroke();
  c.restore();
}

/** Echidna's skin, speckled and of shifting colour: on the lit shoulder, up the side of the throat, down the arm, in the staggered rows a snake wears them. */
const SPOTS: [number, number, number][] = [];
for (let r = 0; r < 4; r++) for (let i = 0; i < 9; i++) {
  /* rows that follow the collarbone out to the shoulder */
  const t = (i + (r % 2) * 0.5) / 9, x = 100 - t * 46, y = 219 + t * 9.5 + r * 5.6 + t * r * 1.2;
  const nl = (() => { const q = (x - 56) / 104; return (1 - q) * (1 - q) * 229 + 2 * (1 - q) * q * 288 + q * q * 226; })();
  if (y < nl - 5 && x > 60) SPOTS.push([x, y, 1.25 - r * 0.12]);
}
for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) SPOTS.push([99 + r * 5 + i * 0.5 + (i % 2) * 2.4, 174 + i * 5.6 + r * 2.8, 1.05]);
for (let r = 0; r < 3; r++) for (let i = 0; i < 8; i++) SPOTS.push([27 + r * 6.4 + (i % 2) * 3 - i * 0.5, 247 + i * 6.6 + r * 1.5, 1.15]);
function speckle(c: CanvasRenderingContext2D, a: number, t: number) {
  if (a <= 0.01) return;
  SPOTS.forEach(([x, y, r], i) => {
    const sh = 0.5 + 0.5 * Math.sin(t * 0.9 + i * 1.9);
    c.beginPath(); c.moveTo(x, y - r * 1.5); c.lineTo(x + r, y); c.lineTo(x, y + r * 1.5); c.lineTo(x - r, y); c.closePath();
    c.fillStyle = rgba(i % 2 ? mix('30,44,36', VERD, 0.3 + sh * 0.5) : mix(mix(BRONZE, INK, 0.3), VERD, sh * 0.7), a * (0.62 + 0.3 * hash(i * 9)));
    c.fill();
  });
}

/* ------------------------------------------------------------------ */
/* the plate                                                           */
/* ------------------------------------------------------------------ */

function paint(c: CanvasRenderingContext2D, f: { w: number; h: number; t: number }) {
  const k = f.w / W, px = 1 / k, t = f.t;
  const raw = slider ? parseFloat(slider.value) : 20, v = isFinite(raw) ? Math.max(0, Math.min(100, raw)) : 20;
  /* below the tick, how much of what the texts give has been brought out; past it, the reading and then the dispute */
  const grown = clamp01(v / 34), d2 = seg(v, 36, 68), d3 = seg(v, 68, 100);
  const so = serp ? parseFloat(serp.getAttribute('opacity') || '1') : v < 36 ? 1 : Math.max(0, 1 - (v - 36) / 20), sa = clamp01(isFinite(so) ? so : 1);
  let g: CanvasGradient;
  c.save(); c.scale(k, k); c.lineJoin = 'round';

  /* the wall behind her: light from the left, her shadow thrown right and down on it */
  g = c.createLinearGradient(0, 0, W, 0); g.addColorStop(0, 'rgb(58,52,38)'); g.addColorStop(1, 'rgb(22,22,16)');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  glow(c, 40, 110, 190, mix(BRONZE, BONE, 0.3), 0.2);
  c.save(); c.translate(170, 140); c.scale(1, 1.16); glow(c, 0, 0, 84, '4,4,3', 0.72); c.restore();
  c.save(); c.translate(160, 300); c.scale(1.5, 0.8); glow(c, 0, 0, 90, '4,4,3', 0.7); c.restore();
  /* the violet, when it comes, as a haze round the hair: the least solid thing in the picture */
  if (d3 > 0) { c.globalCompositeOperation = 'lighter'; glow(c, 160, 170, 150, '150,90,190', 0.2 * d3); c.globalCompositeOperation = 'source-over'; }

  const dye = c.createLinearGradient(0, 48, 0, 292);
  dye.addColorStop(0, 'rgb(150,78,34)'); dye.addColorStop(0.26, 'rgb(128,40,74)'); dye.addColorStop(0.6, 'rgb(178,72,142)'); dye.addColorStop(0.84, 'rgb(104,146,122)'); dye.addColorStop(1, 'rgb(96,196,160)');
  const vio = c.createLinearGradient(0, 48, 0, 292);
  vio.addColorStop(0, 'rgb(170,110,214)'); vio.addColorStop(0.6, 'rgb(214,160,222)'); vio.addColorStop(1, 'rgb(190,170,240)');

  const kept = 0.3 + 0.7 * smooth(seg(grown, 0.3, 0.9));
  shafts(c, kept, px);
  snakes(c, 0, grown, sa, t, px);
  hairLayer(c, 0, d2, d3, px, dye, vio);
  body(c, px);
  speckle(c, sa * smooth(seg(grown, 0.15, 0.85)), t);
  head(c, px);
  hairLayer(c, 1, d2, d3, px, dye, vio);
  snakes(c, 1, grown, sa, t, px);
  hairLayer(c, 2, d2, d3, px, dye, vio);
  /* the band that binds it, and the ring at her ear */
  c.beginPath(); c.moveTo(96, 80); c.bezierCurveTo(122, 92, 166, 82, 198, 98); c.strokeStyle = rgba(INK, 0.95); c.lineWidth = 6.2; c.lineCap = 'butt'; c.stroke();
  c.strokeStyle = rgba(BRONZE, 1); c.lineWidth = 4.2; c.stroke();
  c.beginPath(); c.moveTo(96.4, 78.8); c.bezierCurveTo(122, 90.6, 166, 80.6, 197.6, 96.6); c.strokeStyle = rgba(BRONZE_HI, 0.9); c.lineWidth = 1.3; c.stroke();
  c.beginPath(); c.arc(126, 141, 4.4, 0, TAU); c.strokeStyle = rgba(INK, 0.95); c.lineWidth = 3.6; c.stroke(); c.strokeStyle = rgba(BRONZE_HI, 1); c.lineWidth = 1.9; c.stroke();
  snakes(c, 2, grown, sa, t, px);

  /* the plate's own edge */
  g = c.createRadialGradient(W / 2, H * 0.48, H * 0.36, W / 2, H * 0.48, H * 0.8); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.55)');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.restore();
}

const plate = cv && slider ? live(cv, paint, { maxDpr: 2 }) : null;
if (plate && cv && slider) {
  cv.parentElement?.classList.add('painted');
  slider.addEventListener('input', () => plate.redraw());
}

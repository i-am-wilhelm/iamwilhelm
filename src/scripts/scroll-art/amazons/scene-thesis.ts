/**
 * True Amazons, step IX: the emblems that assemble behind the thesis as
 * each tier is checked. The page's own script shows and hides the three
 * sentences; this reads the three checkboxes every frame and paints, behind
 * the words, what each sentence names.
 *
 *   text      the mounted archer (rode, shot and killed), the pot with its
 *             vipers (arrows steeped), Echidna (the snake-woman ancestress),
 *             the Gorgon (the blood that killed and raised), and a metope:
 *             a square relief between triglyphs, an Amazon and a Greek
 *             fighting, lit from the left (the war carved on the Parthenon).
 *   reading   three tally marks (the kill count), two vials, one tyrian and
 *             one verdigris (the dose and the antidote), and the word ἰός.
 *   disputed  ghosted, in dashed tyrian: the hair stained purple, and the
 *             body as the vessel.
 *
 * They stand at three depths (far ones small and dim, near ones large and
 * soft), come in from their own depth when a tier is checked and leave when
 * it is cleared, and slide a little against the scroll. Under reduced
 * motion they are simply present or absent.
 */
import { TAU, clamp01, hash, lerp, seg, smooth } from '../kit';
import { BONE, BONE_DIM, BRONZE, BRONZE_HI, BRONZE_LO, INK, TYR, TYR_HI, TYR_MID, VERD, VERD_HI, ease, live, mix, poly, rgba, serpent, toward, writhe } from './paint';

type C2 = CanvasRenderingContext2D;

/* ------------------------------------------------------------------ */
/* sprites: each emblem painted once, whole, then laid down dim         */
/* ------------------------------------------------------------------ */

const sprites = new Map<string, { cv: HTMLCanvasElement; key: string }>();
/** Paint `draw` (in a box 100 high and 100 * aspect wide) once per size, and lay it centred on (x, y), `size` high. */
function sprite(c: C2, name: string, aspect: number, x: number, y: number, size: number, alpha: number, draw: (c2: C2, px: number) => void) {
  if (alpha <= 0.004 || size < 4) return;
  const dpr = c.getTransform().a || 1, H = Math.max(8, Math.round(size * dpr)), W = Math.round(H * aspect), key = W + 'x' + H;
  let S = sprites.get(name);
  if (!S) { S = { cv: document.createElement('canvas'), key: '' }; sprites.set(name, S); }
  if (S.key !== key) {
    const c2 = S.cv.getContext('2d');
    if (!c2) return;
    S.cv.width = W; S.cv.height = H;
    c2.setTransform(H / 100, 0, 0, H / 100, 0, 0);
    c2.lineJoin = 'round'; c2.lineCap = 'round';
    draw(c2, 100 / size);
    S.key = key;
  }
  const g = c.globalAlpha;
  c.globalAlpha = g * clamp01(alpha);
  c.drawImage(S.cv, x - (size * aspect) / 2, y - size / 2, size * aspect, size);
  c.globalAlpha = g;
}

/* ------------------------------------------------------------------ */
/* the emblems                                                         */
/* ------------------------------------------------------------------ */

/* the page's own archer (LawField.astro), as paths */
const HORSE = 'M-40 2 C-30 -6 -8 -5 6 -4 C13 -8 19 -16 24 -26 C26 -31 30 -35 35 -37 L36 -44 L40 -37 C46 -34 52 -26 56 -18 C57 -14 53 -11 49 -13 C45 -16 41 -18 38 -15 C35 -8 31 2 28 9 C28 14 30 18 34 22 L46 28 L52 34 L49 38 L40 33 L28 28 C22 28 16 27 10 26 C0 28 -12 28 -22 25 L-32 32 L-44 44 L-50 42 L-42 30 L-38 20 C-42 14 -43 8 -40 2 Z M-40 4 C-52 0 -62 6 -72 0 C-64 12 -54 14 -42 10 Z';
const HORSE_FAR = 'M18 20 L26 34 L37 40 L35 44 L22 39 L12 24 Z M-28 22 L-36 34 L-50 38 L-52 34 L-41 30 L-36 18 Z';
const RIDER = 'M-12 -12 C-4 -14 6 -8 10 2 L7 20 L14 23 L13 26 L1 25 L2 6 C-2 0 -10 -2 -14 -4 Z M-15 -4 C-18 -18 -15 -32 -9 -40 L1 -40 C4 -30 3 -16 -2 -4 Z M-10 -45 C-11 -54 -5 -60 3 -58 C7 -57 9 -54 8 -51 C5 -53 2 -52 2 -49 L-9 -49 C-12 -44 -13 -40 -11 -37 C-14 -39 -13 -43 -10 -45 Z M-6 -38 L22 -34 L22 -30 L-6 -32 Z M-8 -37 L-18 -30 L-4 -28 L0 -32 L-10 -33 Z';

function archer(c: C2) {
  /* box 140 x 100 */
  c.beginPath(); c.ellipse(72, 95, 54, 3.4, 0, 0, TAU); c.fillStyle = 'rgba(0,0,0,.7)'; c.fill();
  c.save(); c.translate(76, 56); c.scale(0.86, 0.86);
  const g = c.createLinearGradient(-30, -60, 20, 44); g.addColorStop(0, rgba(BONE, 1)); g.addColorStop(0.55, rgba(mix(BONE, BONE_DIM, 0.6), 1)); g.addColorStop(1, rgba(mix(BONE_DIM, BRONZE_LO, 0.55), 1));
  c.fillStyle = rgba(mix(BONE_DIM, INK, 0.45), 1); c.fill(new Path2D(HORSE_FAR));
  c.fillStyle = g; c.fill(new Path2D(HORSE));
  /* the mane cut upright, a few incised lines, the shade under the belly */
  c.strokeStyle = rgba(BONE, 1); c.lineWidth = 2; c.stroke(new Path2D('M10 -6 L12 -11 L15 -9 L18 -15 L20 -13 L23 -21 L25 -18 L28 -28'));
  c.strokeStyle = rgba(INK, 0.9); c.lineWidth = 1; c.stroke(new Path2D('M48 -24 l2 2 M26 -6 C22 2 20 10 22 18 M-30 2 C-34 10 -34 18 -30 24'));
  c.strokeStyle = rgba(BRONZE_LO, 0.7); c.lineWidth = 2.4; c.stroke(new Path2D('M-30 24 C-14 28 4 28 20 25'));
  c.fillStyle = g; c.fill(new Path2D(RIDER));
  c.beginPath(); c.arc(-3, -46, 5.5, 0, TAU); c.fill();
  c.strokeStyle = rgba(INK, 0.9); c.lineWidth = 1; c.stroke(new Path2D('M-8 -8 l4 4 l-4 3 l5 3 M4 2 l-4 3 l5 3 l-4 3 l4 3 M-16 -14 L1 -12'));
  c.fillStyle = rgba(BRONZE, 1); c.fill(new Path2D('M-20 -18 L-12 -16 L-16 2 L-24 0 Z'));
  /* the bow drawn, the arrow on it */
  c.strokeStyle = rgba(BRONZE, 1); c.lineWidth = 3; c.stroke(new Path2D('M16 -60 C22 -62 24 -56 21 -52 C27 -46 27 -38 22 -32 C27 -26 27 -18 21 -12 C24 -8 22 -2 16 -4'));
  c.strokeStyle = rgba(BRONZE_HI, 0.9); c.lineWidth = 0.9; c.stroke(new Path2D('M17 -59 C21 -60 22 -56 20 -52 C25 -46 25 -38 21 -32'));
  c.strokeStyle = rgba(BONE_DIM, 1); c.lineWidth = 1; c.stroke(new Path2D('M16 -60 L-2 -31 L16 -4'));
  c.strokeStyle = rgba(BRONZE_HI, 1); c.lineWidth = 2; c.stroke(new Path2D('M-2 -31 L30 -32'));
  c.fillStyle = rgba(VERD, 1); c.fill(new Path2D('M36 -32 l-8 -3.4 l0 6.8 z'));
  c.restore();
}

function pot(c: C2, px: number) {
  /* box 100 x 100: a bronze cauldron on its foot, two vipers over the rim */
  let g: CanvasGradient;
  c.beginPath(); c.ellipse(52, 94, 40, 4, 0, 0, TAU); c.fillStyle = 'rgba(0,0,0,.7)'; c.fill();
  poly(c, [36, 84, 64, 84, 70, 93, 30, 93]); g = c.createLinearGradient(30, 0, 70, 0); g.addColorStop(0, rgba(BRONZE, 1)); g.addColorStop(1, rgba(mix(BRONZE_LO, INK, 0.4), 1)); c.fillStyle = g; c.fill();
  const body = new Path2D('M14 34 Q 6 84 50 87 Q 94 84 86 34 Z');
  g = c.createRadialGradient(34, 50, 2, 46, 58, 52); g.addColorStop(0, rgba(BRONZE_HI, 1)); g.addColorStop(0.35, rgba(BRONZE, 1)); g.addColorStop(1, rgba(mix(BRONZE_LO, INK, 0.5), 1));
  c.fillStyle = g; c.fill(body);
  /* hammer marks round the belly, and the cold light on its other side */
  c.save(); c.clip(body);
  c.strokeStyle = rgba(BRONZE_LO, 0.5); c.lineWidth = 0.8;
  for (const y of [46, 58, 70, 80]) { c.beginPath(); c.ellipse(50, y - 30, 46 - Math.abs(y - 58) * 0.3, 32, 0, 0.2, Math.PI - 0.2); c.stroke(); }
  g = c.createLinearGradient(70, 0, 90, 0); g.addColorStop(0, rgba(VERD, 0)); g.addColorStop(1, rgba(VERD, 0.5)); c.fillStyle = g; c.fillRect(70, 30, 20, 60);
  c.restore();
  /* the rim, the mouth, what is in it */
  c.beginPath(); c.ellipse(50, 34, 38, 8, 0, 0, TAU); c.fillStyle = rgba(BRONZE, 1); c.fill();
  c.beginPath(); c.ellipse(50, 34, 38, 8, 0, Math.PI * 1.05, Math.PI * 1.7); c.strokeStyle = rgba(BRONZE_HI, 1); c.lineWidth = 1.3; c.stroke();
  c.beginPath(); c.ellipse(50, 35, 32, 5.6, 0, 0, TAU); c.fillStyle = 'rgb(16,8,12)'; c.fill();
  c.beginPath(); c.ellipse(50, 36.4, 29, 4, 0, 0, TAU); c.fillStyle = rgba(TYR, 1); c.fill();
  c.beginPath(); c.ellipse(44, 35.6, 12, 1.4, 0, 0, TAU); c.fillStyle = rgba(TYR_HI, 0.7); c.fill();
  const v1 = writhe(30, 35, -1.9, 34, 12, { wave: 1.5, freq: 2.4, phase: 0.6 }), v2 = writhe(68, 35, -1.2, 30, 12, { wave: 1.4, freq: 2.2, phase: 2.6 });
  serpent(c, v1[0], v1[1], { r: 2.5, px, detail: 0.5, flick: 1, seed: 3 });
  serpent(c, v2[0], v2[1], { r: 2.3, px, detail: 0.5, flick: 0.6, seed: 8 });
}

/* Echidna's upper half (Echidna.astro), and the spine her coils follow */
const NYMPH = 'M178 150 C174 128 176 106 184 90 L206 90 C214 108 216 130 214 150 C204 156 188 156 178 150 Z M186 92 L190 80 L200 80 L204 92 Z M182 70 C182 58 190 52 198 52 C206 52 211 58 211 67 C211 72 214 74 215 76 L210 78 C210 84 204 86 198 84 C190 84 182 80 182 70 Z M206 96 C222 96 236 88 244 74 L250 77 C244 96 226 108 208 108 Z M244 74 l2 -10 l4 1 l-1 9 l5 -6 l3 3 l-7 9 Z M182 98 C168 106 160 122 162 138 L170 138 C170 124 176 114 186 108 Z';
const HAIR = 'M182 68 C174 60 176 48 186 46 C196 42 208 46 212 56 C204 52 194 52 188 58 C186 62 186 66 182 68 Z M176 56 C168 56 166 66 172 70 C174 64 176 60 180 58 Z';
const COIL: number[][] = [[196, 140, 196, 176, 220, 204, 270, 206], [270, 206, 326, 208, 344, 170, 366, 152], [366, 152, 390, 132, 422, 140, 440, 166], [440, 166, 456, 190, 486, 200, 510, 188], [510, 188, 534, 176, 546, 156, 566, 146]];
function echidna(c: C2, px: number) {
  /* box 250 x 100, from the plate's 150..580 x 40..216 */
  const k = 100 / 176;
  c.save(); c.scale(k, k); c.translate(-152, -42);
  c.beginPath(); c.ellipse(360, 212, 200, 5, 0, 0, TAU); c.fillStyle = 'rgba(0,0,0,.6)'; c.fill();
  const xs: number[] = [], ys: number[] = [];
  for (const s of COIL) for (let i = 0; i < 9; i++) { const t = i / 9, u = 1 - t; xs.push(u * u * u * s[0] + 3 * u * u * t * s[2] + 3 * u * t * t * s[4] + t * t * t * s[6]); ys.push(u * u * u * s[1] + 3 * u * u * t * s[3] + 3 * u * t * t * s[5] + t * t * t * s[7]); }
  xs.push(566); ys.push(146);
  serpent(c, xs, ys, { r: 11, px: px / k, head: false, detail: 0.8, seed: 5 });
  const g = c.createLinearGradient(170, 46, 230, 156); g.addColorStop(0, rgba(BONE, 1)); g.addColorStop(1, rgba(mix(BONE_DIM, BRONZE_LO, 0.4), 1));
  c.fillStyle = g; c.fill(new Path2D(NYMPH));
  c.fillStyle = rgba(mix(BRONZE_LO, INK, 0.3), 1); c.fill(new Path2D(HAIR));
  c.strokeStyle = rgba(INK, 0.9); c.lineWidth = 1.4; c.stroke(new Path2D('M204 66 l4 0 M206 76 l4 -1 M180 118 C192 124 204 124 214 118 M184 132 C194 136 204 136 212 132'));
  c.restore();
}

/**
 * The Gorgon as an emblem: frontal, severe, never smiling (heavy lids, a
 * level gaze, a closed straight mouth), serpents for hair, the tyrian light
 * on her left and the verdigris on her right. Centre, height in pixels,
 * strength. Kept to this one call so the full head can stand in for it.
 */
export function gorgonEmblem(c: C2, cx: number, cy: number, size: number, alpha: number) {
  sprite(c, 'gorgon', 1, cx, cy, size, alpha, (g, px) => gorgonFace(g, px));
}
function gorgonFace(c: C2, px: number) {
  let g: CanvasGradient;
  /* the serpents behind the head */
  for (let i = 0; i < 11; i++) {
    const a = Math.PI * (1.0 + (i + 0.5) / 11) + (hash(i * 3.1) - 0.5) * 0.2, sx = 50 + Math.cos(a) * 17, sy = 44 + Math.sin(a) * 21;
    const sp = writhe(sx, sy, a + (i < 5.5 ? -0.5 : 0.5), 30 + hash(i * 2.2) * 10, 14, { wave: 1.7, freq: 2.2 + hash(i) * 0.8, phase: i * 1.9, curl: (i < 5.5 ? -1 : 1) * 0.5 });
    serpent(c, sp[0], sp[1], { r: 2.5 + hash(i * 5.5) * 0.7, px, detail: 0.45, flick: i % 3 === 0 ? 1 : 0, seed: i * 7 });
  }
  /* the cut neck */
  poly(c, [42, 78, 58, 78, 59.5, 93, 40.5, 93]); c.fillStyle = 'rgb(86,84,76)'; c.fill();
  c.beginPath(); c.ellipse(50, 93, 9.5, 2.2, 0, 0, TAU); c.fillStyle = 'rgb(58,22,40)'; c.fill();
  poly(c, [42, 78, 58, 78, 58.6, 84, 41.4, 84]); c.fillStyle = 'rgba(0,0,0,.5)'; c.fill();
  /* the face: broad at the brow and cheekbone, a firm jaw */
  const face = new Path2D('M50 18 C63 18 70 27 70 40 C70 47 69 53 67 59 C64 70 58 80 50 82 C42 80 36 70 33 59 C31 53 30 47 30 40 C30 27 37 18 50 18 Z');
  g = c.createLinearGradient(30, 0, 70, 0);
  g.addColorStop(0, rgba(mix(VERD, BONE, 0.3), 1)); g.addColorStop(0.3, 'rgb(190,186,170)'); g.addColorStop(0.5, 'rgb(150,146,134)'); g.addColorStop(0.7, 'rgb(186,170,172)'); g.addColorStop(1, rgba(mix(TYR_MID, BONE, 0.3), 1));
  c.fillStyle = g; c.fill(face);
  c.save(); c.clip(face);
  /* the planes: sockets, the side of the nose, under the cheekbones, under the lip */
  c.fillStyle = 'rgba(20,18,20,.42)';
  c.beginPath(); c.ellipse(40.5, 43, 7.2, 4.4, 0.08, 0, TAU); c.fill();
  c.beginPath(); c.ellipse(59.5, 43, 7.2, 4.4, -0.08, 0, TAU); c.fill();
  poly(c, [50, 40, 53.6, 58, 50, 59.5]); c.fillStyle = 'rgba(20,18,20,.36)'; c.fill();
  c.fillStyle = 'rgba(20,18,20,.26)';
  c.beginPath(); c.moveTo(33, 55); c.quadraticCurveTo(39, 60, 41, 70); c.lineTo(36, 66); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(67, 55); c.quadraticCurveTo(61, 60, 59, 70); c.lineTo(64, 66); c.closePath(); c.fill();
  c.beginPath(); c.ellipse(50, 71.6, 5, 1.5, 0, 0, TAU); c.fill();
  /* engraver's lines following the cheeks and the brow */
  c.strokeStyle = 'rgba(16,14,16,.3)'; c.lineWidth = Math.max(0.5, px * 0.8);
  c.beginPath();
  for (let i = 0; i < 5; i++) { c.moveTo(32 + i * 1.6, 50 + i * 2.6); c.quadraticCurveTo(36 + i, 62 + i, 43 + i * 0.6, 74 + i * 0.6); c.moveTo(68 - i * 1.6, 50 + i * 2.6); c.quadraticCurveTo(64 - i, 62 + i, 57 - i * 0.6, 74 + i * 0.6); }
  for (let i = 0; i < 3; i++) { c.moveTo(38, 25 + i * 3); c.quadraticCurveTo(50, 22 + i * 3, 62, 25 + i * 3); }
  c.stroke();
  /* the shade of the serpents on the forehead */
  g = c.createLinearGradient(0, 18, 0, 31); g.addColorStop(0, 'rgba(0,0,0,.6)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(28, 18, 44, 13);
  c.restore();
  c.strokeStyle = 'rgb(8,9,8)'; c.lineWidth = Math.max(0.8, px * 1.1); c.stroke(face);
  /* brows: heavy and level, a little lower at the nose */
  c.fillStyle = 'rgb(10,10,10)';
  c.beginPath(); c.moveTo(33, 36.4); c.quadraticCurveTo(41, 34.2, 48.2, 38.4); c.lineTo(48, 40.4); c.quadraticCurveTo(41, 37.4, 33.4, 38.4); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(67, 36.4); c.quadraticCurveTo(59, 34.2, 51.8, 38.4); c.lineTo(52, 40.4); c.quadraticCurveTo(59, 37.4, 66.6, 38.4); c.closePath(); c.fill();
  /* eyes: pale irises under heavy lids, a hard catchlight, looking straight out */
  for (const s of [-1, 1]) {
    const ex = 50 + s * 9.5, ey = 44.6;
    c.beginPath(); c.moveTo(ex - 5.6, ey + 0.3); c.quadraticCurveTo(ex, ey - 3.6, ex + 5.6, ey + 0.3); c.quadraticCurveTo(ex, ey + 3, ex - 5.6, ey + 0.3); c.closePath();
    c.fillStyle = 'rgb(214,210,196)'; c.fill();
    c.save(); c.clip();
    c.beginPath(); c.arc(ex, ey - 0.1, 2.9, 0, TAU); c.fillStyle = s < 0 ? rgba(mix(VERD_HI, BONE, 0.5), 1) : rgba(mix(TYR_HI, BONE, 0.55), 1); c.fill();
    c.strokeStyle = 'rgb(14,14,14)'; c.lineWidth = 0.7; c.stroke();
    c.beginPath(); c.arc(ex, ey - 0.1, 1.25, 0, TAU); c.fillStyle = 'rgb(6,6,6)'; c.fill();
    c.beginPath(); c.arc(ex - 0.9, ey - 1, 0.6, 0, TAU); c.fillStyle = '#fff'; c.fill();
    /* the lid, down over the top of the iris */
    c.beginPath(); c.moveTo(ex - 6, ey - 4); c.lineTo(ex + 6, ey - 4); c.lineTo(ex + 6, ey - 0.6); c.quadraticCurveTo(ex, ey - 2.5, ex - 6, ey - 0.6); c.closePath(); c.fillStyle = 'rgb(120,116,108)'; c.fill();
    c.restore();
    c.beginPath(); c.moveTo(ex - 5.8, ey + 0.2); c.quadraticCurveTo(ex, ey - 2.3, ex + 5.8, ey + 0.2); c.strokeStyle = 'rgb(8,8,8)'; c.lineWidth = 1.25; c.stroke();
    c.beginPath(); c.moveTo(ex - 5.2, ey + 0.8); c.quadraticCurveTo(ex, ey + 3.1, ex + 5.2, ey + 0.8); c.strokeStyle = 'rgba(8,8,8,.7)'; c.lineWidth = 0.6; c.stroke();
  }
  /* the nose, straight; the mouth, closed and level */
  c.strokeStyle = 'rgba(8,8,8,.85)'; c.lineWidth = 0.8;
  c.beginPath(); c.moveTo(48.3, 40.6); c.lineTo(47.6, 56.4); c.quadraticCurveTo(46, 58.6, 47.4, 59.6); c.moveTo(52.6, 59.6); c.quadraticCurveTo(54, 58.6, 52.6, 56.6); c.stroke();
  c.beginPath(); c.moveTo(48, 60.2); c.quadraticCurveTo(50, 61, 52, 60.2); c.stroke();
  c.fillStyle = 'rgba(96,52,64,.55)';
  c.beginPath(); c.moveTo(43.4, 66.2); c.quadraticCurveTo(47, 64.2, 50, 65.2); c.quadraticCurveTo(53, 64.2, 56.6, 66.2); c.quadraticCurveTo(50, 70.2, 43.4, 66.2); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(42.6, 66.2); c.lineTo(57.4, 66.2); c.strokeStyle = 'rgb(8,8,8)'; c.lineWidth = 1.1; c.stroke();
  c.beginPath(); c.moveTo(42.6, 66.2); c.lineTo(41.8, 66.8); c.moveTo(57.4, 66.2); c.lineTo(58.2, 66.8); c.lineWidth = 0.8; c.stroke();
  /* two serpents down over the brow, in front */
  for (const s of [-1, 1]) {
    const sp = writhe(50 + s * 6, 20, Math.PI / 2 + s * 0.9, 20, 12, { wave: 1.6, freq: 2.2, phase: s * 2 + 1, curl: -s * 0.9 });
    serpent(c, sp[0], sp[1], { r: 2.1, px, detail: 0.45, flick: s > 0 ? 1 : 0, seed: 40 + s });
  }
}

/** A metope of the Parthenon's kind: a square panel between triglyphs, an Amazon and a Greek in relief, lit from the left. */
function metope(c: C2, px: number) {
  /* box 124 x 100 */
  let g: CanvasGradient;
  const stone = (x: number, y: number, w: number, h: number, l = 0) => { g = c.createLinearGradient(x, y, x + w, y + h); g.addColorStop(0, 'rgb(' + (150 + l) + ',' + (146 + l) + ',' + (132 + l) + ')'); g.addColorStop(1, 'rgb(' + (96 + l) + ',' + (94 + l) + ',' + (88 + l) + ')'); c.fillStyle = g; c.fillRect(x, y, w, h); };
  /* the band above and the band below */
  stone(0, 4, 124, 7, 14); stone(0, 89, 124, 7, -6);
  c.fillStyle = 'rgba(0,0,0,.5)'; c.fillRect(0, 11, 124, 2.2);
  /* triglyphs: three bars and their grooves */
  for (const x0 of [0, 100]) {
    stone(x0, 13, 24, 76, 4);
    for (let i = 0; i < 3; i++) {
      const x = x0 + 2.4 + i * 7.2;
      c.fillStyle = 'rgba(8,8,8,.55)'; c.fillRect(x + 4.4, 16, 2.6, 73);
      c.fillStyle = 'rgba(232,226,208,.8)'; c.fillRect(x, 16, 0.9, 73);
    }
    c.fillStyle = 'rgba(8,8,8,.4)'; c.fillRect(x0, 13, 24, 3);
  }
  /* the panel, cut back behind them */
  g = c.createLinearGradient(24, 13, 100, 89); g.addColorStop(0, 'rgb(74,73,68)'); g.addColorStop(1, 'rgb(104,101,92)'); c.fillStyle = g; c.fillRect(24, 13, 76, 76);
  g = c.createLinearGradient(24, 0, 34, 0); g.addColorStop(0, 'rgba(0,0,0,.6)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(24, 13, 10, 76);
  g = c.createLinearGradient(0, 13, 0, 22); g.addColorStop(0, 'rgba(0,0,0,.55)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(24, 13, 76, 9);
  /* the two figures, each shape raised: its shadow, its lit edge, its face */
  const figs = (dx: number, dy: number, fill: string) => {
    c.save(); c.translate(28 + dx, 17 + dy); c.fillStyle = fill; c.strokeStyle = fill; c.lineCap = 'round';
    /* the Amazon, striding from the left: cap, crescent shield, axe raised */
    poly(c, [13, 68, 8, 68, 15, 47, 21, 48]); c.fill();
    poly(c, [26, 68, 32, 68, 27, 49, 21, 47]); c.fill();
    poly(c, [14, 49, 26, 49, 29, 29, 18, 27]); c.fill();
    c.beginPath(); c.arc(26, 22, 4.6, 0, TAU); c.fill();
    poly(c, [21.4, 21, 25, 13.6, 31, 13, 33.4, 17.6, 30, 17]); c.fill();
    poly(c, [19, 29, 23, 28, 16, 13, 12.4, 14.4]); c.fill();
    c.lineWidth = 1.8; c.beginPath(); c.moveTo(13, 15); c.lineTo(22, 4); c.stroke();
    poly(c, [20, 3, 25, 1.6, 26.4, 7, 22.6, 6]); c.fill();
    c.beginPath(); c.arc(31, 38, 8.4, -0.9, Math.PI + 0.9); c.arc(31, 31.6, 4.4, Math.PI + 0.3, -0.3, true); c.closePath(); c.fill();
    /* the Greek, braced against her: crest, round shield, sword back */
    poly(c, [55, 68, 60, 68, 54, 48, 48, 49]); c.fill();
    poly(c, [40, 68, 45, 68, 49, 49, 44, 47]); c.fill();
    poly(c, [44, 49, 55, 49, 53, 28, 42, 30]); c.fill();
    c.beginPath(); c.arc(45, 23, 4.6, 0, TAU); c.fill();
    c.beginPath(); c.moveTo(40.4, 20); c.quadraticCurveTo(44, 11, 52, 14.6); c.quadraticCurveTo(55, 18, 53.6, 24); c.quadraticCurveTo(51, 17.6, 45.6, 17.6); c.closePath(); c.fill();
    poly(c, [52, 29, 55.6, 30.4, 61, 20, 57.6, 18.6]); c.fill();
    c.lineWidth = 1.7; c.beginPath(); c.moveTo(59.4, 19.4); c.lineTo(53, 6); c.stroke();
    c.beginPath(); c.arc(42.6, 40, 9.6, 0, TAU); c.fill();
    c.restore();
  };
  figs(1.6, 1.8, 'rgba(10,10,10,.75)');
  figs(-0.8, -0.8, 'rgb(232,226,208)');
  figs(0, 0, 'rgb(158,153,138)');
  /* the shield's boss and rim, the ground line they stand on */
  c.strokeStyle = 'rgba(20,20,18,.6)'; c.lineWidth = Math.max(0.6, px * 0.8);
  c.beginPath(); c.arc(70.6, 57, 7, 0, TAU); c.stroke();
  c.beginPath(); c.arc(70.6, 57, 1.8, 0, TAU); c.fillStyle = 'rgb(206,200,184)'; c.fill();
  c.fillStyle = 'rgb(132,128,116)'; c.fillRect(24, 85, 76, 4);
  c.fillStyle = 'rgba(232,226,208,.7)'; c.fillRect(24, 85, 76, 0.8);
}

function tallies(c: C2) {
  /* box 100 x 100: three kills, scratched */
  for (let i = 0; i < 3; i++) {
    const x = 26 + i * 24, lean = 3 + hash(i * 2.1) * 4;
    for (const [dx, col, w] of [[1.6, 'rgba(0,0,0,.8)', 7.5], [0, rgba(BRONZE, 1), 7], [-1.2, rgba(BRONZE_HI, 1), 2.2]] as [number, string, number][]) {
      c.beginPath(); c.moveTo(x + lean + dx, 14 + hash(i) * 6 + dx); c.lineTo(x - lean + dx, 88 - hash(i * 3) * 6 + dx);
      c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.stroke();
    }
  }
}

function vials(c: C2) {
  /* box 100 x 100: the dose and the antidote */
  const one = (x: number, liq: string, hi: string, level: number) => {
    let g: CanvasGradient;
    c.beginPath(); c.ellipse(x + 2, 94, 15, 2.6, 0, 0, TAU); c.fillStyle = 'rgba(0,0,0,.7)'; c.fill();
    const glass = new Path2D(`M${x - 5} 20 L${x - 5} 34 C${x - 15} 40 ${x - 15} 52 ${x - 15} 60 L${x - 15} 84 Q${x - 15} 92 ${x - 7} 92 L${x + 7} 92 Q${x + 15} 92 ${x + 15} 84 L${x + 15} 60 C${x + 15} 52 ${x + 15} 40 ${x + 5} 34 L${x + 5} 20 Z`);
    c.fillStyle = 'rgba(40,44,40,1)'; c.fill(glass);
    c.save(); c.clip(glass);
    g = c.createLinearGradient(x - 15, 0, x + 15, 0); g.addColorStop(0, rgba(hi, 1)); g.addColorStop(0.4, rgba(liq, 1)); g.addColorStop(1, rgba(mix(liq, INK, 0.55), 1));
    c.fillStyle = g; c.fillRect(x - 16, level, 32, 94 - level);
    c.beginPath(); c.ellipse(x, level, 15, 2.2, 0, 0, TAU); c.fillStyle = rgba(hi, 1); c.fill();
    c.restore();
    c.strokeStyle = rgba(BONE, 0.9); c.lineWidth = 1.4; c.stroke(glass);
    c.beginPath(); c.moveTo(x - 10.6, 48); c.lineTo(x - 10.6, 82); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 2; c.stroke();
    /* stopper */
    g = c.createLinearGradient(x - 7, 0, x + 7, 0); g.addColorStop(0, rgba(BRONZE_HI, 1)); g.addColorStop(1, rgba(BRONZE_LO, 1));
    c.fillStyle = g; c.fillRect(x - 6.6, 10, 13.2, 11);
  };
  one(28, TYR_MID, TYR_HI, 50);
  one(72, VERD, VERD_HI, 58);
}

/** The disputed tier, ghosted: a head in profile with the long stained hair, in dashed tyrian. */
function ghostHair(c: C2, x: number, y: number, size: number, a: number, px: number) {
  if (a <= 0.004) return;
  const k = size / 100;
  c.save(); c.translate(x - size * 0.5, y - size * 0.5); c.scale(k, k);
  c.lineCap = 'round'; c.lineJoin = 'round';
  c.setLineDash([4.2, 3.2]); c.strokeStyle = rgba(TYR_HI, a); c.lineWidth = Math.max(1.3, px * 1.4) / k;
  /* brow, nose, lips, chin, neck */
  c.beginPath(); c.moveTo(62, 12); c.quadraticCurveTo(72, 16, 72, 28); c.lineTo(77, 39); c.lineTo(72, 41); c.lineTo(73, 46); c.lineTo(70, 48); c.quadraticCurveTo(72, 56, 62, 58); c.lineTo(58, 60); c.lineTo(58, 72); c.stroke();
  /* the hair, root to tip */
  c.strokeStyle = rgba(TYR_MID, a);
  for (let i = 0; i < 7; i++) {
    const u = i / 6;
    c.beginPath(); c.moveTo(62 - u * 8, 12 - u * 2); c.bezierCurveTo(40 - u * 22, 8 + u * 6, 30 - u * 14, 40 + u * 4, 44 - u * 22, 66 + u * 4); c.bezierCurveTo(50 - u * 22, 78, 36 - u * 18, 86, 40 - u * 26, 97 - u * 4); c.stroke();
  }
  c.setLineDash([]);
  /* hatching where the dye lies */
  c.beginPath();
  for (let i = 0; i < 12; i++) { const yy = 22 + i * 6; c.moveTo(20 + (i % 3) * 3, yy + 5); c.lineTo(38 + (i % 2) * 6, yy); }
  c.strokeStyle = rgba(TYR, a * 0.9); c.lineWidth = Math.max(1, px) / k; c.stroke();
  c.restore();
}
/** The disputed tier, ghosted: her body drawn as the vessel, the poison standing in it. */
function ghostVessel(c: C2, x: number, y: number, size: number, a: number, px: number) {
  if (a <= 0.004) return;
  const k = size / 100;
  c.save(); c.translate(x - size * 0.35, y - size * 0.5); c.scale(k, k);
  c.lineCap = 'round'; c.lineJoin = 'round';
  const body = new Path2D('M35 4 C29 4 27 12 31 17 L31 22 C19 24 13 30 13 40 C13 50 21 54 23 62 C17 70 15 80 19 96 L51 96 C55 80 53 70 47 62 C49 54 57 50 57 40 C57 30 51 24 39 22 L39 17 C43 12 41 4 35 4 Z');
  /* the level of what was prepared in her */
  c.save(); c.clip(body);
  c.beginPath();
  for (let i = 0; i < 16; i++) { c.moveTo(8, 52 + i * 4); c.lineTo(62, 44 + i * 4); }
  c.strokeStyle = rgba(TYR_MID, a * 0.8); c.lineWidth = Math.max(1, px) / k; c.stroke();
  c.restore();
  c.setLineDash([4.2, 3.2]); c.strokeStyle = rgba(TYR_HI, a); c.lineWidth = Math.max(1.3, px * 1.4) / k;
  c.stroke(body);
  /* the handles of the jar where her arms would be */
  c.beginPath(); c.moveTo(15, 32); c.bezierCurveTo(-2, 34, -2, 56, 21, 58); c.moveTo(55, 32); c.bezierCurveTo(72, 34, 72, 56, 49, 58); c.stroke();
  c.beginPath(); c.moveTo(14, 48); c.lineTo(56, 48); c.stroke();
  c.setLineDash([]);
  c.restore();
}

/* ------------------------------------------------------------------ */
/* where they stand                                                    */
/* ------------------------------------------------------------------ */

type Emblem = { id: string; tier: 0 | 1 | 2; depth: 0 | 1 | 2; aspect: number; size: number; wide: [number, number]; tall: [number, number]; delay: number; x: number; y: number; set: boolean };
/* places are fractions of the tier's own band: [x, y]; `wide` for a box wider than it is tall, `tall` for a phone */
const EMBLEMS: Emblem[] = [
  { id: 'metope', tier: 0, depth: 0, aspect: 1.24, size: 0.6, wide: [0.9, 0.3], tall: [0.76, 0.12], delay: 0.36, x: 0, y: 0, set: false },
  { id: 'echidna', tier: 0, depth: 0, aspect: 2.5, size: 0.42, wide: [0.83, 0.86], tall: [0.56, 0.92], delay: 0.18, x: 0, y: 0, set: false },
  { id: 'archer', tier: 0, depth: 1, aspect: 1.4, size: 0.78, wide: [0.13, 0.46], tall: [0.3, 0.3], delay: 0, x: 0, y: 0, set: false },
  { id: 'pot', tier: 0, depth: 1, aspect: 1, size: 0.7, wide: [0.35, 0.62], tall: [0.24, 0.72], delay: 0.09, x: 0, y: 0, set: false },
  { id: 'gorgon', tier: 0, depth: 2, aspect: 1, size: 1.16, wide: [0.6, 0.5], tall: [0.68, 0.5], delay: 0.27, x: 0, y: 0, set: false },
  { id: 'ios', tier: 1, depth: 0, aspect: 1.5, size: 0.8, wide: [0.24, 0.5], tall: [0.3, 0.3], delay: 0.2, x: 0, y: 0, set: false },
  { id: 'vials', tier: 1, depth: 1, aspect: 1, size: 0.8, wide: [0.58, 0.52], tall: [0.72, 0.62], delay: 0.1, x: 0, y: 0, set: false },
  { id: 'tallies', tier: 1, depth: 2, aspect: 1, size: 1.0, wide: [0.88, 0.5], tall: [0.26, 0.8], delay: 0, x: 0, y: 0, set: false },
  { id: 'hair', tier: 2, depth: 0, aspect: 1, size: 0.9, wide: [0.84, 0.5], tall: [0.74, 0.5], delay: 0.15, x: 0, y: 0, set: false },
  { id: 'vessel', tier: 2, depth: 1, aspect: 0.7, size: 0.96, wide: [0.3, 0.5], tall: [0.24, 0.5], delay: 0, x: 0, y: 0, set: false },
];
/* far, mid, near: how strong, how far it slides against the scroll, the size it arrives from */
const STRONG = [0.28, 0.32, 0.22], SLIDE = [-16, 0, 22], FROM = [0.5, 0.8, 1.7];

const cv = document.getElementById('thesis-art') as HTMLCanvasElement | null;
const boxes = [document.getElementById('t1'), document.getElementById('t2'), document.getElementById('t3')] as (HTMLInputElement | null)[];

if (cv && boxes.every(Boolean)) {
  const T: number[] = boxes.map((b) => (b!.checked ? 1 : 0));
  const pic = live(cv, (c, f) => {
    const { w, h, dt, par } = f;
    for (let i = 0; i < 3; i++) T[i] = toward(T[i], boxes[i]!.checked ? 1 : 0, dt, 0.85);
    /* the ground the page's box had: its ink, a little depth to it */
    c.fillStyle = rgba(INK, 1); c.fillRect(0, 0, w, h);
    const gl = c.createRadialGradient(w * 0.5, h * 0.4, 0, w * 0.5, h * 0.5, Math.max(w, h) * 0.7); gl.addColorStop(0, 'rgba(34,32,24,.55)'); gl.addColorStop(1, 'rgba(34,32,24,0)');
    c.fillStyle = gl; c.fillRect(0, 0, w, h);
    /* each tier that is on (or leaving) takes a band of the box, in the order of the sentences */
    const tall = h > w * 1.05, weight = tall ? [5, 3, 2.2] : [1.25, 1, 0.9];
    const share = T.map((t, i) => weight[i] * smooth(t)), sum = share[0] + share[1] + share[2] || 1;
    let y0 = 0;
    const band: [number, number][] = [];
    for (let i = 0; i < 3; i++) { const bh = (h * share[i]) / sum; band.push([y0, Math.max(bh, 1)]); y0 += bh; }
    const px = 1;
    for (const depth of [0, 1, 2]) for (const e of EMBLEMS) {
      if (e.depth !== depth) continue;
      const k = smooth(seg(T[e.tier], e.delay, e.delay + 0.6));
      const [by, bh] = band[e.tier], pl = tall ? e.tall : e.wide;
      /* a band that is only a strip while its tier comes or goes still gives its emblems room */
      const room = tall ? Math.min(w * 0.5, Math.max(bh, 120) / (e.tier === 0 ? 3.1 : 2.1)) : Math.min(Math.max(bh, 96) * 1.0, w / 3.9);
      const size = room * e.size, tx = w * pl[0], ty = by + bh * pl[1];
      if (!e.set) { e.x = tx; e.y = ty; e.set = true; }
      e.x = ease(e.x, tx, dt, 5); e.y = ease(e.y, ty, dt, 5);
      if (k <= 0.004) continue;
      /* it arrives from its own depth: the far ones grow toward the eye, the near ones fall back into place */
      const sc = lerp(FROM[depth], 1, k), s = size * sc, a = STRONG[depth] * k;
      const x = lerp(w * 0.5, e.x, 0.25 + 0.75 * k) + (depth === 1 ? (1 - k) * (e.x < w / 2 ? -40 : 40) : 0), y = e.y + par * SLIDE[depth] + (1 - k) * (depth === 0 ? -10 : depth === 2 ? 18 : 0);
      switch (e.id) {
        case 'archer': sprite(c, 'archer', 1.4, x, y, s, a * 0.82, (g) => archer(g)); break;
        case 'pot': sprite(c, 'pot', 1, x, y, s, a, (g, p) => pot(g, p)); break;
        case 'echidna': sprite(c, 'echidna', 2.5, x, y, s, a, (g, p) => echidna(g, p)); break;
        case 'metope': sprite(c, 'metope', 1.24, x, y, s, a * 0.9, (g, p) => metope(g, p)); break;
        case 'gorgon': gorgonEmblem(c, x, y, s, a); break;
        case 'tallies': sprite(c, 'tallies', 1, x, y, s, a * 1.1, (g) => tallies(g)); break;
        case 'vials': sprite(c, 'vials', 1, x, y, s, a * 1.1, (g) => vials(g)); break;
        case 'ios': {
          /* the one word the reading goes through, in the page's display face at its sturdy weight */
          c.save(); c.font = '600 ' + Math.max(40, s).toFixed(1) + 'px "Bodoni Moda", "Bodoni 72", Didot, serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
          c.fillStyle = rgba(BRONZE_HI, a * 0.62); c.fillText('ἰός', x, y);
          c.restore();
          break;
        }
        case 'hair': ghostHair(c, x, y, s, k * 0.5, px); break;
        case 'vessel': ghostVessel(c, x, y, s, k * 0.5, px); break;
      }
    }
    /* quieter toward the left edge, where every line of the sentence begins */
    const veil = c.createLinearGradient(0, 0, w * 0.5, 0); veil.addColorStop(0, rgba(INK, 0.3)); veil.addColorStop(1, rgba(INK, 0));
    c.fillStyle = veil; c.fillRect(0, 0, w * 0.5, h);
  }, { from: 1.2, to: 0.8, speed: 2 });
  /* the word is set in a face that may arrive after the first paint */
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => pic?.redraw()).catch(() => {});
}

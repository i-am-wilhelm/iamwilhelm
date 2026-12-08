/**
 * True Amazons, step IV: the recipe, painted.
 *
 * A Scythian cauldron: a round bronze belly on a flaring foot, two upright
 * handles on the rim, a rope and a viper's zigzag cast round it. The light
 * is warm from the upper left; the right edge takes a cold green. A quarter
 * of the wall is cut away, as the kurgan was, so what is inside shows, and
 * the cut metal is hatched.
 *
 * The page's own script runs the recipe. This reads where it stands (which
 * of the three buttons are used, what the day counter says) and paints it:
 *
 *   vipers   the mother comes down over the rim and coils on the bottom,
 *            her young after her
 *   blood    a small pot tips, the blood runs in a stream with a splash,
 *            the level rises over the snakes, the pot is set down empty
 *   dung     the heap rises behind, closes over the mouth and banks up in
 *            front; a little steam stands off it
 *   days     the mass works: bubbles climb through it, the watery part
 *            rises on the blood, straw pale and then the green of the
 *            finished poison, and the snakes go to nothing
 *
 * Painted arrows wait at the back for what is being made.
 * Drawn in units of 240 x 260.
 */
import { TAU, cache, clamp01, halo, hash, lerp, noise, reduce, rpos, seg, smooth } from '../kit';
import { BONE, BRONZE, BRONZE_HI, TYR, TYR_HI, TYR_MID, VERD, VERD_HI, VERD_LO, live, mix, poly, rgba, serpent, toward, type Frame } from './paint';

const W = 240, H = 260, CX = 120, RIM = 92, BOT = 178, GY = 214;
const RX = 61.5, RY = 11, RXI = 55.5, RYI = 8.4, WALL = 3.4, FLOOR = 174.5, LEVEL = 126;
const rgb = (t: string) => 'rgb(' + t + ')';
const DUNG = '59,42,18', CLAY = '156,97,64';

/* the cauldron's profile: half its width at height y */
function hwOut(y: number) {
  if (y <= BOT) {
    const v = clamp01((y - RIM) / (BOT - RIM));
    let w = 70 * Math.pow(1 - Math.pow(v, 2.6), 1 / 2.2);
    if (v < 0.4) w *= 1 - 0.15 * Math.pow(1 - v / 0.4, 2);
    return Math.max(13, w);
  }
  const s = clamp01((y - BOT) / (GY - BOT));
  return s < 0.3 ? lerp(13, 10.5, s / 0.3) : 10.5 + 24.5 * Math.pow((s - 0.3) / 0.7, 1.8);
}
/* the cut runs down the wall on one line of longitude */
const cutX = (y: number) => CX + 0.07 * hwOut(y);
const AC = (() => { let a = 1.5; for (let i = 0; i < 6; i++) a = Math.acos(Math.max(-1, Math.min(1, (cutX(RIM + RY * Math.sin(a)) - CX) / RX))); return a; })();
const CUT_TOP = RIM + RY * Math.sin(AC);

function bodyPath(c: CanvasRenderingContext2D) {
  c.beginPath(); c.moveTo(CX - hwOut(RIM), RIM);
  for (let y = RIM; y <= GY; y += 2) c.lineTo(CX - hwOut(y), y);
  c.ellipse(CX, GY, 35, 5, 0, Math.PI, 0, true);
  for (let y = GY; y >= RIM; y -= 2) c.lineTo(CX + hwOut(y), y);
  c.ellipse(CX, RIM, hwOut(RIM), RY, 0, 0, Math.PI);
  c.closePath();
}
/** The mouth and the part of the inside the cut lays open. */
function insidePath(c: CanvasRenderingContext2D) {
  c.beginPath(); c.moveTo(CX - RXI, RIM);
  c.ellipse(CX, RIM, RXI, RYI, 0, Math.PI, TAU);
  for (let y = RIM; y <= FLOOR; y += 2) c.lineTo(CX + hwOut(y) - WALL, y);
  c.lineTo(CX + hwOut(FLOOR) - WALL, FLOOR); c.lineTo(cutX(FLOOR), FLOOR);
  for (let y = FLOOR; y >= CUT_TOP; y -= 2) c.lineTo(cutX(y), y);
  c.ellipse(CX, RIM, RX, RY, 0, AC, Math.PI);
  c.closePath();
}

/* ------------------------------------------------------------------ */
/* still layers                                                        */
/* ------------------------------------------------------------------ */

function backdrop(c: CanvasRenderingContext2D) {
  let g = c.createLinearGradient(0, 0, 0, 176); g.addColorStop(0, 'rgb(11,12,10)'); g.addColorStop(1, 'rgb(26,27,19)');
  c.fillStyle = g; c.fillRect(0, 0, W, 176);
  halo(c, 10, 40, 210, BRONZE, 0.2); halo(c, 250, 120, 150, VERD_LO, 0.16);
  /* the ground, going back into the dark */
  g = c.createLinearGradient(0, 170, 0, H); g.addColorStop(0, 'rgb(30,27,18)'); g.addColorStop(0.3, 'rgb(62,49,28)'); g.addColorStop(1, 'rgb(26,21,14)');
  c.fillStyle = g; c.fillRect(0, 172, W, H - 172);
  g = c.createLinearGradient(0, 0, W, 0); g.addColorStop(0, rgba(BRONZE_HI, 0.16)); g.addColorStop(0.5, rgba(BRONZE_HI, 0)); g.addColorStop(1, 'rgba(4,10,9,.5)');
  c.fillStyle = g; c.fillRect(0, 172, W, H - 172);
  g = c.createLinearGradient(0, 166, 0, 184); g.addColorStop(0, 'rgba(11,12,10,0)'); g.addColorStop(0.4, 'rgba(11,12,10,.9)'); g.addColorStop(1, 'rgba(11,12,10,0)');
  c.fillStyle = g; c.fillRect(0, 166, W, 18);
  for (let i = 0; i < 150; i++) {
    const v = Math.pow(hash(i * 1.3), 1.4), y = 180 + v * 78, x = hash(i * 2.9 + 1) * W;
    c.fillStyle = hash(i + 3) > 0.5 ? 'rgba(8,7,5,.35)' : rgba(BRONZE_HI, 0.1 + 0.12 * (1 - x / W));
    c.fillRect(x, y, 1.5 + v * 5, 0.6 + v * 0.5);
  }
  for (let i = 0; i < 16; i++) {
    const v = hash(i * 3.3 + 2), x = hash(i * 1.9) * W, y = 196 + v * 60, r = 1 + v * 2.2;
    c.beginPath(); c.ellipse(x + r, y + r * 0.5, r * 1.6, r * 0.5, 0, 0, TAU); c.fillStyle = 'rgba(0,0,0,.4)'; c.fill();
    c.beginPath(); c.ellipse(x, y, r * 1.3, r, 0, 0, TAU); c.fillStyle = 'rgb(84,76,60)'; c.fill();
    c.beginPath(); c.ellipse(x - r * 0.3, y - r * 0.3, r * 0.7, r * 0.45, 0, 0, TAU); c.fillStyle = 'rgba(190,176,140,.6)'; c.fill();
  }
}

/** The arrows the poison is for, stuck in the ground at the back: shafts painted like the vipers. */
function arrows(c: CanvasRenderingContext2D, shift: number, glint: number) {
  ([[26, 184, -0.1, 96], [40, 180, 0.07, 104], [53, 186, 0.2, 88]] as [number, number, number, number][]).forEach(([x0, y0, lean, len], i) => {
    const x = x0 + shift, tx = x + Math.sin(lean) * len, ty = y0 - Math.cos(lean) * len, nx = Math.cos(lean), ny = Math.sin(lean);
    c.beginPath(); c.ellipse(x + 12, y0 + 1, 14, 1.4, 0, 0, TAU); c.fillStyle = 'rgba(0,0,0,.4)'; c.fill();
    c.beginPath(); c.moveTo(x, y0); c.lineTo(tx, ty); c.strokeStyle = 'rgb(8,8,6)'; c.lineWidth = 3.4; c.stroke();
    c.strokeStyle = 'rgb(112,84,44)'; c.lineWidth = 2.2; c.stroke();
    c.beginPath(); c.moveTo(x - nx * 0.5, y0 - ny * 0.5); c.lineTo(tx - nx * 0.5, ty - ny * 0.5); c.strokeStyle = rgba(BRONZE_HI, 0.5); c.lineWidth = 0.6; c.stroke();
    /* the zigzag down the shaft */
    c.beginPath();
    for (let j = 0; j < 12; j++) { const u = 0.2 + j * 0.045, px = lerp(x, tx, u), py = lerp(y0, ty, u), s = j % 2 ? 1 : -1; if (j) c.lineTo(px + nx * s, py + ny * s); else c.moveTo(px + nx * s, py + ny * s); }
    c.strokeStyle = rgb(i === 1 ? TYR_HI : VERD_HI); c.lineWidth = 0.7; c.stroke();
    /* fletching */
    for (const s of [-1, 1]) { poly(c, [tx, ty, tx + nx * 4.4 * s - Math.sin(lean) * 3, ty + ny * 4.4 * s + Math.cos(lean) * 3, tx + nx * 4.4 * s - Math.sin(lean) * 15, ty + ny * 4.4 * s + Math.cos(lean) * 15, tx - Math.sin(lean) * 18, ty + Math.cos(lean) * 18]); c.fillStyle = s < 0 ? 'rgb(150,140,116)' : 'rgb(92,86,72)'; c.fill(); c.strokeStyle = 'rgba(8,8,6,.8)'; c.lineWidth = 0.5; c.stroke(); }
    if (glint > 0.01) halo(c, tx, ty + 12, 14, VERD_HI, 0.22 * glint);
  });
}

/** The cauldron from outside, and the bare inside of it where the wall is cut away. */
function cauldron(c: CanvasRenderingContext2D) {
  c.lineJoin = 'round'; c.lineCap = 'round';
  let g: CanvasGradient;
  /* the far handle stands behind the rim */
  handle(c, CX + 54, RIM - 6.5, 0.8);
  bodyPath(c);
  g = c.createLinearGradient(CX - 70, 0, CX + 70, 0);
  g.addColorStop(0, 'rgb(74,48,18)'); g.addColorStop(0.1, 'rgb(128,88,36)'); g.addColorStop(0.27, 'rgb(236,196,118)'); g.addColorStop(0.44, 'rgb(183,132,58)'); g.addColorStop(0.72, 'rgb(84,56,22)'); g.addColorStop(0.93, 'rgb(40,34,20)'); g.addColorStop(1, 'rgb(62,104,86)');
  c.fillStyle = g; c.fill();
  c.save(); c.clip();
  g = c.createLinearGradient(0, RIM, 0, GY); g.addColorStop(0, 'rgba(255,236,190,.12)'); g.addColorStop(0.35, 'rgba(0,0,0,0)'); g.addColorStop(0.7, 'rgba(0,0,0,.42)'); g.addColorStop(0.82, 'rgba(0,0,0,.62)'); g.addColorStop(1, 'rgba(0,0,0,.2)');
  c.fillStyle = g; c.fillRect(40, RIM - 12, 160, GY - RIM + 20);
  /* the engraver's lines round the belly */
  c.beginPath();
  for (let i = 0; i < 9; i++) { const y = 112 + i * 8.2, hw = hwOut(y), sag = 5.5 + i * 0.7; c.moveTo(CX - hw, y); c.quadraticCurveTo(CX, y + sag * 2, CX + hw, y); }
  c.strokeStyle = 'rgba(40,24,8,.2)'; c.lineWidth = 0.6; c.stroke();
  /* cast in the mould: a rope under the rim, the viper's zigzag round the belly */
  const band = (y: number, sag: number) => (x: number) => { const hw = hwOut(y), u = (x - CX) / hw; return y + sag * (1 - u * u); };
  const rope = band(106, 9);
  for (let x = CX - 66; x < CX + 66; x += 3.2) {
    const y = rope((x - CX) * 0.985 + CX), lit = clamp01(1 - (x - 56) / 110);
    c.beginPath(); c.ellipse(x, y, 2.3, 1.5, -0.7, 0, TAU); c.fillStyle = rgb(mix('52,34,14', '246,214,146', lit * lit)); c.fill();
    c.beginPath(); c.ellipse(x + 0.5, y + 0.6, 2.3, 1.5, -0.7, 0.2, 2.6); c.strokeStyle = 'rgba(30,18,6,.7)'; c.lineWidth = 0.6; c.stroke();
  }
  const z0 = band(122, 12), z1 = band(136, 12.5);
  c.beginPath();
  for (let i = 0; i <= 22; i++) { const a = -1.36 + (i / 22) * 2.72, x = CX + Math.sin(a) * hwOut(130) * 0.985, y = (i % 2 ? z0 : z1)(x); if (i) c.lineTo(x, y); else c.moveTo(x, y); }
  c.strokeStyle = 'rgba(34,20,6,.75)'; c.lineWidth = 2.6; c.stroke();
  c.translate(-0.6, -0.7); c.strokeStyle = rgba('250,222,160', 0.6); c.lineWidth = 0.9; c.stroke(); c.translate(0.6, 0.7);
  /* the belly's own light, and the green come up in the hollows and on the cold side */
  c.globalCompositeOperation = 'lighter';
  c.save(); c.translate(87, 126); c.rotate(0.16); c.scale(1, 2.1); halo(c, 0, 0, 15, '255,240,204', 0.5); c.restore();
  c.save(); c.translate(85, 119); c.rotate(0.2); c.beginPath(); c.ellipse(0, 0, 2.2, 9, 0, 0, TAU); c.fillStyle = 'rgba(255,248,226,.6)'; c.fill(); c.restore();
  c.globalCompositeOperation = 'source-over';
  for (let i = 0; i < 90; i++) {
    const y = 100 + hash(i * 1.7) * 108, hw = hwOut(y), u = Math.pow(hash(i * 2.3 + 1), 0.6), x = CX + (0.1 + 0.9 * u) * hw - hash(i) * 6;
    c.beginPath(); c.ellipse(x, y, 0.8 + hash(i + 4) * 2.2, 0.6 + hash(i + 6) * 1.2, hash(i), 0, TAU); c.fillStyle = rgba(hash(i + 2) > 0.5 ? VERD : VERD_HI, 0.1 + hash(i + 8) * 0.24); c.fill();
  }
  g = c.createLinearGradient(CX + 30, 0, CX + 70, 0); g.addColorStop(0, rgba(VERD, 0)); g.addColorStop(1, rgba(VERD_HI, 0.4));
  c.fillStyle = g; c.fillRect(CX + 30, RIM, 42, BOT - RIM);
  /* the foot: a waist, a flare, a moulding where it joins */
  c.beginPath(); c.ellipse(CX, BOT + 3, 14, 3, 0, 0, Math.PI); c.strokeStyle = 'rgba(20,12,4,.8)'; c.lineWidth = 1.6; c.stroke();
  c.beginPath(); c.ellipse(CX - 1, BOT + 2, 14, 3, 0, 0.4, 2.2); c.strokeStyle = rgba(BRONZE_HI, 0.7); c.lineWidth = 0.7; c.stroke();
  c.beginPath(); c.moveTo(CX - 4, BOT + 8); c.quadraticCurveTo(CX - 6, GY - 14, CX - 20, GY - 1); c.strokeStyle = 'rgba(255,236,190,.4)'; c.lineWidth = 2.2; c.stroke();
  c.restore();
  bodyPath(c); c.strokeStyle = 'rgb(10,8,5)'; c.lineWidth = 1.1; c.stroke();

  /* inside: the bare bronze of the far wall, dull and going green, shadowed under the rim */
  insidePath(c);
  g = c.createLinearGradient(cutX(130), 0, CX + 66, 0); g.addColorStop(0, 'rgb(20,18,13)'); g.addColorStop(0.55, 'rgb(62,50,30)'); g.addColorStop(1, 'rgb(128,98,52)');
  c.fillStyle = g; c.fill();
  c.save(); c.clip();
  g = c.createLinearGradient(0, RIM - 8, 0, FLOOR); g.addColorStop(0, 'rgba(0,0,0,.72)'); g.addColorStop(0.28, 'rgba(0,0,0,.14)'); g.addColorStop(0.7, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.5)');
  c.fillStyle = g; c.fillRect(40, RIM - 10, 160, 96);
  c.beginPath();
  for (let i = 0; i < 7; i++) { const y = 108 + i * 10, hw = hwOut(y) - WALL; c.moveTo(CX - hw, y); c.quadraticCurveTo(CX, y - 9 + i * 0.4, CX + hw, y); }
  c.strokeStyle = 'rgba(8,6,4,.34)'; c.lineWidth = 0.6; c.stroke();
  for (let i = 0; i < 40; i++) { c.beginPath(); c.ellipse(96 + hash(i * 1.9) * 92, 98 + hash(i * 2.7) * 74, 1 + hash(i + 3) * 2.4, 0.7 + hash(i + 5), hash(i), 0, TAU); c.fillStyle = rgba(VERD, 0.08 + hash(i + 7) * 0.14); c.fill(); }
  c.restore();
}

/** An upright handle with its three knobs. */
function handle(c: CanvasRenderingContext2D, x: number, y: number, k: number) {
  c.save(); c.translate(x, y); c.scale(k, k);
  c.beginPath(); c.arc(0, 0, 10, Math.PI * 0.98, TAU * 1.01); c.strokeStyle = 'rgb(10,8,5)'; c.lineWidth = 6.2; c.stroke();
  const g = c.createLinearGradient(-12, -10, 12, 2); g.addColorStop(0, 'rgb(240,202,126)'); g.addColorStop(0.5, 'rgb(170,120,52)'); g.addColorStop(1, 'rgb(70,60,34)');
  c.strokeStyle = g; c.lineWidth = 4.4; c.stroke();
  for (const a of [-2.25, -Math.PI / 2, -0.9]) {
    const kx = Math.cos(a) * 12.4, ky = Math.sin(a) * 12.4;
    c.beginPath(); c.arc(kx, ky, 2.6, 0, TAU); c.fillStyle = 'rgb(170,120,52)'; c.fill(); c.strokeStyle = 'rgb(10,8,5)'; c.lineWidth = 0.9; c.stroke();
    c.beginPath(); c.arc(kx - 0.8, ky - 0.8, 1, 0, TAU); c.fillStyle = 'rgba(255,236,190,.85)'; c.fill();
  }
  c.restore();
}

/** What lies over the contents: the cut metal, the rim, the near handle. */
function cauldronFront(c: CanvasRenderingContext2D) {
  c.lineJoin = 'round'; c.lineCap = 'round';
  /* the wall's thickness where it is cut: down the right, along the bottom, up the line of the cut */
  const section = () => {
    c.beginPath(); c.moveTo(CX + hwOut(RIM + 4), RIM + 4);
    for (let y = RIM + 4; y <= BOT; y += 2) c.lineTo(CX + hwOut(y), y);
    c.lineTo(cutX(BOT) - 1, BOT); c.lineTo(cutX(FLOOR) - 1, FLOOR);
    c.lineTo(CX + hwOut(FLOOR) - WALL, FLOOR);
    for (let y = FLOOR; y >= RIM + 4; y -= 2) c.lineTo(CX + hwOut(y) - WALL, y);
    c.closePath();
  };
  const sec = () => { const g = c.createLinearGradient(0, RIM, 0, BOT); g.addColorStop(0, 'rgb(246,214,146)'); g.addColorStop(1, 'rgb(170,122,56)'); return g; };
  section(); c.fillStyle = sec(); c.fill();
  c.save(); c.clip();
  c.beginPath(); for (let i = 0; i < 70; i++) { c.moveTo(90 + i * 2.6, RIM); c.lineTo(90 + i * 2.6 - 60, RIM + 104); }
  c.strokeStyle = 'rgba(60,36,10,.55)'; c.lineWidth = 0.5; c.stroke();
  c.restore();
  section(); c.strokeStyle = 'rgb(10,8,5)'; c.lineWidth = 0.8; c.stroke();
  c.beginPath();
  for (let y = CUT_TOP; y <= FLOOR; y += 2) { if (y === CUT_TOP) c.moveTo(cutX(y) + 1.1, y); else c.lineTo(cutX(y) + 1.1, y); }
  c.strokeStyle = 'rgb(10,8,5)'; c.lineWidth = 3.6; c.stroke();
  c.strokeStyle = sec(); c.lineWidth = 2.2; c.stroke();
  /* the rim: a thick lip all the way round the back, and round the front as far as the cut */
  const lip = (a0: number, a1: number, front: boolean) => {
    c.beginPath(); c.ellipse(CX, RIM + 1.6, RX, RY, 0, a0, a1); c.strokeStyle = 'rgb(10,8,5)'; c.lineWidth = 6.4; c.stroke();
    const g = c.createLinearGradient(CX - RX, 0, CX + RX, 0); g.addColorStop(0, 'rgb(120,82,34)'); g.addColorStop(0.25, 'rgb(250,216,146)'); g.addColorStop(0.5, 'rgb(190,140,64)'); g.addColorStop(0.85, 'rgb(84,60,28)'); g.addColorStop(1, 'rgb(84,128,106)');
    c.strokeStyle = g; c.lineWidth = 4.8; c.stroke();
    if (front) { c.beginPath(); c.ellipse(CX, RIM - 0.2, RX - 1, RY - 0.6, 0, a0 + 0.08, a1 - 0.3); c.strokeStyle = 'rgba(255,244,214,.75)'; c.lineWidth = 0.9; c.stroke(); }
  };
  lip(Math.PI, TAU, false); lip(AC, Math.PI, true);
  /* the lip's cut end */
  const ex = CX + RX * Math.cos(AC), ey = RIM + 1.6 + RY * Math.sin(AC);
  c.beginPath(); c.ellipse(ex + 0.6, ey, 1.6, 3.1, 0.5, 0, TAU); c.fillStyle = 'rgb(246,214,146)'; c.fill(); c.strokeStyle = 'rgb(10,8,5)'; c.lineWidth = 0.7; c.stroke();
  handle(c, CX - 52, RIM - 4.5, 1);
}

/* ------------------------------------------------------------------ */
/* the dung                                                            */
/* ------------------------------------------------------------------ */

function clods(c: CanvasRenderingContext2D, x0: number, x1: number, top: (x: number) => number, bottom: number, n: number, seed: number) {
  for (let i = 0; i < n; i++) {
    const x = lerp(x0, x1, hash(i * 1.37 + seed)), ty = top(x); if (ty >= bottom - 2) continue;
    const y = lerp(ty + 2, bottom, Math.pow(hash(i * 2.11 + seed), 0.8)), r = 1.3 + Math.pow(hash(i + seed), 2) * 5, lit = clamp01(1.1 - x / 190) * clamp01(1.2 - (y - ty) / 90);
    c.beginPath(); c.ellipse(x + r * 0.3, y + r * 0.3, r * 1.25, r * 0.85, 0, 0, TAU); c.fillStyle = 'rgba(8,6,3,.42)'; c.fill();
    c.beginPath(); c.ellipse(x, y, r * 1.2, r * 0.8, hash(i) - 0.5, 0, TAU); c.fillStyle = rgb(mix('40,29,13', '128,96,48', lit * (0.45 + 0.55 * hash(i + 5)))); c.fill();
    c.beginPath(); c.ellipse(x - r * 0.3, y - r * 0.25, r * 0.6, r * 0.3, hash(i) - 0.5, 0, TAU); c.fillStyle = rgba('214,176,104', 0.3 * lit); c.fill();
  }
  /* straw in it */
  c.beginPath();
  for (let i = 0; i < n * 0.5; i++) { const x = lerp(x0, x1, hash(i * 3.1 + seed)), ty = top(x); if (ty >= bottom - 3) continue; const y = lerp(ty + 1, bottom, hash(i * 1.7 + seed)), a = hash(i + seed) * 3; c.moveTo(x, y); c.lineTo(x + Math.cos(a) * 6, y - Math.abs(Math.sin(a)) * 3.4); }
  c.strokeStyle = rgba('226,196,126', 0.5); c.lineWidth = 0.7; c.stroke();
}
function heapShape(c: CanvasRenderingContext2D, top: (x: number) => number, x0: number, x1: number, bottom: number) {
  c.beginPath(); c.moveTo(x0, bottom);
  for (let x = x0; x <= x1; x += 4) c.lineTo(x, top(x));
  c.lineTo(x1, bottom); c.closePath();
  const g = c.createLinearGradient(x0, 0, x1, 0); g.addColorStop(0, 'rgb(112,84,42)'); g.addColorStop(0.4, rgb(DUNG)); g.addColorStop(1, 'rgb(22,17,10)');
  c.fillStyle = g; c.fill();
}
/* the heap behind and over the cauldron, and the bank in front of its foot */
const backTop = (k: number) => (x: number) => { const u = (x - CX) / 128; return GY - 4 - (160 * k) * Math.pow(Math.max(0, 1 - u * u), 0.7) * (0.95 + 0.1 * noise(x * 0.09 + 3)) - 3 * noise(x * 0.3); };
const frontTop = (k: number) => (x: number) => { const u = (x - CX) / 120; return H + 4 - k * (56 + 30 * u * u + 5 * noise(x * 0.12 + 7) + 2.5 * noise(x * 0.4)); };
/* the part that closes over the mouth: it lies on the rim */
function capPath(c: CanvasRenderingContext2D, k: number) {
  const top = backTop(1);
  c.beginPath(); c.moveTo(CX - RX - 9, RIM + 5);
  for (let x = CX - RX - 9; x <= CX + RX + 9; x += 4) c.lineTo(x, lerp(RIM, top(x) + 1, k) - 2 * noise(x * 0.3 + 2));
  c.lineTo(CX + RX + 9, RIM + 5);
  c.ellipse(CX, RIM + 3.5, RX + 4, RY + 2, 0, 0, Math.PI);
  c.closePath();
}

/* ------------------------------------------------------------------ */
/* the vipers                                                          */
/* ------------------------------------------------------------------ */

type Path = { x: number[]; y: number[]; cum: number[]; len: number };
/** Down from above the plate, in over the rim, and round into a coil on the bottom. */
function snakePath(x0: number, mx: number, cx: number, cy: number, rx: number, ry: number, turns: number, dir: number): Path {
  const x: number[] = [], y: number[] = [];
  const a0 = -Math.PI / 2 - dir * 0.5, sx = cx + rx * Math.cos(a0), sy = cy + ry * Math.sin(a0);
  for (let i = 0; i <= 40; i++) {
    const t = i / 40, u = 1 - t;
    /* a bezier from far above, through the mouth, to the start of the coil */
    x.push(u * u * u * x0 + 3 * u * u * t * (x0 + 26) + 3 * u * t * t * mx + t * t * t * sx);
    y.push(u * u * u * -230 + 3 * u * u * t * -40 + 3 * u * t * t * (RIM + 8) + t * t * t * sy);
  }
  const n = Math.ceil(turns * 36);
  for (let i = 1; i <= n; i++) { const t = i / n, a = a0 + dir * t * turns * TAU, k = 1 - 0.56 * t; x.push(cx + rx * k * Math.cos(a)); y.push(cy + ry * k * Math.sin(a) - 7 * t * t); }
  const cum = [0];
  for (let i = 1; i < x.length; i++) cum.push(cum[i - 1] + Math.hypot(x[i] - x[i - 1], y[i] - y[i - 1]));
  return { x, y, cum, len: cum[cum.length - 1] };
}
function along(p: Path, d: number): [number, number] {
  d = Math.max(0, Math.min(p.len, d));
  let lo = 0, hi = p.cum.length - 1;
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (p.cum[m] <= d) lo = m; else hi = m; }
  const sp = p.cum[hi] - p.cum[lo] || 1, t = (d - p.cum[lo]) / sp;
  return [lerp(p.x[lo], p.x[hi], t), lerp(p.y[lo], p.y[hi], t)];
}
const SNAKES = [
  { path: snakePath(152, 154, 145, 159, 29, 10, 1.42, 1), len: 132, r: 4.8, from: 0, to: 0.82, seed: 1 },
  { path: snakePath(140, 146, 150, 166.5, 8.5, 3.2, 1.9, -1), len: 40, r: 1.8, from: 0.18, to: 0.86, seed: 5 },
  { path: snakePath(170, 164, 162, 150, 8, 3.4, 1.9, 1), len: 38, r: 1.7, from: 0.3, to: 0.93, seed: 9 },
  { path: snakePath(150, 148, 138, 148, 8, 3.4, 1.9, -1), len: 38, r: 1.6, from: 0.42, to: 1, seed: 13 },
];

/* ------------------------------------------------------------------ */
/* the plate                                                           */
/* ------------------------------------------------------------------ */

const cv = document.getElementById('pot-art') as HTMLCanvasElement | null;
const ingr = document.getElementById('ingr'), daysEl = document.getElementById('days');
const used = (k: string) => !!ingr && !!ingr.querySelector('button[data-k="' + k + '"].used');
let vp = 0, bp = 0, dp = 0, dv = 0;

/** The small pot the blood comes in. */
function jug(c: CanvasRenderingContext2D, x: number, y: number, rot: number, s: number) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  c.lineJoin = 'round';
  c.beginPath(); c.moveTo(6, -13); c.bezierCurveTo(17, -15, 18, -1, 10, 2); c.strokeStyle = 'rgb(10,8,5)'; c.lineWidth = 4; c.stroke(); c.strokeStyle = rgb(mix(CLAY, '20,12,8', 0.3)); c.lineWidth = 2.4; c.stroke();
  c.beginPath(); c.moveTo(-5.5, -16.5); c.lineTo(5.5, -16); c.lineTo(4.4, -9); c.bezierCurveTo(14, -6, 14.5, 9, 7, 11.5); c.lineTo(-7, 11.5); c.bezierCurveTo(-14.5, 9, -14, -6, -4.4, -9); c.closePath();
  const g = c.createLinearGradient(-13, -6, 13, 8); g.addColorStop(0, rgb(mix(CLAY, '255,220,170', 0.45))); g.addColorStop(0.4, rgb(CLAY)); g.addColorStop(1, rgb(mix(CLAY, '14,10,8', 0.72)));
  c.fillStyle = g; c.fill(); c.strokeStyle = 'rgb(10,8,5)'; c.lineWidth = 0.9; c.stroke();
  c.beginPath(); c.ellipse(0, -16.3, 5.5, 1.5, 0.04, 0, TAU); c.fillStyle = 'rgb(40,10,24)'; c.fill(); c.stroke();
  c.beginPath(); c.moveTo(-10.5, 1); c.quadraticCurveTo(0, 4, 10.5, 1); c.moveTo(-9, 5); c.quadraticCurveTo(0, 8, 9, 5); c.strokeStyle = 'rgba(40,16,10,.6)'; c.lineWidth = 0.8; c.stroke();
  c.beginPath(); c.ellipse(-6.4, -1, 1.7, 5, 0.3, 0, TAU); c.fillStyle = 'rgba(255,236,206,.4)'; c.fill();
  c.restore();
}

function paint(c: CanvasRenderingContext2D, f: Frame) {
  const k = f.w / W, key = f.w + 'x' + f.h, t = f.t;
  c.save(); c.scale(k, k);
  c.lineJoin = 'round'; c.lineCap = 'round';
  const hasV = used('viper'), hasB = used('blood'), hasD = used('dung');
  const dn = parseInt(((daysEl && daysEl.textContent) || '').replace(/\D+/g, ''), 10), day = isFinite(dn) ? Math.max(0, Math.min(7, dn)) : 0;
  vp = toward(vp, hasV ? 1 : 0, f.dt, 0.5); bp = toward(bp, hasB ? 1 : 0, f.dt, 0.4); dp = toward(dp, hasD ? 1 : 0, f.dt, 0.62); dv = toward(dv, day, f.dt, 2.8);
  const done = smooth(seg(dv, 5.2, 7)), working = dv > 0.05 && dv < 6.95 ? 1 : dv >= 6.95 ? 0.3 : 0;
  let g: CanvasGradient;

  cache(c, 'pot-back', key, [0, 0, W, H], backdrop);
  arrows(c, f.par * 5, done);

  /* the heap behind */
  const kb = smooth(seg(dp, 0, 0.7)), kc = smooth(seg(dp, 0.45, 1)), kf = smooth(seg(dp, 0.15, 0.85));
  if (kb > 0.01) {
    const paintBack = (c2: CanvasRenderingContext2D, kk: number) => { const top = backTop(kk); heapShape(c2, top, 0, W, GY + 6); c2.save(); c2.clip(); clods(c2, 0, W, top, GY + 6, 110, 3); c2.restore(); };
    if (kb >= 1) cache(c, 'pot-heap-back', key, [0, 0, W, H], (c2) => paintBack(c2, 1)); else paintBack(c, kb);
  }
  /* the cauldron's shadow on the ground */
  c.beginPath(); c.ellipse(CX + 26, GY + 4, 62, 8.5, 0, 0, TAU); c.fillStyle = 'rgba(0,0,0,.55)'; c.fill();
  c.beginPath(); c.ellipse(CX + 4, GY + 2.5, 38, 5, 0, 0, TAU); c.fillStyle = 'rgba(0,0,0,.5)'; c.fill();

  cache(c, 'pot-body', key, [0, 0, W, H], cauldron);

  /* ---- what is in it ---- */
  const ba = smooth(seg(bp, 0.2, 0.8)), yL = lerp(FLOOR, LEVEL, ba);
  const serum = 0.42 * smooth(seg(dv, 1.4, 6.6)), ySer = yL + (FLOOR - yL) * serum;
  const serumCol = mix(mix('214,207,148', VERD_HI, smooth(seg(dv, 3.6, 6.2))), VERD, 0.5 * done);
  const bloodCol = mix(mix(TYR, TYR_MID, 0.25), '34,12,20', 0.75 * smooth(seg(dv, 0.5, 7)));
  c.save(); insidePath(c); c.clip();
  /* the vipers: alive until the blood is over them, and gone to juice by the end */
  const snakeA = 1 - 0.86 * smooth(seg(dv, 1, 6.4)), alive = 1 - ba;
  if (vp > 0.001) {
    SNAKES.forEach((s, si) => {
      const u = smooth(seg(vp, s.from, s.to)), n = si ? 14 : 30, headAt = lerp(s.len * 0.1, s.path.len, u), xs: number[] = [], ys: number[] = [];
      for (let i = 0; i < n; i++) {
        const d = headAt - s.len * (1 - i / (n - 1)), q = along(s.path, d), w = alive * (u >= 1 ? 1 : 0.4) * Math.sin(t * 2.1 + i * 0.7 + s.seed) * s.r * 0.22 * (i / n);
        xs.push(q[0] + w); ys.push(q[1] + w * 0.4 + (d < 0 ? d : 0));
      }
      c.restore();
      /* over the rim they are outside the pot; once in, they lie behind the cut */
      c.save(); c.beginPath(); c.rect(0, -40, W, RIM + 40 + 2); insidePathAdd(c); c.clip();
      serpent(c, xs, ys, { r: s.r, px: 1 / k, a: snakeA, tail: true, detail: si ? 0.5 : 1, seed: s.seed, flick: alive * (0.5 + 0.5 * Math.sin(t * 3 + si * 2)) * (reduce ? 0.8 : 1) });
      c.restore(); c.save(); insidePath(c); c.clip();
    });
  }
  if (ba > 0.001) {
    /* the blood, and on it the watery part */
    c.fillStyle = rgba(bloodCol, 0.9); c.fillRect(60, ySer, 140, FLOOR - ySer + 2);
    g = c.createLinearGradient(cutX(150), 0, CX + 60, 0); g.addColorStop(0, 'rgba(0,0,0,.3)'); g.addColorStop(0.6, 'rgba(0,0,0,0)'); g.addColorStop(1, rgba(TYR_HI, 0.2));
    c.fillStyle = g; c.fillRect(60, ySer, 140, FLOOR - ySer + 2);
    if (serum > 0.005) {
      g = c.createLinearGradient(0, yL, 0, ySer + 3); g.addColorStop(0, rgba(serumCol, 0.9)); g.addColorStop(0.8, rgba(mix(serumCol, bloodCol, 0.35), 0.86)); g.addColorStop(1, rgba(bloodCol, 0));
      c.fillStyle = g; c.fillRect(60, yL, 140, ySer - yL + 3);
      /* where the two meet, the blood still drags up into it */
      c.beginPath(); c.moveTo(60, ySer + 2);
      for (let x = 60; x <= 200; x += 5) c.lineTo(x, ySer - 1.6 * noise(x * 0.15 + (reduce ? 0 : t * 0.5)) - (1 - done) * 2.4 * Math.max(0, noise(x * 0.07 + 9) - 0.5));
      c.lineTo(200, ySer + 2); c.closePath(); c.fillStyle = rgba(bloodCol, 0.85); c.fill();
      if (done > 0.01) { c.globalCompositeOperation = 'lighter'; halo(c, 150, (yL + ySer) / 2, 44, VERD_HI, 0.3 * done); c.globalCompositeOperation = 'source-over'; }
    }
    /* it works: bubbles climb through the mass */
    if (working > 0) {
      for (let i = 0; i < 16; i++) {
        const u = (hash(i * 2.3 + 1) + t * (0.22 + 0.2 * hash(i + 3))) % 1, y = lerp(FLOOR - 3, yL + 1.5, u), x0 = cutX(y) + 5, x1 = CX + hwOut(y) - WALL - 4;
        const x = lerp(x0, x1, hash(i * 1.7)) + Math.sin(t * 3 + i) * 1.2, r = 0.9 + hash(i + 5) * 1.9, a = working * Math.sin(Math.PI * Math.min(1, u * 1.1));
        c.beginPath(); c.arc(x, y, rpos(r), 0, TAU); c.fillStyle = rgba(y < ySer ? mix(serumCol, BONE, 0.3) : TYR_MID, 0.22 * a); c.fill();
        c.strokeStyle = rgba(BONE, 0.7 * a); c.lineWidth = 0.6; c.stroke();
        c.beginPath(); c.arc(x - r * 0.35, y - r * 0.35, rpos(r * 0.28), 0, TAU); c.fillStyle = rgba('255,255,255', 0.8 * a); c.fill();
      }
    }
    /* the surface, seen a little from above: it heaves while it works */
    const rxs = hwOut(yL) - WALL - 0.5, top = serum > 0.02 ? serumCol : mix(TYR_MID, TYR_HI, 0.35);
    c.beginPath();
    for (let i = 0; i <= 48; i++) { const a = (i / 48) * TAU, hv = working * (0.8 * Math.sin(a * 5 + t * 2.6) + 0.5 * Math.sin(a * 9 - t * 3.7)); const px = CX + Math.cos(a) * rxs, py = yL + Math.sin(a) * (rxs * 0.13) + hv * 0.5; if (i) c.lineTo(px, py); else c.moveTo(px, py); }
    c.closePath(); c.fillStyle = rgb(mix(top, '255,255,255', 0.12)); c.fill(); c.strokeStyle = rgba(mix(top, '8,6,4', 0.6), 0.9); c.lineWidth = 0.7; c.stroke();
    c.beginPath(); c.ellipse(CX + 32, yL - 1.2, rxs * 0.3, rxs * 0.035, 0, 0, TAU); c.fillStyle = rgba('255,250,230', 0.3); c.fill();
    /* froth where the bubbles break */
    if (working > 0 || done > 0) {
      for (let i = 0; i < 12; i++) {
        const a = hash(i * 3.7) * TAU, rr = Math.sqrt(hash(i * 1.9 + 2)), x = CX + 30 + Math.cos(a) * rxs * 0.44 * rr, y = yL + Math.sin(a) * rxs * 0.1 * rr;
        const pulse = reduce ? 0.8 : 0.5 + 0.5 * Math.sin(t * (1.6 + hash(i) * 2) + i * 2.1), r = (0.9 + hash(i + 4) * 1.5) * (0.5 + 0.5 * pulse);
        c.beginPath(); c.arc(x, y, rpos(r), Math.PI, TAU); c.closePath(); c.fillStyle = rgba(mix(top, BONE, 0.55), 0.8 * Math.max(working, 0.4 * done)); c.fill();
        c.strokeStyle = rgba('8,6,4', 0.5); c.lineWidth = 0.4; c.stroke();
      }
    }
  }
  c.restore();

  /* the blood coming in: a stream from the small pot's lip, over the far rim, down to the surface */
  const pour = seg(bp, 0.14, 0.8), jx = lerp(214, 196, smooth(seg(bp, 0, 0.14))), jy = lerp(-24, 58, smooth(seg(bp, 0, 0.14))), tilt = -1.25 * smooth(seg(bp, 0.04, 0.18)) * (1 - smooth(seg(bp, 0.78, 0.88)));
  const lipX = jx + (Math.cos(tilt) * -5 - Math.sin(tilt) * -16.5) * 1.15, lipY = jy + (Math.sin(tilt) * -5 + Math.cos(tilt) * -16.5) * 1.15;
  if (bp > 0.14 && bp < 0.86) {
    const ix = 150, iy = yL, head = clamp01(pour / 0.16), tail = clamp01((pour - 0.86) / 0.14), thin = 1 - 0.5 * tail;
    const pt = (v: number): [number, number] => { const u2 = 1 - v, mx = (lipX + ix) / 2 - 6; return [u2 * u2 * lipX + 2 * u2 * v * mx + v * v * ix, u2 * u2 * lipY + 2 * u2 * v * (lipY + 2) + v * v * iy]; };
    c.save(); c.beginPath(); c.rect(0, -40, W, RIM + 42); insidePathAdd(c); c.clip();
    const trace = (dx: number) => { c.beginPath(); for (let i = 0; i <= 20; i++) { const v = lerp(tail, head, i / 20), q = pt(v), wob = Math.sin(v * 9 - t * 14) * 0.5 * v; if (i) c.lineTo(q[0] + dx + wob, q[1]); else c.moveTo(q[0] + dx + wob, q[1]); } };
    trace(0); c.strokeStyle = 'rgb(40,8,26)'; c.lineWidth = 4.6 * thin; c.stroke();
    trace(0); c.strokeStyle = rgb(mix(TYR, TYR_MID, 0.6)); c.lineWidth = 3.2 * thin; c.stroke();
    trace(-0.8); c.strokeStyle = rgba(TYR_HI, 0.9); c.lineWidth = 0.9 * thin; c.stroke();
    if (head >= 1 && tail < 0.9) {
      /* the splash where it lands */
      for (let i = 0; i < 7; i++) { const u = (t * 2.4 + i / 7) % 1, a = -Math.PI / 2 + (i - 3) * 0.36; c.beginPath(); c.arc(ix + Math.cos(a) * u * 12, iy + Math.sin(a) * u * 11 + u * u * 9, rpos(1.2 * (1 - u) + 0.3), 0, TAU); c.fillStyle = rgb(mix(TYR_MID, TYR_HI, 0.4)); c.fill(); }
      for (let i = 0; i < 2; i++) { const u = (t * 1.5 + i * 0.5) % 1; c.beginPath(); c.ellipse(ix, iy, 3 + u * 16, 0.6 + u * 2.2, 0, 0, TAU); c.strokeStyle = rgba(TYR_HI, 0.7 * (1 - u)); c.lineWidth = 0.7; c.stroke(); }
    }
    c.restore();
  }

  cache(c, 'pot-front', key, [0, 0, W, H], cauldronFront);
  /* the finished poison lights the metal round it */
  if (done > 0.01 && ba > 0) { c.globalCompositeOperation = 'lighter'; halo(c, 150, yL + 6, 60, VERD, 0.16 * done * (reduce ? 1 : 0.85 + 0.15 * Math.sin(t * 1.3))); c.globalCompositeOperation = 'source-over'; }

  /* the heap closes over the mouth, and banks up in front of the foot */
  if (kc > 0.01) {
    const paintCap = (c2: CanvasRenderingContext2D, kk: number) => {
      capPath(c2, kk);
      const g2 = c2.createLinearGradient(40, 0, 200, 0); g2.addColorStop(0, 'rgb(124,94,48)'); g2.addColorStop(0.45, rgb(DUNG)); g2.addColorStop(1, 'rgb(24,18,10)');
      c2.fillStyle = g2; c2.fill();
      c2.save(); c2.clip();
      const top = backTop(1);
      clods(c2, CX - RX - 9, CX + RX + 9, (x) => lerp(RIM, top(x) + 1, kk), RIM + 16, 44, 21);
      const g3 = c2.createLinearGradient(0, RIM - 6, 0, RIM + 14); g3.addColorStop(0, 'rgba(0,0,0,0)'); g3.addColorStop(1, 'rgba(0,0,0,.5)'); c2.fillStyle = g3; c2.fillRect(40, RIM - 6, 160, 22);
      c2.restore();
      /* only its lower edge is drawn: above, it is one heap with what stands behind */
      c2.beginPath(); c2.ellipse(CX, RIM + 3.5, RX + 4, RY + 2, 0, 0, Math.PI); c2.strokeStyle = 'rgba(10,8,5,.85)'; c2.lineWidth = 1; c2.stroke();
    };
    if (kc >= 1) cache(c, 'pot-heap-cap', key, [0, 0, W, H], (c2) => paintCap(c2, 1)); else paintCap(c, kc);
  }
  if (kf > 0.01) {
    const paintFront = (c2: CanvasRenderingContext2D, kk: number) => { const top = frontTop(kk); c2.save(); c2.beginPath(); c2.rect(0, 0, W, H); c2.clip(); heapShape(c2, top, 0, W, H + 2); c2.clip(); clods(c2, 0, W, top, H + 2, 80, 41); c2.beginPath(); for (let x = 0; x <= W; x += 4) { if (x) c2.lineTo(x, top(x)); else c2.moveTo(x, top(x)); } c2.strokeStyle = 'rgba(226,190,116,.35)'; c2.lineWidth = 0.9; c2.stroke(); c2.restore(); };
    if (kf >= 1) cache(c, 'pot-heap-front', key, [0, 0, W, H], (c2) => paintFront(c2, 1)); else paintFront(c, kf);
  }

  /* the small pot: in the hand while it pours, then set down empty at the front */
  if (bp > 0.001) {
    const rest = smooth(seg(bp, 0.84, 1));
    if (rest > 0) { c.beginPath(); c.ellipse(lerp(jx, 216, rest) + 8, 249, 17, 3.2, 0, 0, TAU); c.fillStyle = rgba('0,0,0', 0.5 * rest); c.fill(); }
    jug(c, lerp(jx, 213, rest), lerp(jy, 236, rest), lerp(tilt, 0.12, rest), 1.15);
    if (rest >= 1) { c.beginPath(); c.moveTo(208.6, 216.6); c.quadraticCurveTo(207.4, 221, 208.4, 225); c.strokeStyle = rgb(mix(TYR, TYR_MID, 0.5)); c.lineWidth = 1.3; c.stroke(); }
  }

  /* a little steam off the heap, greener as the thing finishes */
  const steam = kc * (0.45 + 0.55 * smooth(seg(dv, 0, 5)));
  if (steam > 0.01) {
    const col = mix(BONE, VERD_HI, 0.7 * done);
    for (let i = 0; i < 4; i++) {
      const x0 = 96 + i * 16, sw = reduce ? 0 : t * 0.7 + i * 1.7;
      c.beginPath(); c.moveTo(x0, 60);
      c.bezierCurveTo(x0 - 9 + Math.sin(sw) * 4, 42, x0 + 10 + Math.sin(sw + 1) * 5, 30, x0 + 2 + Math.sin(sw + 2) * 5, 8 - i * 2);
      c.strokeStyle = rgba(col, 0.2 * steam); c.lineWidth = 3.4; c.stroke();
      c.strokeStyle = rgba(col, 0.42 * steam); c.lineWidth = 1.1; c.stroke();
    }
    for (let i = 0; i < 8; i++) {
      const u = (hash(i * 2.3) + t * 0.08 * (0.6 + hash(i))) % 1;
      halo(c, 120 + (hash(i * 1.3) - 0.5) * 70 + Math.sin(t * 0.6 + i) * 5 * u + 8 * u, 66 - u * 62, 6 + u * 13, col, 0.16 * steam * Math.sin(Math.PI * u));
    }
  }
  g = c.createRadialGradient(120, 130, 110, 120, 130, 220); g.addColorStop(0, 'rgba(11,12,10,0)'); g.addColorStop(1, 'rgba(11,12,10,.8)');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.restore();
}
/** insidePath without beginPath, to add it to a clip that already holds the air above the rim. */
function insidePathAdd(c: CanvasRenderingContext2D) {
  c.moveTo(CX - RXI, RIM);
  c.ellipse(CX, RIM, RXI, RYI, 0, Math.PI, TAU);
  for (let y = RIM; y <= FLOOR; y += 2) c.lineTo(CX + hwOut(y) - WALL, y);
  c.lineTo(CX + hwOut(FLOOR) - WALL, FLOOR); c.lineTo(cutX(FLOOR), FLOOR);
  for (let y = FLOOR; y >= CUT_TOP; y -= 2) c.lineTo(cutX(y), y);
  c.ellipse(CX, RIM, RX, RY, 0, AC, Math.PI);
  c.closePath();
}

if (cv && ingr) live(cv, paint);

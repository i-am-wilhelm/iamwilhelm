/**
 * True Amazons, step IV: the small plate beside the Odyssey line.
 *
 * ἰοὺς χρίεσθαι χαλκήρεας: to smear his bronze-shod arrows. A bronze dish
 * of the salve stands on a board, lit warm from the upper left, with more
 * arrows lying behind it. While neither word is open the arrow stands
 * steeping, its head in the dish and its shaft on the rim, and the plate is
 * dimmed. When ἰούς or χρίεσθαι is opened a hand takes it, as one holds a
 * pen, and draws the three-bladed point through the salve again and again:
 * down into it, across (the salve takes a furrow with a raised lip, and
 * closes slowly behind), up out of it trailing a thread, and back. ἰούς
 * puts the light on the bronze; χρίεσθαι puts it on the salve.
 *
 * Everything that moves with the arrow is drawn in the arrow's own frame:
 * x runs up the shaft from the tip, y across it, the upper side negative.
 * Under reduced motion the hand is simply there, mid-stroke.
 * Drawn in units of 210 x 140.
 */
import { TAU, clamp01, halo, hash, lerp, reduce, rpos, seg, smooth } from '../kit';
import { BONE, BRONZE, BRONZE_HI, TYR, TYR_HI, VERD, VERD_HI, ease, live, mix, rgba, type Frame } from './paint';

const W = 210, H = 140;
const rgb = (t: string) => 'rgb(' + t + ')';
const EDGE = '12,9,6', SKIN = '204,172,128', SKIN_HI = '244,228,196', SKIN_LO = '104,60,38';
const DISH = { x: 70, y: 100, rx: 50, ry: 14 }, SALVE_Y = 104;
const REST = { x: 49, y: 104.5, a: -0.118 }, S0 = { x: 44, y: 105.5 }, S1 = { x: 86, y: 102.5 }, GRIP = -0.576;

/* ------------------------------------------------------------------ */
/* the hand                                                            */
/* ------------------------------------------------------------------ */

/** A finger, or any limb: a spine with a width at each joint, rounded, lit from the upper side. */
function limb(c: CanvasRenderingContext2D, joints: number[], widths: number[], o: { glow?: number; nail?: boolean; cap?: boolean } = {}) {
  const m = joints.length / 2, xs: number[] = [], ys: number[] = [], ws: number[] = [];
  /* a smooth curve through the joints */
  for (let i = 0; i < m - 1; i++) {
    const p0 = Math.max(0, i - 1), p3 = Math.min(m - 1, i + 2);
    for (let j = 0; j < 6; j++) {
      const t = j / 6, t2 = t * t, t3 = t2 * t;
      const cr = (a: number, b: number, d: number, e: number) => 0.5 * (2 * b + (-a + d) * t + (2 * a - 5 * b + 4 * d - e) * t2 + (-a + 3 * b - 3 * d + e) * t3);
      xs.push(cr(joints[p0 * 2], joints[i * 2], joints[i * 2 + 2], joints[p3 * 2])); ys.push(cr(joints[p0 * 2 + 1], joints[i * 2 + 1], joints[i * 2 + 3], joints[p3 * 2 + 1]));
      ws.push(lerp(widths[i], widths[i + 1], t) / 2);
    }
  }
  xs.push(joints[m * 2 - 2]); ys.push(joints[m * 2 - 1]); ws.push(widths[m - 1] / 2);
  const n = xs.length, nx: number[] = [], ny: number[] = [];
  for (let i = 0; i < n; i++) { const a = Math.max(0, i - 1), b = Math.min(n - 1, i + 1), dx = xs[b] - xs[a], dy = ys[b] - ys[a], l = Math.hypot(dx, dy) || 1; nx.push(-dy / l); ny.push(dx / l); }
  const shape = (close = true) => {
    c.beginPath();
    for (let i = 0; i < n; i++) { const x = xs[i] + nx[i] * ws[i], y = ys[i] + ny[i] * ws[i]; if (i) c.lineTo(x, y); else c.moveTo(x, y); }
    if (o.cap !== false) { const ang = Math.atan2(ys[n - 1] - ys[n - 2], xs[n - 1] - xs[n - 2]); c.arc(xs[n - 1], ys[n - 1], ws[n - 1], ang + Math.PI / 2, ang - Math.PI / 2, true); }
    for (let i = n - 1; i >= 0; i--) c.lineTo(xs[i] - nx[i] * ws[i], ys[i] - ny[i] * ws[i]);
    if (close) c.closePath();
  };
  const rail = (k: number, i0 = 0, i1 = n - 1) => { c.beginPath(); for (let i = i0; i <= i1; i++) { const x = xs[i] + nx[i] * ws[i] * k, y = ys[i] + ny[i] * ws[i] * k; if (i > i0) c.lineTo(x, y); else c.moveTo(x, y); } };
  /* which side of the spine is the upper one in the arrow's frame */
  const up = ny[Math.floor(n / 2)] < 0 ? 1 : -1, wm = ws[Math.floor(n / 2)];
  shape(); c.fillStyle = rgb(SKIN); c.fill();
  c.save(); c.clip();
  rail(-0.8 * up); c.strokeStyle = rgba(SKIN_LO, 0.8); c.lineWidth = wm * 0.8; c.stroke();
  rail(-0.42 * up); c.strokeStyle = rgba(mix(SKIN, SKIN_LO, 0.6), 0.6); c.lineWidth = wm * 0.6; c.stroke();
  rail(-0.1 * up); c.strokeStyle = rgba(mix(SKIN, SKIN_LO, 0.25), 0.5); c.lineWidth = wm * 0.5; c.stroke();
  rail(0.3 * up); c.strokeStyle = rgba(mix(SKIN, SKIN_HI, 0.5), 0.7); c.lineWidth = wm * 0.6; c.stroke();
  rail(0.58 * up); c.strokeStyle = rgba(SKIN_HI, 0.9); c.lineWidth = wm * 0.4; c.stroke();
  if (o.glow) { rail(-0.9 * up); c.strokeStyle = rgba(VERD_HI, 0.6 * o.glow); c.lineWidth = wm * 0.5; c.stroke(); }
  /* the creases at the joints */
  c.beginPath();
  for (let j = 1; j < m - 1; j++) { const i = j * 6; c.moveTo(xs[i] + nx[i] * ws[i] * up, ys[i] + ny[i] * ws[i] * up); c.lineTo(xs[i] + nx[i] * ws[i] * 0.35 * up + (xs[i + 1] - xs[i]) * 0.5, ys[i] + ny[i] * ws[i] * 0.35 * up + (ys[i + 1] - ys[i]) * 0.5); }
  c.strokeStyle = rgba(SKIN_LO, 0.6); c.lineWidth = 0.6; c.stroke();
  if (o.nail) {
    const i = n - 3, ang = Math.atan2(ys[n - 1] - ys[i], xs[n - 1] - xs[i]);
    c.save(); c.translate(xs[n - 2] + nx[n - 2] * ws[n - 2] * 0.5 * up, ys[n - 2] + ny[n - 2] * ws[n - 2] * 0.5 * up); c.rotate(ang);
    c.beginPath(); c.ellipse(0, 0, ws[n - 1] * 0.95, ws[n - 1] * 0.5, 0, 0, TAU); c.fillStyle = rgba('250,238,214', 0.9); c.fill(); c.strokeStyle = rgba(SKIN_LO, 0.8); c.lineWidth = 0.5; c.stroke();
    c.restore();
  }
  c.restore();
  /* the outline is left open where the limb joins the hand */
  shape(false); c.strokeStyle = rgb(EDGE); c.lineWidth = 1.1; c.stroke();
}

/** The parts of the hand that lie behind the shaft. */
function handBack(c: CanvasRenderingContext2D, glow: number) {
  /* forearm and wrist, going off to the lower right */
  limb(c, [100, 18, 124, 58, 150, 112], [25, 27, 31], { cap: false, glow: glow * 0.4 });
  /* the back of the hand */
  c.beginPath(); c.moveTo(82, -15); c.bezierCurveTo(94, -19, 108, -10, 114, 4); c.bezierCurveTo(120, 18, 120, 32, 112, 40); c.bezierCurveTo(102, 42, 90, 34, 86, 22); c.bezierCurveTo(80, 10, 76, -6, 82, -15); c.closePath();
  const g = c.createLinearGradient(84, -14, 108, 40); g.addColorStop(0, rgb(SKIN_HI)); g.addColorStop(0.35, rgb(SKIN)); g.addColorStop(1, rgb(SKIN_LO));
  c.fillStyle = g; c.fill(); c.strokeStyle = rgb(EDGE); c.lineWidth = 1.1; c.stroke();
  /* the knuckles, and the cords running back from them */
  c.beginPath(); c.moveTo(90, -9); c.quadraticCurveTo(100, -4, 108, 8); c.moveTo(92, 2); c.quadraticCurveTo(101, 6, 108, 18); c.moveTo(95, 13); c.quadraticCurveTo(102, 17, 107, 27);
  c.strokeStyle = rgba(SKIN_LO, 0.5); c.lineWidth = 0.8; c.stroke();
  /* the two last fingers, curled under */
  limb(c, [96, 30, 82, 35, 73, 31, 77, 25], [8.5, 7.6, 6.8, 6.2], { glow });
  limb(c, [90, 23, 73, 27.5, 63, 23, 68, 17.5], [9, 8.2, 7.2, 6.6], { glow });
  /* the middle finger under the shaft, the forefinger over it */
  limb(c, [84, 15.5, 61, 15.5, 46, 10.5, 38.5, 5], [9.4, 8.8, 7.6, 6.6], { glow });
  limb(c, [87, -10, 66, -13.5, 50, -9, 40, -3.6], [10, 9, 7.8, 6.8], { nail: true });
}
/** The thumb and its ball, in front of the shaft. */
function handFront(c: CanvasRenderingContext2D, glow: number) {
  c.beginPath(); c.ellipse(94, 13, 14, 9.5, 0.5, 0, TAU);
  const g = c.createLinearGradient(84, 4, 102, 24); g.addColorStop(0, rgb(SKIN_HI)); g.addColorStop(0.5, rgb(SKIN)); g.addColorStop(1, rgb(SKIN_LO));
  c.fillStyle = g; c.fill();
  c.beginPath(); c.ellipse(94, 13, 14, 9.5, 0.5, 0.3, 2.6); c.strokeStyle = rgba(EDGE, 0.75); c.lineWidth = 0.9; c.stroke();
  limb(c, [90, 11, 70, 9.5, 55, 5.6, 43.5, 1.4], [12.5, 11, 9.2, 7.6], { nail: true, glow: glow * 0.7 });
}

/* ------------------------------------------------------------------ */
/* the arrow                                                           */
/* ------------------------------------------------------------------ */

/** A shaft with its three-bladed bronze point, in the arrow's frame: tip at 0, shaft toward +x. `coat` is how far up the point the salve clings. */
function arrow(c: CanvasRenderingContext2D, len: number, coat: number, lit: number, dim = 0) {
  /* shaft: wood, bound with sinew behind the socket, painted with the viper's zigzag further up */
  let g = c.createLinearGradient(0, -1.9, 0, 1.9); g.addColorStop(0, rgb(mix('214,170,104', EDGE, dim))); g.addColorStop(0.5, rgb(mix('132,96,50', EDGE, dim))); g.addColorStop(1, rgb(mix('52,34,16', EDGE, dim)));
  c.fillStyle = rgb(EDGE); c.fillRect(26, -2.5, len - 26, 5);
  c.fillStyle = g; c.fillRect(26, -1.8, len - 26, 3.6);
  c.beginPath(); for (let x = 29; x < 36.5; x += 1.7) { c.moveTo(x, -1.9); c.lineTo(x + 0.7, 1.9); }
  c.strokeStyle = rgba(mix(BONE, EDGE, dim), 0.85); c.lineWidth = 0.9; c.stroke();
  c.beginPath(); for (let i = 0; i < 12; i++) { const x = 104 + i * 2.6, y = i % 2 ? -1.5 : 1.5; if (i) c.lineTo(x, y); else c.moveTo(x, y); }
  c.strokeStyle = rgb(mix(TYR_HI, EDGE, dim)); c.lineWidth = 0.9; c.stroke();
  c.fillStyle = rgb(mix(VERD, EDGE, dim)); c.fillRect(100, -1.8, 1.6, 3.6); c.fillRect(135, -1.8, 1.6, 3.6);
  /* the point: the socket, and two of the three blades showing, the third edge on as the rib between them */
  const blade = (s: number) => { c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(6, s * 2, 13, s * 5.8, 20.5, s * 7.2); c.lineTo(17, s * 2.4); c.lineTo(28, s * 2.4); c.lineTo(28, 0); c.closePath(); };
  blade(1); g = c.createLinearGradient(0, 0, 0, 7); g.addColorStop(0, rgb(mix('150,104,44', EDGE, dim))); g.addColorStop(1, rgb(mix('70,46,18', EDGE, dim))); c.fillStyle = g; c.fill(); c.strokeStyle = rgb(EDGE); c.lineWidth = 0.9; c.stroke();
  blade(-1); g = c.createLinearGradient(0, -7, 0, 0); g.addColorStop(0, rgb(mix('255,232,170', EDGE, dim))); g.addColorStop(1, rgb(mix(BRONZE, EDGE, dim))); c.fillStyle = g; c.fill(); c.stroke();
  c.beginPath(); c.moveTo(0.5, 0); c.lineTo(28, 0); c.strokeStyle = rgb(mix('255,244,214', EDGE, dim)); c.lineWidth = 1; c.stroke();
  c.beginPath(); c.moveTo(1, 1); c.lineTo(28, 1); c.strokeStyle = rgba(EDGE, 0.6); c.lineWidth = 0.6; c.stroke();
  /* the salve on it: it clings thickest at the tip and hangs from the lower blade */
  if (coat > 0.5) {
    c.beginPath(); c.moveTo(-0.8, 0); c.bezierCurveTo(coat * 0.3, -coat * 0.36, coat * 0.7, -coat * 0.42, coat, -coat * 0.2);
    c.quadraticCurveTo(coat * 0.86, 0.6, coat * 1.06, coat * 0.3); c.bezierCurveTo(coat * 0.8, coat * 0.62, coat * 0.3, coat * 0.5, -0.8, 0); c.closePath();
    g = c.createLinearGradient(0, -coat * 0.4, 0, coat * 0.5); g.addColorStop(0, rgb(mix('150,226,196', EDGE, dim))); g.addColorStop(0.45, rgb(mix('48,128,104', EDGE, dim))); g.addColorStop(1, rgb(mix('18,52,46', EDGE, dim)));
    c.fillStyle = g; c.fill(); c.strokeStyle = rgb(EDGE); c.lineWidth = 0.7; c.stroke();
    c.beginPath(); c.moveTo(coat * 0.22, -coat * 0.2); c.quadraticCurveTo(coat * 0.5, -coat * 0.3, coat * 0.78, -coat * 0.22); c.strokeStyle = rgba('236,255,246', 0.8); c.lineWidth = 0.8; c.stroke();
  }
  if (lit > 0.01) { c.globalCompositeOperation = 'lighter'; halo(c, 15, -3, 18, BRONZE_HI, 0.5 * lit); c.beginPath(); c.moveTo(16.5, -10.5); c.lineTo(16.5, 1); c.moveTo(11, -4.8); c.lineTo(22, -4.8); c.strokeStyle = rgba('255,244,214', 0.9 * lit); c.lineWidth = 0.7; c.stroke(); c.globalCompositeOperation = 'source-over'; }
}

/* ------------------------------------------------------------------ */
/* the plate                                                           */
/* ------------------------------------------------------------------ */

const cv = document.getElementById('salve-art') as HTMLCanvasElement | null;
const inter = document.getElementById('inter');
let act = 0, ph = 0, was = false, bronze = 0, salveLit = 0;

function paint(c: CanvasRenderingContext2D, f: Frame) {
  const k = f.w / W;
  c.save(); c.scale(k, k);
  c.lineJoin = 'round'; c.lineCap = 'round';
  const hot = inter ? inter.querySelector<HTMLElement>('.w.hot.on') : null, on = !!hot, isArrow = on && (hot!.dataset.g || '').indexOf('ἰούς') === 0;
  act = ease(act, on ? 1 : 0, f.dt, 3.2); bronze = ease(bronze, on && isArrow ? 1 : 0, f.dt, 4); salveLit = ease(salveLit, on && !isArrow ? 1 : 0, f.dt, 4);
  if (on && !was) ph = 0;
  was = on;
  if (reduce) ph = 0.42; else if (on) ph = (ph + f.dt / 4.6) % 1;
  let g: CanvasGradient;

  /* a board in a dark room, the light on the left */
  g = c.createLinearGradient(0, 0, 0, 76); g.addColorStop(0, 'rgb(11,12,10)'); g.addColorStop(1, 'rgb(27,27,19)'); c.fillStyle = g; c.fillRect(0, 0, W, 76);
  halo(c, 6, 14, 150, BRONZE, 0.2);
  g = c.createLinearGradient(0, 72, 0, H); g.addColorStop(0, 'rgb(44,34,20)'); g.addColorStop(0.25, 'rgb(74,54,30)'); g.addColorStop(1, 'rgb(30,23,14)'); c.fillStyle = g; c.fillRect(0, 74, W, H - 74);
  g = c.createLinearGradient(0, 0, W, 0); g.addColorStop(0, rgba(BRONZE_HI, 0.18)); g.addColorStop(0.5, rgba(BRONZE_HI, 0)); g.addColorStop(1, 'rgba(4,10,9,.5)'); c.fillStyle = g; c.fillRect(0, 74, W, H - 74);
  c.beginPath(); for (let i = 0; i < 5; i++) { const y = 80 + i * i * 3.2 + i * 4; c.moveTo(0, y); c.lineTo(W, y - 1 + (i % 2) * 2); }
  c.strokeStyle = 'rgba(10,8,5,.4)'; c.lineWidth = 0.7; c.stroke();
  for (let i = 0; i < 46; i++) { const v = hash(i * 1.7), y = 78 + v * 60; c.fillStyle = hash(i + 3) > 0.5 ? 'rgba(10,8,5,.3)' : rgba(BRONZE_HI, 0.1); c.fillRect(hash(i * 2.9) * W, y, 5 + v * 16, 0.5); }
  g = c.createLinearGradient(0, 70, 0, 80); g.addColorStop(0, 'rgba(11,12,10,0)'); g.addColorStop(0.5, 'rgba(8,8,6,.85)'); g.addColorStop(1, 'rgba(11,12,10,0)'); c.fillStyle = g; c.fillRect(0, 70, W, 10);

  /* more arrows at the back, waiting their turn */
  ([[18, 86, -0.05], [30, 81, 0.02], [12, 79, -0.12]] as [number, number, number][]).forEach(([x, y, a], i) => {
    c.save(); c.translate(x + f.par * 3, y); c.rotate(a); c.scale(0.62, 0.62);
    c.beginPath(); c.ellipse(70, 5, 80, 2, 0, 0, TAU); c.fillStyle = 'rgba(0,0,0,.4)'; c.fill();
    arrow(c, 330, 0, 0, 0.42 + i * 0.08);
    c.restore();
  });

  /* the dish: its shadow, its body, its rim, the far wall inside */
  c.beginPath(); c.ellipse(DISH.x + 20, 123, 56, 6.5, 0, 0, TAU); c.fillStyle = 'rgba(0,0,0,.55)'; c.fill();
  c.beginPath(); c.moveTo(DISH.x - DISH.rx, DISH.y); c.bezierCurveTo(DISH.x - 46, 114, DISH.x - 30, 121, DISH.x - 19, 121.5); c.lineTo(DISH.x - 21, 124.5);
  c.ellipse(DISH.x, 124.5, 21, 2.6, 0, Math.PI, 0, true);
  c.lineTo(DISH.x + 19, 121.5); c.bezierCurveTo(DISH.x + 30, 121, DISH.x + 46, 114, DISH.x + DISH.rx, DISH.y);
  c.ellipse(DISH.x, DISH.y, DISH.rx, DISH.ry, 0, 0, Math.PI); c.closePath();
  g = c.createLinearGradient(DISH.x - 50, 0, DISH.x + 50, 0); g.addColorStop(0, 'rgb(84,54,20)'); g.addColorStop(0.24, 'rgb(240,200,122)'); g.addColorStop(0.44, 'rgb(176,126,54)'); g.addColorStop(0.8, 'rgb(64,44,20)'); g.addColorStop(1, 'rgb(58,100,84)');
  c.fillStyle = g; c.fill();
  c.save(); c.clip();
  g = c.createLinearGradient(0, 106, 0, 126); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.6)'); c.fillStyle = g; c.fillRect(20, 106, 120, 22);
  c.beginPath(); for (let i = 0; i < 3; i++) { const y = 112 + i * 3.6; c.moveTo(DISH.x - 44 + i * 9, y); c.quadraticCurveTo(DISH.x, y + 5 - i, DISH.x + 44 - i * 9, y); }
  c.strokeStyle = 'rgba(40,24,8,.3)'; c.lineWidth = 0.6; c.stroke();
  c.save(); c.translate(DISH.x - 26, 114); c.scale(2.2, 1); c.globalCompositeOperation = 'lighter'; halo(c, 0, 0, 7, '255,240,204', 0.55); c.restore();
  c.restore();
  c.strokeStyle = rgb(EDGE); c.lineWidth = 1; c.stroke();
  c.beginPath(); c.ellipse(DISH.x, DISH.y, DISH.rx - 2.6, DISH.ry - 1.8, 0, 0, TAU);
  g = c.createLinearGradient(DISH.x - 48, 0, DISH.x + 48, 0); g.addColorStop(0, 'rgb(20,17,11)'); g.addColorStop(0.6, 'rgb(64,50,28)'); g.addColorStop(1, 'rgb(130,98,50)'); c.fillStyle = g; c.fill();

  /* the salve: thick, green as the finished poison, with the blood still in it */
  const sx = DISH.x, srx = DISH.rx - 5.4, sry = DISH.ry - 3.6;
  c.save(); c.beginPath(); c.ellipse(sx, SALVE_Y, srx, sry, 0, 0, TAU);
  g = c.createRadialGradient(sx - 20, SALVE_Y - 4, 2, sx, SALVE_Y, srx); g.addColorStop(0, 'rgb(104,190,160)'); g.addColorStop(0.45, 'rgb(46,120,98)'); g.addColorStop(1, 'rgb(16,50,44)');
  c.fillStyle = g; c.fill(); c.clip();
  c.beginPath();
  for (let i = 0; i < 4; i++) { const r0 = 0.3 + i * 0.18; c.ellipse(sx + 4 - i * 2, SALVE_Y + 0.6, srx * r0, sry * r0, 0, 0.6 + i, 0.6 + i + 3.6); }
  c.strokeStyle = rgba(TYR, 0.5); c.lineWidth = 1.2; c.stroke();
  c.beginPath(); c.ellipse(sx - 6, SALVE_Y - 2.4, srx * 0.74, sry * 0.5, 0, Math.PI * 1.08, Math.PI * 1.6); c.strokeStyle = rgba('226,255,244', 0.55); c.lineWidth = 1.4; c.stroke();
  g = c.createLinearGradient(0, SALVE_Y - sry, 0, SALVE_Y - sry + 6); g.addColorStop(0, 'rgba(0,0,0,.6)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(sx - srx, SALVE_Y - sry, srx * 2, 6);
  if (salveLit > 0.01) { c.globalCompositeOperation = 'lighter'; halo(c, sx, SALVE_Y, srx, VERD_HI, 0.3 * salveLit); c.globalCompositeOperation = 'source-over'; }

  /* where the arrow is in its stroke */
  const drag = smooth(seg(ph, 0.12, 0.62)), lift = ph < 0.12 ? 1 - smooth(ph / 0.12) : ph < 0.62 ? 0 : ph < 0.8 ? smooth((ph - 0.62) / 0.18) : 1, back = smooth(seg(ph, 0.8, 1));
  const sxp = lerp(lerp(S0.x, S1.x, drag), S0.x, back) + (ph >= 0.62 && ph < 0.8 ? 2 * lift : ph >= 0.8 ? 2 * (1 - back) : 0);
  const syp = lerp(lerp(S0.y, S1.y, drag), S0.y, back) - 15 * lift - 5 * Math.sin(Math.PI * back);
  const ang = lerp(REST.a, GRIP + 0.07 * Math.sin(ph * TAU), act), tx = lerp(REST.x, sxp, act), ty = lerp(REST.y, syp, act);
  const under = clamp01(1 - lift * 3) * act;
  /* the furrow it has ploughed: a dark groove, the lip it raises lit, closing again after the stroke */
  const fa = act * (ph < 0.12 ? 0 : ph < 0.7 ? 1 : 1 - smooth(seg(ph, 0.7, 0.98)));
  if (fa > 0.01 && drag > 0.02) {
    const fx = lerp(S0.x, S1.x, drag), fy = lerp(S0.y, S1.y, drag);
    const groove = (dy: number, x0 = S0.x) => { c.beginPath(); c.moveTo(x0, S0.y + dy + 0.6); c.quadraticCurveTo((S0.x + fx) / 2, (S0.y + fy) / 2 + dy + 1.6, fx, fy + dy); };
    groove(-1.5); c.strokeStyle = rgba('170,236,210', 0.85 * fa); c.lineWidth = 0.9; c.stroke();
    groove(0); c.strokeStyle = rgba('5,22,20', 0.95 * fa); c.lineWidth = 2.3; c.stroke();
    groove(1.5); c.strokeStyle = rgba('96,176,150', 0.7 * fa); c.lineWidth = 0.7; c.stroke();
    /* the wave it pushes before it */
    if (under > 0.2 && drag < 0.98) { c.beginPath(); c.ellipse(fx + 5, fy, 5, 2.6, 0, -1.5, 1.5); c.strokeStyle = rgba('200,246,228', 0.8 * under); c.lineWidth = 1.2; c.stroke(); }
    if (salveLit > 0.01) { c.globalCompositeOperation = 'lighter'; groove(-1.5); c.strokeStyle = rgba(VERD_HI, 0.4 * salveLit * fa); c.lineWidth = 1.4; c.stroke(); c.globalCompositeOperation = 'source-over'; }
  }
  c.restore();
  /* the near rim, a thick lip, over the salve's edge */
  const lip = (a0: number, a1: number) => {
    c.beginPath(); c.ellipse(DISH.x, DISH.y, DISH.rx - 1.2, DISH.ry - 0.8, 0, a0, a1); c.strokeStyle = rgb(EDGE); c.lineWidth = 4.2; c.stroke();
    const lg = c.createLinearGradient(DISH.x - 50, 0, DISH.x + 50, 0); lg.addColorStop(0, 'rgb(120,82,34)'); lg.addColorStop(0.25, 'rgb(252,220,150)'); lg.addColorStop(0.5, 'rgb(190,140,64)'); lg.addColorStop(0.85, 'rgb(84,60,28)'); lg.addColorStop(1, 'rgb(84,128,106)');
    c.strokeStyle = lg; c.lineWidth = 2.8; c.stroke();
  };
  lip(0, TAU);
  c.beginPath(); c.ellipse(DISH.x, DISH.y - 0.6, DISH.rx - 1.8, DISH.ry - 1.2, 0, Math.PI * 0.62, Math.PI * 0.95); c.strokeStyle = 'rgba(255,244,214,.8)'; c.lineWidth = 0.8; c.stroke();

  /* the arrow, and the hand that draws it */
  const ha = smooth(seg(act, 0.2, 1));
  /* its shadow on the board and the salve */
  c.save(); c.translate(tx + 9, ty + 7 + 10 * lift * act); c.rotate(ang * 0.5); c.beginPath(); c.ellipse(70, 0, 76, 2.4, 0, 0, TAU); c.fillStyle = 'rgba(0,0,0,.34)'; c.fill();
  if (ha > 0.01) { c.beginPath(); c.ellipse(84, 16, 30, 9, 0.5, 0, TAU); c.fillStyle = rgba('0,0,0', 0.34 * ha); c.fill(); }
  c.restore();
  c.save(); c.translate(tx, ty); c.rotate(ang);
  const slide = (1 - ha) * 46;
  if (ha > 0.01) { c.save(); c.globalAlpha = ha; c.translate(slide, slide * 0.4); handBack(c, 0.4 + 0.6 * salveLit); c.restore(); }
  arrow(c, 190, 9, bronze);
  if (ha > 0.01) { c.save(); c.globalAlpha = ha; c.translate(slide, slide * 0.4); handFront(c, 0.4 + 0.6 * salveLit); c.restore(); }
  c.restore();
  /* the salve closes round the point while it is under */
  const dip = Math.max(under, 1 - act);
  if (dip > 0.02) {
    c.beginPath(); c.ellipse(tx + 3, ty + 0.8, 8.5, 3, -0.08, 0, TAU); c.fillStyle = rgba('40,112,92', dip); c.fill();
    c.beginPath(); c.ellipse(tx + 3, ty + 0.8, 8.5, 3, -0.08, Math.PI * 0.9, Math.PI * 1.9); c.strokeStyle = rgba('190,244,224', 0.85 * dip); c.lineWidth = 1; c.stroke();
    c.beginPath(); c.ellipse(tx + 3, ty + 1.2, 8.5, 3, -0.08, 0.1, Math.PI * 0.8); c.strokeStyle = rgba('6,26,24', 0.8 * dip); c.lineWidth = 0.9; c.stroke();
  }
  /* lifted out, it trails a thread that thins and lets go a drop */
  if (act > 0.5 && ph >= 0.62 && ph < 0.9) {
    const v = seg(ph, 0.62, 0.8), hold = v < 0.72;
    if (hold) { c.beginPath(); c.moveTo(tx + 0.4, ty + 0.6); c.quadraticCurveTo(tx - 1, (ty + S1.y) / 2, S1.x + 0.5, S1.y); c.strokeStyle = 'rgb(46,128,104)'; c.lineWidth = Math.max(0.5, 2.4 * (1 - v * 1.25)); c.stroke(); c.strokeStyle = rgba('200,246,228', 0.7); c.lineWidth = 0.4; c.stroke(); }
    else { const u = seg(ph, 0.75, 0.9), dy = lerp(ty + 3, S1.y, u * u); if (u < 1) { c.beginPath(); c.ellipse(tx, dy, 1.2, 1.7, 0, 0, TAU); c.fillStyle = 'rgb(70,160,132)'; c.fill(); c.strokeStyle = rgb(EDGE); c.lineWidth = 0.4; c.stroke(); } c.beginPath(); c.ellipse(S1.x, S1.y, rpos(2 + u * 7), rpos(0.6 + u * 2), 0, 0, TAU); c.strokeStyle = rgba('200,246,228', 0.7 * (1 - u)); c.lineWidth = 0.7; c.stroke(); }
  }

  /* at rest the plate stands back */
  c.fillStyle = rgba('11,12,10', 0.3 * (1 - act)); c.fillRect(0, 0, W, H);
  g = c.createRadialGradient(100, 80, 70, 100, 80, 160); g.addColorStop(0, 'rgba(11,12,10,0)'); g.addColorStop(1, 'rgba(11,12,10,.8)');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.restore();

}

const plate = cv && inter ? live(cv, paint) : null;
/* a word opened by the pointer alone raises no event the still picture hears: watch the words themselves */
if (plate && inter && reduce) new MutationObserver(() => plate.redraw()).observe(inter, { subtree: true, attributes: true, attributeFilter: ['class'] });


/**
 * True Amazons, the depth pass: the ground behind the whole page.
 *
 * One fixed canvas (#motes) under everything. It carries
 *
 *   the motes      at three depths: far ones small and sharp, near ones
 *                  large and out of focus. They drift up slowly and slide
 *                  against the scroll, the near ones fastest. Their colour
 *                  turns with the page, bronze at the top to verdigris at
 *                  the foot, the way the pinned arrowhead oxidises.
 *   the bumpers    each makes its move here as well as in its plate:
 *                  "mounds" raises a line of kurgans along the foot of the
 *                  screen; "venom" turns the ground and a share of the
 *                  motes from arrow-bronze to venom-purple; "hearth" lets
 *                  embers rise among the motes; "gorgon" puts the lights
 *                  out and brings the Gorgon's head up out of the dark,
 *                  eyes first, then the face, then the serpents; "violet"
 *                  stains the motes for the hair of step VIII; "choice"
 *                  turns ground and motes to verdigris for the last step.
 *
 * Under reduced motion nothing drifts: the canvas is painted whole and
 * again on scroll, resize or a bumper's report.
 */
import { TAU, clamp01, guardLoop, halo, hash, reduce, seg, smooth } from '../kit';
import { BRONZE, BRONZE_HI, BRONZE_LO, TYR, TYR_HI, TYR_MID, VERD, VERD_HI, VERD_LO, bump, mix, move, onBump, rgba } from './paint';
import { gorgonClocks, gorgonHead, tickSnakes } from './gorgon';

const cv = document.querySelector<HTMLCanvasElement>('#motes');
const c = cv?.getContext('2d') ?? null;

type Mote = { x: number; y: number; z: 0 | 1 | 2; r: number; v: number; ph: number; k: number; k2: number };

if (cv && c) {
  let w = 0, h = 0, dpr = 1;
  const motes: Mote[] = [];
  const seed = () => {
    motes.length = 0;
    const n = w < 520 ? 54 : 96;
    for (let i = 0; i < n; i++) {
      const q = hash(i * 1.7 + 3), z: 0 | 1 | 2 = q < 0.5 ? 0 : q < 0.86 ? 1 : 2;
      motes.push({
        x: hash(i * 3.1 + 1), y: hash(i * 5.3 + 2), z,
        r: z === 0 ? 0.5 + hash(i * 7.1) * 0.7 : z === 1 ? 1 + hash(i * 7.1) * 1.1 : 5 + hash(i * 7.1) * (w < 520 ? 5 : 9),
        v: (z === 0 ? 5 : z === 1 ? 10 : 18) * (0.6 + hash(i * 9.7) * 0.8),
        ph: hash(i * 11.3) * TAU, k: hash(i * 13.9), k2: hash(i * 17.3),
      });
    }
  };
  const fit = () => {
    dpr = Math.min(1.5, window.devicePixelRatio || 1);
    w = window.innerWidth; h = window.innerHeight;
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    seed();
  };
  const clocks = gorgonClocks();
  const wrap = (v: number, m: number) => ((v % m) + m) % m;

  const loop = guardLoop((t, dt) => {
    if (!w || !h) return;
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    c.clearRect(0, 0, w, h);
    const sy = window.scrollY || 0, doc = Math.max(1, document.documentElement.scrollHeight - h), turn = clamp01(sy / doc);
    const mounds = move('mounds'), venom = move('venom'), hearth = move('hearth'), violet = move('violet'), choice = move('choice');
    const gp = bump.gorgon ?? 0, rise = smooth(seg(gp, 0.04, 0.3)), gone = 1 - smooth(seg(gp, 0.9, 1)), dark = rise * gone;

    /* the ground: a wash along the foot of the screen, arrow-bronze, then venom, then verdigris */
    const groundRgb = mix(mix(BRONZE_LO, TYR, venom), VERD_LO, choice);
    const gg = c.createLinearGradient(0, h * 0.5, 0, h);
    gg.addColorStop(0, rgba(groundRgb, 0)); gg.addColorStop(1, rgba(groundRgb, 0.2 + 0.1 * venom * (1 - choice)));
    c.fillStyle = gg; c.fillRect(0, h * 0.5, w, h * 0.5);
    halo(c, w * 0.1, h * 1.02, Math.max(w, h) * 0.5, mix(mix(BRONZE, TYR_MID, venom), VERD, choice), 0.1);

    /* "mounds": a line of kurgans along the foot of the screen, there for step III and gone by the venom */
    const ma = mounds * (1 - venom);
    if (ma > 0.01) {
      const base = h + 2, lift = (1 - mounds) * 40;
      for (let i = 0; i < 9; i++) {
        const cx = (hash(i * 4.1 + 9) * 1.2 - 0.1) * w - (sy * 0.02) % 40, mw = (0.08 + hash(i * 6.7) * 0.1) * Math.max(w, 700), mh = mw * (0.2 + hash(i * 2.9) * 0.12);
        c.beginPath(); c.moveTo(cx - mw, base + lift); c.bezierCurveTo(cx - mw * 0.5, base + lift, cx - mw * 0.4, base - mh + lift, cx, base - mh + lift); c.bezierCurveTo(cx + mw * 0.4, base - mh + lift, cx + mw * 0.5, base + lift, cx + mw, base + lift); c.closePath();
        c.fillStyle = rgba(mix('16,18,13', BRONZE_LO, 0.25 + 0.2 * hash(i)), ma * 0.9); c.fill();
        c.strokeStyle = rgba(BRONZE, ma * 0.3); c.lineWidth = 1; c.stroke();
      }
    }

    /* the motes */
    const ember = hearth * (1 - smooth(seg(gp, 0.02, 0.3)));
    const stain = violet * (1 - choice), bane = venom * (1 - choice);
    const quiet = 1 - 0.75 * dark;
    for (const m of motes) {
      const par = m.z === 0 ? 0.04 : m.z === 1 ? 0.12 : 0.3;
      const isEmber = m.k2 > 0.72 && ember > 0.02;
      const x = wrap(m.x * w + Math.sin(m.ph + t * 0.35) * (6 + m.z * 8), w + 40) - 20;
      const y = wrap(m.y * h - sy * par - t * m.v * (isEmber ? 2.4 : 1), h + 60) - 30;
      /* bronze to verdigris down the page; a share to venom after IV, to the hair's violet at VIII, all green at IX */
      let rgb = m.k < 0.12 + 0.72 * turn ? VERD : BRONZE;
      if (m.k2 < 0.42 * bane) rgb = TYR_MID;
      if (m.k2 < 0.6 * stain) rgb = TYR_HI;
      if (choice > 0 && m.k2 < choice) rgb = m.k < 0.5 ? VERD_HI : VERD;
      if (isEmber) rgb = mix(rgb, '244,150,60', ember);
      const a = (m.z === 0 ? 0.3 : m.z === 1 ? 0.3 : 0.075) * quiet * (isEmber ? 1 + ember : 1);
      if (m.z === 2) {
        /* near: out of focus, a soft disc with a brighter rim */
        const gr = c.createRadialGradient(x, y, 0, x, y, m.r);
        gr.addColorStop(0, rgba(rgb, a * 0.7)); gr.addColorStop(0.78, rgba(rgb, a)); gr.addColorStop(1, rgba(rgb, 0));
        c.fillStyle = gr; c.beginPath(); c.arc(x, y, m.r, 0, TAU); c.fill();
      } else {
        c.beginPath(); c.arc(x, y, m.r, 0, TAU); c.fillStyle = rgba(m.z === 1 && rgb === BRONZE ? BRONZE_HI : rgb, a); c.fill();
      }
    }

    /* "gorgon": the lights go down and the head comes up out of the dark, eyes first */
    if (dark > 0.004) {
      c.fillStyle = rgba('4,5,4', 0.62 * dark); c.fillRect(0, 0, w, h);
      const S = Math.min(w * 0.36, h * 0.25), cx = w / 2, cy = h * 0.44 + (1 - smooth(seg(gp, 0.04, 0.84))) * h * 0.06;
      if (!reduce) tickSnakes(clocks, dt, 1);
      halo(c, cx - 1.6 * S, cy, 2.2 * S, TYR, 0.22 * dark * seg(gp, 0.3, 0.7)); halo(c, cx + 1.6 * S, cy, 2.2 * S, VERD, 0.18 * dark * seg(gp, 0.3, 0.7));
      gorgonHead(c, cx, cy, S, {
        eyes: gone * smooth(seg(gp, 0.05, 0.3)), face: gone * smooth(seg(gp, 0.26, 0.62)), hair: gone * smooth(seg(gp, 0.44, 0.84)),
        lightL: 1, lightR: 1, clocks, stone: 0, px: 1 / S,
      });
    }
  });

  fit();
  addEventListener('resize', () => { fit(); loop.once(); });
  if (reduce) {
    let raf = 0;
    const now = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; loop.once(); }); };
    addEventListener('scroll', now, { passive: true });
    onBump(now);
    loop.once();
  } else {
    loop.start();
    document.addEventListener('visibilitychange', () => { if (document.hidden) loop.stop(); else loop.start(); });
  }
}

export {};

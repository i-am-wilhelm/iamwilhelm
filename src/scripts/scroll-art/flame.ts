/**
 * Scroll art: a flame. A tongue that leans and flickers, a brighter core,
 * a wick, and a halo. One routine for the hearths, lamps and torches of the
 * first eight scrollies; each page hands it its own colours.
 */
import { TAU, clamp01, halo, line, noise, rpos, stroke } from './kit';

export type FlameOpts = {
  /** Outer tongue, core and wick as "r,g,b". */
  rgb?: string; core?: string; wick?: string;
  /** Strength 0..1, and how far the flame has been drawn in, 0..1. */
  a?: number; p?: number;
  /** A number that makes this flame flicker differently from its neighbours. */
  seed?: number;
  /** Halo radius as a multiple of the height; 0 for none. */
  halo?: number;
  /** Extra height 0..1 from outside, such as a heartbeat. */
  pulse?: number;
  /** Lean, in radians, from wind or movement. */
  lean?: number;
  /** Line weight. */
  w?: number;
};

/** A flame standing on (x, y), its tip `h` above. `t` is seconds; pass 0 for a still. */
export function flame(c: CanvasRenderingContext2D, x: number, y: number, h: number, t: number, o: FlameOpts = {}) {
  const a = clamp01(o.a ?? 1), p = clamp01(o.p ?? 1);
  h = rpos(h);
  if (a <= 0.003 || p <= 0 || h <= 0) return;
  const rgb = o.rgb ?? '255,176,84', core = o.core ?? '255,236,190', wick = o.wick ?? '70,50,36';
  const s = o.seed ?? 0;
  /* two slow wobbles and a fast shiver, so it never repeats on the beat */
  const sway = (noise(t * 1.7 + s * 9.1) - 0.5) * 0.5 + (noise(t * 5.3 + s * 3.7) - 0.5) * 0.18 + (o.lean ?? 0);
  const tall = h * (0.9 + 0.14 * noise(t * 3.1 + s * 5.3) + 0.2 * (o.pulse ?? 0));
  const wide = h * 0.3 * (0.94 + 0.1 * noise(t * 2.3 + s * 1.9));
  const tipX = x + Math.sin(sway) * tall * 0.34, tipY = y - tall;

  if ((o.halo ?? 2.4) > 0) halo(c, x, y - tall * 0.45, tall * (o.halo ?? 2.4), rgb, 0.16 * a * p);

  /* the wick */
  const wk = line().M(x, y + h * 0.1).Q(x + h * 0.02, y - h * 0.02, x + Math.sin(sway) * h * 0.04, y - h * 0.12);
  stroke(c, wk, p, { rgb: wick, w: (o.w ?? 1.2) * 1.3, a: a * 0.9, glow: 0 });

  /* the tongue: belly low, drawn up one side to the tip and down the other */
  const belly = y - tall * 0.22;
  const tongue = line()
    .M(x, y)
    .C(x - wide * 1.25, y - tall * 0.02, x - wide * 1.05, belly - tall * 0.3, tipX, tipY)
    .C(x + wide * 0.95, belly - tall * 0.26, x + wide * 1.3, y - tall * 0.04, x, y);
  c.beginPath();
  for (let i = 0; i < tongue.x.length; i++) { if (i) c.lineTo(tongue.x[i], tongue.y[i]); else c.moveTo(tongue.x[i], tongue.y[i]); }
  const g = c.createLinearGradient(x, y, tipX, tipY);
  g.addColorStop(0, 'rgba(' + core + ',' + (0.34 * a * p).toFixed(3) + ')');
  g.addColorStop(0.55, 'rgba(' + rgb + ',' + (0.2 * a * p).toFixed(3) + ')');
  g.addColorStop(1, 'rgba(' + rgb + ',0)');
  c.fillStyle = g; c.fill();
  stroke(c, tongue, p, { rgb, w: o.w ?? 1.2, a, glow: 1.2 });

  /* the core: a smaller tongue inside, steadier */
  const ch = tall * 0.52, cw = wide * 0.46;
  const cx = x + Math.sin(sway) * ch * 0.2;
  const inner = line()
    .M(x, y - h * 0.04)
    .C(x - cw * 1.2, y - ch * 0.1, x - cw, y - ch * 0.55, cx, y - ch)
    .C(x + cw, y - ch * 0.5, x + cw * 1.25, y - ch * 0.12, x, y - h * 0.04);
  stroke(c, inner, p, { rgb: core, w: (o.w ?? 1.2) * 0.85, a: a * 0.9, glow: 0.8 });
}

/** A low bed of embers under a fire: a few breathing points. */
export function embers(c: CanvasRenderingContext2D, x: number, y: number, w: number, t: number, o: { rgb?: string; a?: number; n?: number; seed?: number } = {}) {
  const n = o.n ?? 7, a = clamp01(o.a ?? 1), rgb = o.rgb ?? '255,120,60';
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / n - 0.5;
    const px = x + u * w + (noise(i * 3.3 + (o.seed ?? 0)) - 0.5) * w * 0.08;
    const py = y + (noise(i * 7.7 + (o.seed ?? 0)) - 0.5) * w * 0.06;
    const b = 0.45 + 0.55 * noise(t * 0.9 + i * 2.1 + (o.seed ?? 0));
    halo(c, px, py, w * 0.09, rgb, 0.3 * a * b);
    c.beginPath(); c.arc(px, py, rpos(w * 0.012 + 0.6), 0, TAU);
    c.fillStyle = 'rgba(' + rgb + ',' + (0.8 * a * b).toFixed(3) + ')'; c.fill();
  }
}

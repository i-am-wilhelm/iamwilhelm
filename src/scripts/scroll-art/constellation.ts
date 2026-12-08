/**
 * Scroll art: constellations from real star positions.
 *
 * Each star is [right ascension in hours, declination in degrees, visual
 * magnitude], J2000, to the nearest arcminute or so. A figure is fitted into
 * the box it is given with east to the left, as the sky is seen from the
 * ground, and its lines are drawn in one after another.
 */
import { TAU, clamp01, hash, line, rpos, seg, spark, stroke } from './kit';

type Star = [number, number, number];
type Figure = { stars: Star[]; lines: [number, number][] };

export const SKY: Record<string, Figure> = {
  /* the Ram: Mesarthim, Sheratan, Hamal, 41 Arietis */
  aries: {
    stars: [[1.892, 19.29, 3.9], [1.911, 20.81, 2.6], [2.12, 23.46, 2.0], [2.833, 27.26, 3.6]],
    lines: [[0, 1], [1, 2], [2, 3]],
  },
  /* the Twins: Castor and his line down to Tejat and Propus, Pollux and his down to Alhena */
  gemini: {
    stars: [
      [7.577, 31.89, 1.6], [7.755, 28.03, 1.15], /* 0 Castor, 1 Pollux */
      [7.186, 30.25, 4.4], [6.732, 25.13, 3.0], [6.383, 22.51, 2.9], [6.248, 22.51, 3.3], /* 2 tau, 3 Mebsuta, 4 Tejat, 5 Propus */
      [7.599, 26.9, 4.1], [7.335, 21.98, 3.5], [7.068, 20.57, 3.8], [6.629, 16.4, 1.9], /* 6 upsilon, 7 Wasat, 8 Mekbuda, 9 Alhena */
    ],
    lines: [[0, 1], [0, 2], [2, 3], [3, 4], [4, 5], [1, 6], [6, 7], [7, 8], [8, 9]],
  },
  /* the Fishes: the northern fish, the two cords knotted at Alrescha, the Circlet */
  pisces: {
    stars: [
      [1.195, 30.09, 4.5], [1.325, 27.26, 4.7], [1.229, 24.58, 4.7], /* 0 tau, 1 upsilon, 2 phi */
      [1.525, 15.35, 3.6], [1.757, 9.16, 4.3], [2.034, 2.76, 3.8], /* 3 eta, 4 omicron, 5 alpha (Alrescha) */
      [1.69, 5.49, 4.4], [1.503, 6.14, 4.8], [1.049, 7.89, 4.3], [0.811, 7.59, 4.4], /* 6 nu, 7 mu, 8 epsilon, 9 delta */
      [-0.012, 6.86, 4.0], [-0.335, 5.63, 4.1], [-0.533, 6.38, 4.3], [-0.713, 3.28, 3.7], [-0.552, 1.26, 4.9], [-0.3, 1.78, 4.5], /* 10 omega, 11 iota, 12 theta, 13 gamma, 14 kappa, 15 lambda */
    ],
    lines: [[0, 1], [1, 2], [2, 0], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [9, 10], [10, 11], [11, 12], [12, 13], [13, 14], [14, 15], [15, 11]],
  },
  /* the Maiden: Zavijava, Zaniah, Porrima, Auva, Vindemiatrix, theta, Spica, Heze, tau, 109, Syrma, mu */
  virgo: {
    stars: [
      [11.845, 1.76, 3.6], [12.332, -0.67, 3.9], [12.695, -1.45, 2.7], [12.927, 3.4, 3.4], [13.036, 10.96, 2.8],
      [13.165, -5.54, 4.4], [13.42, -11.16, 1.0], [13.578, -0.6, 3.4], [14.027, 1.54, 4.3], [14.77, 1.89, 3.7],
      [14.267, -6.0, 4.1], [14.718, -5.66, 3.9],
    ],
    lines: [[0, 1], [1, 2], [2, 3], [3, 4], [2, 5], [5, 6], [3, 7], [7, 8], [8, 9], [7, 10], [10, 11]],
  },
  /* the Sea-Goat: Algedi, Dabih, psi, omega, zeta, epsilon, Deneb Algedi, Nashira, iota, theta */
  capricornus: {
    stars: [
      [20.301, -12.54, 3.6], [20.35, -14.78, 3.1], [20.768, -25.27, 4.1], [20.864, -26.92, 4.1], [21.444, -22.41, 3.7],
      [21.618, -19.47, 4.5], [21.784, -16.13, 2.9], [21.668, -16.66, 3.7], [21.371, -16.83, 4.3], [21.099, -17.23, 4.1],
    ],
    lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [9, 1]],
  },
  /* the Water-Bearer: Albali, Sadalsuud, Sadalmelik, then the Water Jar (Sadachbia, zeta, eta, pi), Ancha, iota, and the stream: lambda, Skat, phi, psi, 98, 88 */
  aquarius: {
    stars: [
      [20.795, -9.5, 3.8], [21.526, -5.57, 2.9], [22.096, -0.32, 2.9], [22.361, -1.39, 3.8], [22.481, -0.02, 3.7],
      [22.589, -0.12, 4.0], [22.421, 1.38, 4.7], [22.281, -7.78, 4.2], [22.107, -13.87, 4.3], [22.877, -7.58, 3.7],
      [22.911, -15.82, 3.3], [23.239, -6.05, 4.2], [23.265, -9.09, 4.2], [23.383, -20.1, 4.0], [23.157, -21.17, 3.7],
    ],
    lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [4, 6], [2, 7], [7, 8], [5, 9], [9, 10], [9, 11], [11, 12], [12, 13], [13, 14]],
  },
};
/** Arcturus, for a page that only needs the one star. */
export const ARCTURUS: Star = [14.261, 19.18, -0.05];

export type SkyOpts = { rgb?: string; a?: number; t?: number; w?: number; lines?: number; flip?: boolean };

/**
 * Draw a figure fitted inside the box (x, y, w, h). `p` runs 0..1: the stars
 * come out first, brightest first, then the lines join them in order.
 */
export function constellation(c: CanvasRenderingContext2D, name: keyof typeof SKY | string, x: number, y: number, w: number, h: number, p: number, o: SkyOpts = {}) {
  const fig = SKY[name];
  if (!fig || p <= 0 || w <= 0 || h <= 0) return [] as [number, number][];
  const rgb = o.rgb ?? '233,227,212', a = clamp01(o.a ?? 1), t = o.t ?? 0;
  /* a flat projection about the figure's own middle: fine at this size of sky */
  let dec0 = 0;
  for (const s of fig.stars) dec0 += s[1];
  dec0 /= fig.stars.length;
  const k = Math.cos((dec0 * Math.PI) / 180);
  const xs = fig.stars.map((s) => -s[0] * 15 * k * (o.flip ? -1 : 1)), ys = fig.stars.map((s) => -s[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const sc = Math.min(w / (x1 - x0 || 1), h / (y1 - y0 || 1));
  const ox = x + (w - (x1 - x0) * sc) / 2, oy = y + (h - (y1 - y0) * sc) / 2;
  const pts = fig.stars.map((_, i) => [ox + (xs[i] - x0) * sc, oy + (ys[i] - y0) * sc] as [number, number]);

  const order = fig.stars.map((s, i) => [s[2], i]).sort((m, n) => m[0] - n[0]).map((m) => m[1]);
  order.forEach((i, rank) => {
    const sp = seg(p, (rank / order.length) * 0.45, (rank / order.length) * 0.45 + 0.2);
    if (sp <= 0) return;
    const mag = fig.stars[i][2];
    const r = rpos(Math.max(0.7, 2.5 - mag * 0.38));
    const tw = t ? 0.82 + 0.18 * Math.sin(t * (1.1 + hash(i) * 1.6) + i * 2.4) : 1;
    spark(c, pts[i][0], pts[i][1], r, rgb, a * sp * tw);
  });
  const nl = fig.lines.length;
  fig.lines.forEach(([m, n], i) => {
    const lp = seg(p, 0.4 + (i / nl) * 0.55, 0.4 + ((i + 1) / nl) * 0.55 + 0.04);
    if (lp <= 0) return;
    /* the line stops short of each star, as on a chart */
    const dx = pts[n][0] - pts[m][0], dy = pts[n][1] - pts[m][1], d = Math.hypot(dx, dy) || 1, gap = Math.min(6, d * 0.2);
    const ln = line().M(pts[m][0] + (dx / d) * gap, pts[m][1] + (dy / d) * gap).L(pts[n][0] - (dx / d) * gap, pts[n][1] - (dy / d) * gap);
    stroke(c, ln, lp, { rgb, w: o.w ?? 0.7, a: a * (o.lines ?? 0.5), glow: 0.5 });
  });
  return pts;
}

/** One named star as a point of light with a four-ray glint. */
export function star(c: CanvasRenderingContext2D, x: number, y: number, r: number, rgb: string, a: number, t = 0) {
  if (a <= 0.003) return;
  const tw = t ? 0.85 + 0.15 * Math.sin(t * 1.7) : 1;
  spark(c, x, y, r, rgb, a * tw);
  const ray = r * 5 * tw;
  stroke(c, line().M(x - ray, y).L(x + ray, y).M(x, y - ray).L(x, y + ray), 1, { rgb, w: 0.6, a: a * 0.5, glow: 0.4 });
  c.beginPath(); c.arc(x, y, rpos(r * 0.5), 0, TAU); c.fillStyle = 'rgba(255,255,255,' + clamp01(a * 0.8).toFixed(3) + ')'; c.fill();
}

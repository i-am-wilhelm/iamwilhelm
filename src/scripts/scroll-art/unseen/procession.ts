/**
 * The Unseen One: the procession. Shades come up to the river from the
 * door, each with the pressed flower still in its hands; at the bank each
 * stoops and sets it down, because it will not float; then it crosses and
 * walks the aisle to the throne, smaller and fainter all the way. Seen from
 * behind: a head and a robe, pale, with nothing inside the outline.
 */
import { clamp01, lerp, seg, smooth } from '../kit';

const SHADE = '185,180,166', PETAL = '232,220,156', CUP = '214,170,70';
const N = 6, PERIOD = 60;

export type HallView = { w: number; h: number; vx: number; ry: number; yAt: (t: number) => number; near: number };
const frac = (v: number) => v - Math.floor(v);
const rnd = (k: number) => frac(Math.sin(k * 91.7) * 43758.5453);

function shade(c: CanvasRenderingContext2D, x: number, y: number, H: number, a: number, stoop: number, step: number) {
  if (H < 2 || a <= 0.004) return;
  const hw = H * 0.17, top = y - H * (1 - stoop * 0.3), sw = Math.sin(step) * H * 0.025;
  c.beginPath();
  /* the robe: narrow at the shoulder, falling wide to the hem */
  c.moveTo(x - hw * 0.72 + sw * 0.4, top + H * 0.17);
  c.bezierCurveTo(x - hw * 1.05, top + H * 0.45, x - hw * 1.2 - sw, y - H * 0.2, x - hw * 1.3 - sw, y);
  c.quadraticCurveTo(x, y + H * 0.03, x + hw * 1.3 - sw, y);
  c.bezierCurveTo(x + hw * 1.2 - sw, y - H * 0.2, x + hw * 1.05, top + H * 0.45, x + hw * 0.72 + sw * 0.4, top + H * 0.17);
  c.quadraticCurveTo(x + sw * 0.4, top + H * 0.1, x - hw * 0.72 + sw * 0.4, top + H * 0.17);
  /* the head, bowed when it stoops */
  const hy = top + H * 0.075 + stoop * H * 0.05, hr = Math.max(0.6, H * 0.075);
  c.moveTo(x + sw * 0.4 + hr, hy); c.arc(x + sw * 0.4, hy, hr, 0, 6.2832);
  c.fillStyle = 'rgba(' + SHADE + ',' + (a * 0.5).toFixed(3) + ')'; c.fill();
  c.strokeStyle = 'rgba(' + SHADE + ',' + clamp01(a * 1.5).toFixed(3) + ')'; c.lineWidth = 1; c.stroke();
}

/** A pressed flower lying flat: six tepals and the cup, seen from above and foreshortened. */
export function pressed(c: CanvasRenderingContext2D, x: number, y: number, r: number, a: number, turn = 0) {
  if (a <= 0.004 || r <= 0.3) return;
  c.fillStyle = 'rgba(' + PETAL + ',' + (a * 0.6).toFixed(3) + ')';
  for (let k = 0; k < 6; k++) {
    const th = turn + (k * Math.PI) / 3;
    c.beginPath(); c.ellipse(x + Math.cos(th) * r, y + Math.sin(th) * r * 0.5, r * 0.8, Math.max(0.3, r * 0.3), Math.atan2(Math.sin(th) * 0.5, Math.cos(th)), 0, 6.2832); c.fill();
  }
  c.beginPath(); c.ellipse(x, y, r * 0.42, Math.max(0.3, r * 0.24), 0, 0, 6.2832);
  c.fillStyle = 'rgba(' + CUP + ',' + (a * 0.85).toFixed(3) + ')'; c.fill();
}

/** Where shade i sets its flower down on cycle k: the near bank, spread along it. */
function spot(V: HallView, i: number, k: number): [number, number] {
  const u = (rnd(i * 7.3 + k * 3.1) - 0.5) * 0.74;
  return [V.vx + u * V.w + (u < 0 ? -1 : 1) * V.w * 0.03, V.ry + V.h * (0.028 + rnd(i * 2.9 + k) * 0.022)];
}

export function procession(c: CanvasRenderingContext2D, V: HallView, time: number) {
  const fr = Math.max(2.2, V.h * 0.0052);
  /* what earlier shades left: the bank keeps the last few from each */
  for (let i = 0; i < N; i++) {
    const turns = time / PERIOD + i / N, k0 = Math.floor(turns), u = turns - k0;
    for (let back = 1; back <= 3; back++) {
      const [fx, fy] = spot(V, i, k0 - back);
      pressed(c, fx, fy, fr, 0.62 - back * 0.13, rnd(i + back) * 3);
    }
    const [fx, fy] = spot(V, i, k0);
    const set = seg(u, 0.2, 0.25);
    if (set > 0) pressed(c, fx, fy, fr, 0.62 * set, rnd(i) * 3);
  }
  /* the shades themselves, far ones first */
  const order = Array.from({ length: N }, (_, i) => i).sort((a, b) => frac(time / PERIOD + b / N) - frac(time / PERIOD + a / N));
  for (const i of order) {
    const turns = time / PERIOD + i / N, k0 = Math.floor(turns), u = turns - k0;
    const [fx, fy] = spot(V, i, k0);
    const lane = (rnd(i * 5.5) - 0.5) * 2;
    const H0 = V.near;
    let x: number, y: number, H: number, a: number, stoop = 0;
    if (u < 0.14) { /* up from the door to the bank */
      const k = smooth(u / 0.14);
      x = lerp(fx + lane * V.w * 0.04, fx, k); y = lerp(V.h + H0 * 1.25, fy + V.h * 0.012, k); H = H0 * 1.22; a = 0.3;
    } else if (u < 0.27) { /* at the bank: down, the flower left, up again */
      x = fx; y = fy + V.h * 0.012; H = H0 * 1.22; a = 0.3;
      stoop = Math.sin(clamp01((u - 0.14) / 0.13) * Math.PI);
    } else if (u < 0.34) { /* across */
      const k = smooth((u - 0.27) / 0.07);
      x = lerp(fx, V.vx + lane * V.w * 0.045, k); y = lerp(fy + V.h * 0.012, V.yAt(0), k); H = lerp(H0 * 1.22, H0, k); a = lerp(0.3, 0.26, k);
    } else { /* the aisle, to the throne */
      const t = Math.pow((u - 0.34) / 0.66, 0.8) * 0.95;
      x = V.vx + lane * V.w * 0.045 * (1 - t); y = V.yAt(t); H = H0 * (1 - t) + V.h * 0.008;
      a = 0.26 * (1 - t * 0.6) * (1 - seg(u, 0.9, 1));
    }
    shade(c, x, y, H, a, stoop, time * 2.4 + i * 2);
    /* the flower, in its hands until the bank */
    if (u < 0.2) pressed(c, x, y - H * (0.52 - stoop * 0.42), fr * 0.8, 0.7, rnd(i) * 3);
  }
}

/**
 * The Only Sighted One: the eagle's day. It comes in high and small,
 * circles down over the ledge in narrowing rings, flares and lands beside
 * him at the line that names what it takes, feeds, and at dusk throws its
 * wings up and goes. The page's `eagle` mark says where in that day the
 * reader is; time only beats the wings.
 */
import { clamp01, lerp, seg, smooth } from '../kit';
import { eaglePerch, eagleSoar } from './eagle';
import { layer } from './scene';
import type { Scene } from './scene';

const LAND = 0.44, LIFT = 0.6;

/** Where the feet come down: on the ledge at his right side, where the liver is. */
export function perchAt(S: Scene): [number, number] { return [S.fx - S.u * 1.0, S.fy]; }

/** The going: up and away to the west. Returns x, y and the bird's scale. */
export function leaving(S: Scene, q: number): [number, number, number] {
  const k = smooth(q), [px, py] = perchAt(S);
  return [lerp(px - S.u * 0.3, -S.W * 0.12, k), lerp(py - S.u * 1.9, S.H * 0.07, Math.sqrt(clamp01(k))), lerp(0.9, 0.3, k)];
}

/* which way the reader is scrolling the bird's day: back up the page, it flies its path the other way round */
let lastT = -1, dir = 1;

export function drawFlight(S: Scene) {
  const { c, W, H, u } = S, P = S.P;
  if (P.bird <= 0.02) return;
  const t = clamp01(P.eagle), [px, py] = perchAt(S);
  const alpha = clamp01(P.bird);
  const rim = (0.3 + 0.2 * (1 - S.d)) * S.cap * 2;

  /* the circling descent: rings round a point above the ledge, narrowing and coming down */
  const ring = (q: number): [number, number, number] => {
    const k = smooth(q), turn = -q * Math.PI * 4.4 + 2.2;
    const R = lerp(Math.min(W * 0.34, H * 0.42), u * 0.9, k);
    const cx = lerp(S.fx - u * 0.4, px - u * 0.2, k), cy = lerp(H * 0.2, py - u * 3.0, k);
    return [cx + Math.cos(turn) * R, cy + Math.sin(turn) * R * 0.42, lerp(0.34, 0.86, k)];
  };
  const away = (q: number) => leaving(S, q);
  if (lastT >= 0 && Math.abs(t - lastT) > 2e-4) dir = t > lastT ? 1 : -1;
  lastT = t;
  const turn = dir < 0 && !S.held ? Math.PI : 0;

  if (t < LAND - 0.08) {
    const q = t / (LAND - 0.08), a = ring(q), b = ring(Math.min(1, q + 0.004));
    const beat = S.held ? 1.1 : S.t * 2.2;
    /* soaring: the wings hardly move */
    eagleSoar(c, a[0], a[1], u * 0.42 * a[2], Math.atan2(b[1] - a[1], b[0] - a[0]) + turn, 0.5 + Math.sin(beat) * 0.5, alpha * (0.55 + 0.45 * a[2]), rim);
  } else if (t < LAND) {
    /* the flare: from the last ring down to the ledge, wings thrown up */
    const q = seg(t, LAND - 0.08, LAND), a = ring(1);
    const x = lerp(a[0], px, smooth(q)), y = lerp(a[1], py, q * q);
    if (q < 0.45) eagleSoar(c, x, y, u * 0.42 * a[2], lerp(Math.atan2(py - a[1], px - a[0]), -0.5, q / 0.45), S.held ? 1 : S.t * 9, alpha * (1 - q / 0.45), rim);
    eaglePerch(c, x, y, u * 0.95, 1, 0, S.held ? 1 : S.t * 12, alpha * seg(q, 0.2, 0.6), rim);
  } else if (t <= LIFT) {
    /* landed: wings settle, the head goes down to the liver and works */
    const settle = seg(t, LAND, LAND + 0.04), rise = seg(t, LIFT - 0.05, LIFT);
    const open = Math.max(1 - settle * 0.8, rise);
    /* it works in twelve poses a second, each painted once and kept: a feeding bird is all small curves */
    const tq = S.held ? 0 : Math.floor(S.t * 12) / 12, bs = u * 0.95;
    const peck = S.held ? 0.2 : 0.14 + 0.12 * Math.sin(tq * 5.2);
    layer(S, 'eagle', `${tq}|${Math.round(open * 40)}|${Math.round(rise * 40)}|${Math.round(alpha * 20)}|${rim.toFixed(2)}`,
      (L) => eaglePerch(L.c, px, py - rise * u * 0.25, bs, open, settle * (1 - rise) * peck, S.held ? 1 : tq * 12, alpha, rim),
      [px - bs * 2.6, py - bs * 4.2, bs * 5.2, bs * 4.6]);
  } else {
    const q = seg(t, LIFT, 1), a = away(q), b = away(Math.min(1, q + 0.004));
    const beat = S.held ? 1.1 : S.t * lerp(9, 3, q);
    if (q < 0.12) eaglePerch(c, lerp(px, a[0], q / 0.12), lerp(py - u * 0.25, a[1], q / 0.12), u * 0.95, 1, 0, beat, alpha * (1 - q / 0.12), rim);
    eagleSoar(c, a[0], a[1], u * 0.42 * a[2], Math.atan2(b[1] - a[1], b[0] - a[0]) + turn, beat, alpha * seg(q, 0.04, 0.14) * (0.5 + 0.5 * a[2]), rim);
  }
}

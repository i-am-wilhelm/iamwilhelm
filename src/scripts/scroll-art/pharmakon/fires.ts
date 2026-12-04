/**
 * PHARMAKON: the fires. Her own flame, the torch behind the shoulder and
 * the two fires of the hearth were each a glow with a dot in it. Each is
 * now the kit's flame: a tongue that leans and flickers, a core, a wick,
 * a halo, in the colour the page gives it.
 */
import { reduce } from '../kit';
import { flame } from '../flame';
import { css, mix } from './nave';
import type { Nave } from './nave';

/** A fire where the page had one: `size` is the page's own measure for it, `a` its strength. */
export function fire(N: Nave, x: number, y: number, size: number, col: number[], a: number, seed: number) {
  if (!(a > 0.01)) return;
  flame(N.c, x, y + size * 1.1, size * 4.4, reduce ? 0 : N.t, {
    rgb: css(col), core: css(mix(col, [255, 255, 255], 0.62)), wick: '58,40,30',
    a: Math.min(N.cap, a), seed, halo: 2.8, w: 1.3,
  });
}

/**
 * The scroll kit's settings, by piece (the slug under /gallery/).
 *
 * Every scroll page gets the pager (src/scroll-kit/pager.js): two buttons
 * in a bottom corner on a touch screen, the Up and Down keys with a short
 * prompt where there is a keyboard. A piece is listed here only when it
 * wants something else:
 *
 *   false               no pager (a machine the reader plays, where the
 *                       arrow keys and the corners belong to the machine)
 *   { side: 'left' }    the pager in the bottom-left corner
 *
 * A page that already keeps a control in the pager's corner needs no entry:
 * the pager stands above it on its own. Use `side` when the whole corner is
 * spoken for.
 */
export interface PagerOptions {
  side?: 'right' | 'left';
}

export const PAGER: Record<string, PagerOptions | false> = {
  /* Machines: instruments, played in place. */
  horoskopos: false,
  'the-pit': false,
  'the-snowflake-machine': false,
};

/**
 * Museum art: the stage. One canvas, sized to its box, drawn only while it
 * is on screen. Under reduced motion there is no loop: the picture is drawn
 * whole, once, and again when its box or its state changes.
 *
 * The homepage's drawings (the rotunda, the doorkeeper's wall, the reading
 * desk, the portico) all stand on this. The pen, the lights and the frame
 * loop come from the scrollies' kit (../scroll-art/kit).
 */
import { guardLoop, reduce } from '../scroll-art/kit';

export type StageDraw = (c: CanvasRenderingContext2D, w: number, h: number, t: number) => void;

export function mountStage(cv: HTMLCanvasElement | null, draw: StageDraw, opts: { maxDpr?: number; fps?: number } = {}) {
  if (!cv) return null;
  const c = cv.getContext('2d');
  if (!c) return null;
  let w = 0, h = 0, dpr = 1, seen = false, owed = 0;
  const gap = 1 / (opts.fps ?? 40);
  const fit = () => {
    const r = cv.getBoundingClientRect();
    dpr = Math.min(opts.maxDpr ?? (r.width < 520 ? 1.5 : 2), window.devicePixelRatio || 1);
    w = Math.max(1, Math.round(r.width)); h = Math.max(1, Math.round(r.height));
    const pw = Math.round(w * dpr), ph = Math.round(h * dpr);
    if (cv.width !== pw || cv.height !== ph) { cv.width = pw; cv.height = ph; }
  };
  const paint = (t: number) => {
    if (!w || !h) return;
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    c.clearRect(0, 0, w, h);
    draw(c, w, h, t);
  };
  let now = 0;
  const loop = guardLoop((t, dt) => {
    now = t; owed += dt;
    if (owed < gap) return;
    owed = 0;
    paint(reduce ? 0 : t);
  });
  fit();
  if ('ResizeObserver' in window) new ResizeObserver(() => { fit(); paint(reduce ? 0 : now); }).observe(cv);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver((es) => {
      es.forEach((e) => { seen = e.isIntersecting; if (seen) loop.start(); else loop.stop(); });
    }, { rootMargin: '8% 0px 8% 0px' }).observe(cv);
  } else { seen = true; loop.start(); }
  paint(0);
  return {
    /** Paint again now: for a still picture whose state has changed. */
    redraw() { fit(); paint(reduce ? 0 : now); },
    get size() { return { w, h, dpr }; },
  };
}

/** "r,g,b" with an alpha. */
export const rgba = (rgb: string, a: number) => 'rgba(' + rgb + ',' + (a < 0 ? 0 : a > 1 ? 1 : a).toFixed(3) + ')';

/** A second canvas the size of a box, painted once per key and kept. */
export function layer(store: { cv?: HTMLCanvasElement; key?: string }, key: string, w: number, h: number, dpr: number, paint: (c: CanvasRenderingContext2D) => void) {
  if (!store.cv) store.cv = document.createElement('canvas');
  if (store.key !== key) {
    const pw = Math.max(1, Math.round(w * dpr)), ph = Math.max(1, Math.round(h * dpr));
    if (store.cv.width !== pw || store.cv.height !== ph) { store.cv.width = pw; store.cv.height = ph; }
    const c = store.cv.getContext('2d');
    if (c) { c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, pw, ph); c.setTransform(dpr, 0, 0, dpr, 0, 0); paint(c); }
    store.key = key;
  }
  return store.cv;
}

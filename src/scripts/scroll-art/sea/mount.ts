/**
 * Mimics & Mythmakers: the water column. One fixed canvas behind the copy
 * holds everything from the surface to the trench and back. The page's own
 * script owns the depth and the controls and leaves them on `window.__mm`;
 * a tap in the dark arrives as `mm:tap`, a bumper's progress as `iw:bumper`.
 *
 * Each part draws in two passes. What is drawn in `back` may cross behind
 * the column and is then thinned there, so it never costs the words their
 * contrast; what is drawn in `front` stands in open water or in a plate.
 */
import { guardLoop, reduce } from '../kit';
import { measure } from './stage';
import type { Stage } from './stage';

export type Part = { setup?: () => void; back?: (S: Stage) => void; front?: (S: Stage) => void };

const bumps: Record<string, number> = {};
/** How far the screen has come through a named bumper, 0 to 1. */
export function bump(name: string) { return bumps[name] ?? 0; }

export function mountSea(parts: Part[]) {
  const cv = document.getElementById('sea') as HTMLCanvasElement | null;
  const c = cv && cv.getContext('2d');
  if (!cv || !c) return;
  const S: Stage = {
    c, W: 0, H: 0, t: 0, dt: 0, sy: 0, phone: false, colL: 0, colR: 0, depth: 0, up: false, still: reduce,
    ptr: [-999, -999], lamp: { x: 0, y: 0, r: 0, a: 0 }, taps: [], drew: false, band: null,
  };
  let dpr = 1;
  const fit = () => {
    S.W = window.innerWidth; S.H = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, S.W < 760 ? 1.5 : 1.75);
    cv.width = Math.round(S.W * dpr); cv.height = Math.round(S.H * dpr);
    const col = document.querySelector('.zone .col');
    const r = col ? col.getBoundingClientRect() : { left: S.W * 0.1, right: S.W * 0.9 };
    S.colL = r.left; S.colR = r.right;
    S.phone = S.colL < 300;
    measure();
  };

  document.addEventListener('iw:bumper', (e) => {
    const d = (e as CustomEvent).detail;
    if (d && d.name) bumps[d.name] = d.p;
  });

  let veil: CanvasGradient | null = null, veilKey = '';
  const draw = (t: number, dt: number) => {
    const hook = (window as unknown as { __mm?: { depth: number; phase: string } }).__mm;
    S.t = reduce ? 7.3 : t; S.dt = reduce ? 0 : dt; S.sy = window.scrollY;
    S.depth = hook ? hook.depth : 0; S.up = !!hook && hook.phase === 'up';
    for (let i = S.taps.length - 1; i >= 0; i--) { S.taps[i].age += S.dt; if (S.taps[i].age > 4.2) S.taps.splice(i, 1); }
    S.lamp.a = 0;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    c.clearRect(0, 0, S.W, S.H);
    S.drew = false; S.band = null;
    for (const p of parts) if (p.back) { c.save(); p.back(S); c.restore(); }
    /* thin whatever lies behind the words */
    const key = `${S.W}|${S.phone}`;
    if (!veil || veilKey !== key) {
      const f = 70, a = S.phone ? 0.72 : 0.66;
      veil = c.createLinearGradient(S.colL - f, 0, S.colR + f, 0);
      const k = f / (S.colR - S.colL + 2 * f);
      veil.addColorStop(0, 'rgba(0,0,0,0)'); veil.addColorStop(k, `rgba(0,0,0,${a})`);
      veil.addColorStop(1 - k, `rgba(0,0,0,${a})`); veil.addColorStop(1, 'rgba(0,0,0,0)');
      veilKey = key;
    }
    if (S.drew) {
      c.globalCompositeOperation = 'destination-out';
      /* only as much of the column as the part says it drew behind */
      const y0 = S.band ? Math.max(0, S.band[0]) : 0, y1 = S.band ? Math.min(S.H, S.band[1]) : S.H;
      if (S.phone) { c.fillStyle = 'rgba(0,0,0,.72)'; c.fillRect(0, y0, S.W, y1 - y0); }
      else { c.fillStyle = veil; c.fillRect(S.colL - 70, y0, S.colR - S.colL + 140, y1 - y0); }
      c.globalCompositeOperation = 'source-over';
    }
    for (const p of parts) if (p.front) { c.save(); p.front(S); c.restore(); }
  };

  const loop = guardLoop(draw);
  let asked = false;
  /* a still is drawn on the next frame, and once more when the scroll has settled, so it never keeps a depth the page had not yet worked out */
  let settle = 0;
  const still = () => {
    if (!reduce) return;
    clearTimeout(settle); settle = window.setTimeout(() => loop.once(), 160);
    if (asked) return;
    asked = true; requestAnimationFrame(() => { asked = false; loop.once(); });
  };

  for (const p of parts) if (p.setup) p.setup();
  fit();
  let rT = 0;
  const refit = () => { clearTimeout(rT); rT = window.setTimeout(() => { fit(); still(); }, 140); };
  window.addEventListener('resize', refit);
  window.addEventListener('load', () => { measure(); still(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { measure(); still(); });
  /* the page grows when a plate or a picture settles: note the lines again */
  if ('ResizeObserver' in window) { const m = document.querySelector('main'); if (m) new ResizeObserver(() => { measure(); still(); }).observe(m); }
  window.addEventListener('scroll', still, { passive: true });
  window.addEventListener('pointermove', (e) => { S.ptr = [e.clientX, e.clientY]; }, { passive: true });
  window.addEventListener('mm:tap', (e) => {
    const d = (e as CustomEvent).detail;
    if (reduce) S.taps.length = 0;
    S.taps.push({ x: d.x, y: d.y, age: 0, gold: !!d.gold });
    if (S.taps.length > 6) S.taps.shift();
    still();
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) loop.stop(); else loop.start(); });
  loop.start();
}

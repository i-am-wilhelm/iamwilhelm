/**
 * Before and Behind: puts every drawing on the page.
 *
 * The page's inline script owns the copy's controls, the rail and the
 * progress bar. This reads the scroll for the doorway (the nearest
 * [data-p] block names its state, as before), runs the sill, and gives
 * each canvas in the column a loop that runs only while it is on screen.
 * Under reduced motion nothing loops: each picture is drawn whole and
 * redrawn when the reader scrolls or touches a control.
 */
import { guardLoop, reach, reduce } from '../kit';
import { drawSill } from './sill';
import type { SillP, SillState } from './sill';
import { crossing, gape, saturn, twoFronts } from './plates';
import { elements, gatesArt, heroHead, timeStrip, wheel } from './figs';
import { keepersScene, playScene } from './scenes';

type Draw = (c: CanvasRenderingContext2D, w: number, h: number, p: number, t: number, dt: number) => void;
const redraws: (() => void)[] = [];

/** A canvas in the column: drawn every frame while on screen, its progress brought in by the scroll at the hand's own speed. */
function live(cv: HTMLCanvasElement | null, draw: Draw, o: { from?: number; to?: number; speed?: number } = {}) {
  if (!cv) return;
  const c = cv.getContext('2d');
  if (!c) return;
  let w = 0, h = 0, dpr = 1, p = reduce ? 1 : 0;
  const fit = () => {
    const r = cv.getBoundingClientRect();
    dpr = Math.min(r.width < 520 ? 1.5 : 2, window.devicePixelRatio || 1);
    w = Math.max(1, Math.round(r.width)); h = Math.max(1, Math.round(r.height));
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
  };
  const loop = guardLoop((t, dt) => {
    if (!w || !h) return;
    if (!reduce) { const goal = reach(cv, o.from ?? 0.95, o.to ?? 0.45); if (goal > p) p = Math.min(goal, p + Math.max(dt, 0.016) * (o.speed ?? 0.7)); }
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    c.clearRect(0, 0, w, h);
    draw(c, w, h, p, reduce ? 0 : t, reduce ? 0 : dt);
  });
  fit();
  if ('ResizeObserver' in window) new ResizeObserver(() => { fit(); loop.once(); }).observe(cv);
  if ('IntersectionObserver' in window) new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) loop.start(); else loop.stop(); }), { rootMargin: '12% 0px 12% 0px' }).observe(cv);
  else loop.start();
  loop.once();
  redraws.push(() => loop.once());
}

const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T | null;
const pressed = (attr: string) => document.querySelector('[' + attr + '][aria-pressed="true"]')?.getAttribute(attr) || '';

function sill() {
  const cv = $<HTMLCanvasElement>('sill');
  const c = cv?.getContext('2d');
  if (!cv || !c) return;
  const blocks = [].slice.call(document.querySelectorAll('[data-p]')) as HTMLElement[];
  const wrap = document.querySelector('.limen .wrap');
  const S: SillState = { P: { open: 0.35, east: 0.85, west: 0.85, veil: 0.1, swing: 0 }, act: blocks.map(() => 0), thorn: 0, born: 0, col: [0, 0] };
  let T: SillP = { ...S.P }, idx = 0, W = 0, H = 0, DPR = 1;
  const keys: (keyof SillP)[] = ['open', 'east', 'west', 'veil', 'swing'];
  const loop = guardLoop((t, dt) => {
    const k = reduce ? 1 : Math.min(1, dt * 3.2);
    keys.forEach((q) => { S.P[q] += (T[q] - S.P[q]) * k; });
    const ka = reduce ? 1 : Math.min(1, dt * 2.4);
    for (let i = 0; i < S.act.length; i++) S.act[i] += ((i === idx ? 1 : 0) - S.act[i]) * ka;
    /* the whitethorn is handed over in section VI (the eighth block) and stays */
    const goal = idx >= 7 ? 1 : 0;
    S.thorn = reduce ? goal : S.thorn + Math.max(-dt * 0.8, Math.min(dt * 0.45, goal - S.thorn));
    S.born = reduce ? 9 : S.born + dt;
    c.setTransform(DPR, 0, 0, DPR, 0, 0);
    drawSill(c, W, H, S, reduce ? 0 : t, reduce ? 0 : dt);
  });
  const size = () => {
    DPR = Math.min(2, window.devicePixelRatio || 1); W = innerWidth; H = innerHeight;
    cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
    const r = wrap?.getBoundingClientRect();
    S.col = r ? [r.left, r.right] : [0, W];
  };
  const read = () => {
    const mid = innerHeight * 0.5;
    let best = -1, bd = 1e9;
    blocks.forEach((b, i) => {
      const r = b.getBoundingClientRect(), d = r.top <= mid && r.bottom >= mid ? 0 : Math.min(Math.abs(r.top - mid), Math.abs(r.bottom - mid));
      if (d < bd) { bd = d; best = i; }
    });
    if (best >= 0) {
      idx = best;
      try { const p = JSON.parse(blocks[best].getAttribute('data-p') || '{}'); T = { open: +p.open || 0, east: +p.east || 0, west: +p.west || 0, veil: +p.veil || 0, swing: +p.swing || 0 }; } catch { /* keep the last state */ }
    }
    if (reduce) loop.once();
  };
  size();
  addEventListener('resize', () => { size(); if (reduce) loop.once(); });
  addEventListener('scroll', read, { passive: true });
  addEventListener('limen:read', read);
  read();
  loop.start();
}

function mount() {
  sill();
  live($<HTMLCanvasElement>('hero-art'), (c, w, h, p, t) => heroHead(c, w, h, p, t), { speed: 0.8 });

  const settle = $<HTMLInputElement>('settle'), gsvg = $('globus'), gcv = $<HTMLCanvasElement>('globus-art');
  if (settle && gsvg && gcv) live(gcv, (c, w, h, _p, t) => {
    const a = gcv.getBoundingClientRect(), b = gsvg.getBoundingClientRect();
    elements(c, w, h, (+settle.value || 0) / 100, t, b.left - a.left + b.width / 2, b.top - a.top + b.height / 2, b.width / 2.5);
  });

  live($<HTMLCanvasElement>('plate-gape'), gape, { to: 0.4, speed: 0.55 });
  live($<HTMLCanvasElement>('plate-crossing'), crossing, { from: 0.9, to: 0.3, speed: 0.5 });
  live($<HTMLCanvasElement>('plate-fronts'), twoFronts, { from: 0.85, to: 0.35, speed: 0.5 });
  live($<HTMLCanvasElement>('plate-saturn'), saturn);

  /* Fig. III: each station's light is eased toward the class the page's script sets on it */
  const lit = { hinge: 0, before: 0, cross: 0 };
  live($<HTMLCanvasElement>('keepers-art'), (c, w, h, _p, t, dt) => {
    (['hinge', 'before', 'cross'] as const).forEach((z) => {
      const goal = $('z-' + z)?.classList.contains('on') ? 1 : 0;
      lit[z] = reduce ? goal : lit[z] + (goal - lit[z]) * Math.min(1, dt * 3);
    });
    keepersScene(c, w, h, lit, t);
  });
  /* Fig. V: the scene follows the two walkers the page's script moves */
  const xOf = (id: string, fallback: number) => { const m = /translate\(([-\d.]+)/.exec($(id)?.getAttribute('transform') || ''); return m ? +m[1] : fallback; };
  live($<HTMLCanvasElement>('play-art'), (c, w, h, _p, t) => playScene(c, w, h, xOf('leader', 74), xOf('nymph', 38), t));

  live($<HTMLCanvasElement>('tstrip'), (c, w, h, _p, t) => timeStrip(c, w, h, pressed('data-o') || 'homer', t));

  let wm = '', wt = 0;
  live($<HTMLCanvasElement>('wheel-art'), (c, w, h, _p, t) => {
    const m = pressed('data-w') || 'year';
    if (m !== wm) { wm = m; wt = t; }
    wheel(c, w, h, m, reduce ? 9 : t - wt, t);
  });

  const gates = $('gates'), gart = $<HTMLCanvasElement>('gates-art');
  let q = 1;
  if (gates && gart) live(gart, (c, w, h, _p, t, dt) => {
    const g = gates.querySelector('.gate') as HTMLElement | null;
    if (!g) return;
    const open = gates.classList.contains('open') ? 1 : 0;
    q = reduce ? open : q + (open - q) * Math.min(1, dt * 2.6);
    gatesArt(c, w, h, g.offsetLeft + g.offsetWidth, g.offsetTop, g.offsetWidth * 2, g.offsetHeight, q, t);
  });

  /* with motion reduced nothing loops, so a touched control redraws the stills */
  if (reduce) {
    const again = () => requestAnimationFrame(() => redraws.forEach((f) => f()));
    document.addEventListener('input', again);
    document.addEventListener('click', again);
  }
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
else mount();

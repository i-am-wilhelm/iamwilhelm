/**
 * The veil: the fumigation, on every page of the museum.
 *
 * One canvas fixed behind the page (Mysteries.astro mounts it). Censers
 * stand out of sight at the foot of each side wall: their smoke goes up the
 * margins, widening and leaning a little toward the middle as it thins,
 * with embers on the same draught. Gold and grey by day, each plume its own
 * colour in the Mysteries (the palettes and the puffs are fumigation.ts's).
 *
 * It stays out of the way of reading: strongest in the margins, faint by
 * the time it is under the column, and on the homepage it holds back until
 * the Foyer (which has its own smoke, going up to the eye) has scrolled by.
 * Low density, 24 frames a second, one device pixel per pixel; it stops
 * while the tab is hidden and holds still under reduced motion.
 */
import { TAU, clamp01, hash, lerp, reduce, smooth } from '../scroll-art/kit';
import { DAY, NIGHT, spriteBank } from './fumigation';
import { mountStage } from './stage';

export function mountVeil(cv: HTMLCanvasElement | null, home = false) {
  if (!cv) return;
  const sprite = spriteBank();
  let scroll = 0;
  addEventListener('scroll', () => { scroll = window.scrollY; }, { passive: true });
  scroll = window.scrollY;
  const stage = mountStage(cv, (c, w, h, t0) => {
    if (document.hidden) return;
    const night = document.documentElement.dataset.mode === 'mysteries';
    const hold = home ? smooth(clamp01(scroll / Math.max(1, innerHeight) - 0.35)) : 1;
    if (hold <= 0.01) return;
    const t = reduce ? 11 : t0, cols = night ? NIGHT : DAY, small = w < 700;
    const P = night ? 6 : 4, per = small ? 6 : 10, unit = Math.min(Math.max(w, 700), 1500);
    /* the page slides past the smoke a little, so it reads as in the room */
    const slip = (scroll * 0.12) % h;
    const place = (i: number, k: number, speed: number) => {
      const side = k % 2 ? 1 : -1, T = (20 + hash(i * 3.7 + 1) * 14) / speed, u = (hash(i * 9.1 + 5) + t / T) % 1;
      const base = (0.01 + hash(k * 4.3 + 2) * 0.07) * w + Math.floor(k / 2) * unit * 0.045;
      const lean = u * u * unit * 0.07 + Math.sin(u * 6 + i * 1.7 + t * 0.12) * unit * 0.02 * (0.4 + u);
      const x = side < 0 ? base + lean : w - base - lean;
      const y = ((h * 1.15 - u * h * 1.4 - slip) % (h * 1.4) + h * 1.4) % (h * 1.4) - h * 0.2;
      return { u, x, y, side };
    };
    c.globalCompositeOperation = night ? 'lighter' : 'source-over';
    for (let k = 0; k < P; k++) for (let j = 0; j < per; j++) {
      const i = k * 131 + j, p = place(i, k, 1), env = smooth(p.u / 0.12) * (1 - smooth((p.u - 0.5) / 0.5));
      if (env <= 0.01) continue;
      const size = unit * lerp(0.13, 0.36, p.u) * (0.8 + hash(i + 31) * 0.5);
      c.globalAlpha = env * hold * (night ? 0.24 : 0.2) * (small ? 0.75 : 1) * (0.7 + hash(i + 3) * 0.5);
      c.save(); c.translate(p.x, p.y); c.rotate(-1.2 * p.side + Math.sin(t * 0.08 + i) * 0.5); c.scale(1.6, 1);
      c.drawImage(sprite(cols[k % cols.length], i % 3), -size / 2, -size / 2, size, size);
      c.restore();
    }
    const nE = small ? 10 : 22;
    for (let e = 0; e < nE; e++) {
      const k = e % P, i = 5000 + e * 13, p = place(i, k, 2.6 + hash(e + 9) * 1.6), env = smooth(p.u / 0.06) * (1 - smooth((p.u - 0.45) / 0.5));
      const a = env * hold * (0.55 + 0.45 * Math.sin(t * (3 + hash(e) * 5) + e * 2.4));
      if (a <= 0.02) continue;
      const s = lerp(2.2, 0.9, p.u) * (0.7 + hash(e + 21) * 0.7), glow = night ? cols[k % cols.length] : '255,150,50', core = night ? '255,244,214' : '206,84,22';
      const g = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, s * 6);
      g.addColorStop(0, 'rgba(' + glow + ',' + (a * (night ? 0.7 : 0.45)).toFixed(3) + ')'); g.addColorStop(1, 'rgba(' + glow + ',0)');
      c.globalAlpha = 1; c.fillStyle = g; c.fillRect(p.x - s * 6, p.y - s * 6, s * 12, s * 12);
      c.beginPath(); c.ellipse(p.x, p.y, s * 0.8, s * 2.2, p.side * 0.25, 0, TAU); c.fillStyle = 'rgba(' + core + ',' + a.toFixed(3) + ')'; c.fill();
    }
    c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
  }, { fps: 24, maxDpr: 1 });
  addEventListener('iw:mode', () => stage?.redraw());
  if (reduce) addEventListener('scroll', () => stage?.redraw(), { passive: true });
}

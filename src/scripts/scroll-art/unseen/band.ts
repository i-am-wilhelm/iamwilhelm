/**
 * The Unseen One: the narcissus band under the title. Nine of the kit's
 * narcissi on a hillside, the same hillside every visit, drawing themselves
 * in at the door. As the first viewport scrolls away they are pressed:
 * bowed over, flattened to the ground line, and faded to near-nothing.
 */
import { guardLoop, hash, line, reduce, smooth, stroke } from '../kit';
import { narcissus } from '../narcissus';

export interface Narcissus {
  canvas: HTMLCanvasElement;
  /** 0 = standing, 1 = pressed to near-nothing. */
  setFade(fade: number): void;
}

export function mountNarcissus(host: HTMLElement): Narcissus | null {
  const canvas = document.createElement('canvas');
  canvas.className = 'narcissus';
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', 'Narcissus on a hillside, pale, bending');
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  host.appendChild(canvas);

  let w = 0, h = 0, dpr = 1, fade = 0, grow = reduce ? 1 : 0;

  const hill = (x: number) => h - 7 - Math.sin((x / Math.max(1, w)) * Math.PI) * h * 0.07;

  const draw = () => {
    if (!w) return;
    const c = ctx;
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, w, h);
    const press = smooth(fade), alpha = 1 - fade * 0.92;
    const ground = line().M(4, hill(4));
    for (let x = 24; x <= w - 4; x += 20) ground.L(x, hill(x));
    stroke(c, ground, grow, { rgb: '138,150,110', w: 1, a: 0.5 * alpha, glow: 0.5 });
    const n = w < 520 ? 7 : 9;
    for (let i = 0; i < n; i++) {
      const x = ((i + 0.5 + (hash(i * 3.3) - 0.5) * 0.5) / n) * w, y = hill(x);
      const r = Math.max(6, Math.min(h * 0.085, w * 0.022)) * (0.85 + hash(i * 7.1) * 0.45);
      const side = hash(i * 1.7) > 0.5 ? 1 : -1;
      const stem = h * (0.42 + hash(i * 5.9) * 0.3) - r;
      c.save();
      c.translate(x, y); c.scale(1, 1 - press * 0.84); /* pressed: laid flat on the ground line */
      narcissus(c, 0, 0, r, {
        stem, side, leaves: 2, seed: i * 11,
        nod: 0.3 + hash(i * 2.3) * 0.3 + press * 0.4,
        sway: (hash(i * 4.1) - 0.5) * 0.5 + side * press * 0.9,
        p: smooth(Math.max(0, Math.min(1, grow * 1.6 - (i / n) * 0.6))),
        a: alpha,
      });
      c.restore();
    }
  };

  const loop = guardLoop((_t, dt) => {
    grow = Math.min(1, grow + Math.max(dt, 0.016) / 1.9);
    draw();
    if (grow >= 1) loop.stop();
  });
  const fit = () => {
    const r = canvas.getBoundingClientRect();
    if (!r.width) return;
    dpr = Math.min(2, window.devicePixelRatio || 1);
    w = Math.round(r.width); h = Math.round(r.height);
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    draw();
  };
  fit();
  if ('ResizeObserver' in window) new ResizeObserver(fit).observe(canvas);
  if (!reduce) loop.start();

  let last = -1;
  return {
    canvas,
    setFade(f) {
      const q = Math.round(Math.max(0, Math.min(1, f)) * 100) / 100;
      if (q === last) return;
      last = q; fade = q;
      if (grow >= 1) draw();
    },
  };
}

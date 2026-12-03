/**
 * The Unseen One: the small drawings set into the poem's gaps. Bone on the
 * page's dark, as the hall is; the only red anywhere is a pomegranate seed.
 */
import { TAU, clamp01, hash, halo, line, mountPlate, rpos, seg, smooth, stroke } from '../kit';
import type { PlateDraw } from '../kit';

const BONE = '217,210,199', DIM = '138,130,120', SEED = '192,36,58', SEED_LIT = '238,90,108', WARM = '232,220,156';

/** A plate canvas, made here so the poem's own markup is untouched. */
function plate(cls: string): HTMLCanvasElement {
  const cv = document.createElement('canvas');
  cv.className = 'unseen-plate ' + cls;
  cv.setAttribute('aria-hidden', 'true');
  return cv;
}

/* ---------------- the mirror's lights ---------------- */
/** In the black glass, dim: the hall behind whoever looks, its lights converging on a bloom that has no source. */
export function mountGlassLights(host: HTMLElement) {
  const cv = plate('seat-mirror__lights');
  host.prepend(cv);
  const c = cv.getContext('2d');
  if (!c) return;
  const draw = () => {
    const r = cv.getBoundingClientRect();
    if (!r.width) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1), w = Math.round(r.width), h = Math.round(r.height);
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    const vx = w / 2, vy = h * 0.3;
    halo(c, vx, vy, h * 0.42, BONE, 0.2);
    halo(c, vx, vy, h * 0.12, BONE, 0.22);
    for (let n = 0; n < 150; n++) {
      const t = Math.pow(hash(n * 1.37), 0.6), y = h * 0.96 - t * (h * 0.96 - vy - 4);
      const x = vx + (hash(n * 2.91) - 0.5) * 2 * ((1 - t) * w * 0.56 + 6);
      if (Math.abs(x - vx) < (1 - t) * w * 0.1 + 3) continue;
      c.beginPath(); c.arc(x, y, rpos((1 - t) * 1.7 + 0.4), 0, TAU);
      c.fillStyle = 'rgba(' + BONE + ',' + (0.08 + (1 - t) * 0.2).toFixed(3) + ')'; c.fill();
    }
  };
  draw();
  if ('ResizeObserver' in window) new ResizeObserver(draw).observe(cv);
}


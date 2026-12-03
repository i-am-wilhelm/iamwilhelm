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

/* ---------------- the pomegranate ---------------- */
/**
 * A fruit split open at the title: the rind and its crown, the pith that
 * walls it into chambers, the seeds packed in them as pale outlines, and
 * six lit. A seed taken leaves its socket empty.
 */
export function mountPomegranate(front: HTMLElement): { take(n: number): void } | null {
  const cv = plate('unseen-plate--fruit');
  front.prepend(cv);
  const gone = new Set<number>();
  const draw: PlateDraw = (c, w, h, p, t) => {
    const R = Math.min(h * 0.4, w * 0.3), cx = w / 2, cy = h * 0.54;
    /* the rind: not a circle, a fruit, with the calyx standing up from it */
    const rind = line();
    for (let i = 0; i <= 72; i++) {
      const th = -Math.PI / 2 + (i / 72) * TAU;
      const rr = R * (1 + 0.05 * Math.cos(th * 3 + 0.6) + 0.03 * Math.cos(th * 5));
      if (i) rind.L(cx + Math.cos(th) * rr * 1.04, cy + Math.sin(th) * rr * 0.97); else rind.M(cx + Math.cos(th) * rr * 1.04, cy + Math.sin(th) * rr * 0.97);
    }
    halo(c, cx, cy, R * 1.9, BONE, 0.05 * seg(p, 0.2, 0.8));
    stroke(c, rind, seg(p, 0, 0.45), { rgb: BONE, w: 1.5, a: 0.85, glow: 1 });
    const crown = line().M(cx - R * 0.2, cy - R * 0.95).L(cx - R * 0.27, cy - R * 1.24).L(cx - R * 0.1, cy - R * 1.08).L(cx, cy - R * 1.28).L(cx + R * 0.1, cy - R * 1.08).L(cx + R * 0.27, cy - R * 1.24).L(cx + R * 0.2, cy - R * 0.95);
    stroke(c, crown, seg(p, 0.3, 0.55), { rgb: BONE, w: 1.3, a: 0.8, glow: 0.8 });
    /* the cut face: an inner skin, and six walls of pith running out from the core */
    const inner = line();
    for (let i = 0; i <= 60; i++) { const th = (i / 60) * TAU; const px = cx + Math.cos(th) * R * 0.9, py = cy + Math.sin(th) * R * 0.84; if (i) inner.L(px, py); else inner.M(px, py); }
    stroke(c, inner, seg(p, 0.3, 0.6), { rgb: BONE, w: 0.9, a: 0.4, glow: 0 });
    for (let k = 0; k < 6; k++) {
      const th = -Math.PI / 2 + ((k + 0.5) / 6) * TAU, bend = (hash(k * 3.7) - 0.5) * 0.3;
      const wall = line().M(cx + Math.cos(th) * R * 0.1, cy + Math.sin(th) * R * 0.1)
        .Q(cx + Math.cos(th + bend) * R * 0.5, cy + Math.sin(th + bend) * R * 0.47, cx + Math.cos(th) * R * 0.9, cy + Math.sin(th) * R * 0.84);
      stroke(c, wall, seg(p, 0.4 + k * 0.03, 0.75), { rgb: BONE, w: 1, a: 0.5, glow: 0.3 });
    }
    /* each chamber: its seeds as pale outlines, and one lit */
    const sp = seg(p, 0.55, 1);
    for (let k = 0; k < 6; k++) {
      const mid = -Math.PI / 2 + (k / 6) * TAU;
      for (let j = 0; j < 7; j++) {
        const th = mid + (hash(k * 9.1 + j * 2.3) - 0.5) * 0.74, rr = R * (0.26 + hash(k * 4.3 + j * 5.9) * 0.52);
        if (j === 0) continue;
        const sx = cx + Math.cos(th) * rr * 1.02, sy = cy + Math.sin(th) * rr * 0.95;
        c.beginPath(); c.ellipse(sx, sy, rpos(R * 0.07), rpos(R * 0.05), th, 0, TAU);
        c.strokeStyle = 'rgba(' + DIM + ',' + (0.5 * sp).toFixed(3) + ')'; c.lineWidth = 0.9; c.stroke();
      }
      const lx = cx + Math.cos(mid) * R * 0.56, ly = cy + Math.sin(mid) * R * 0.52, lr = R * 0.105;
      const on = seg(sp, k / 9, k / 9 + 0.4);
      if (gone.has(k + 1)) {
        /* the socket: a dark hollow with a thin lip */
        c.beginPath(); c.ellipse(lx, ly, rpos(lr), rpos(lr * 0.8), mid, 0, TAU);
        c.fillStyle = 'rgba(0,0,0,' + (0.55 * on).toFixed(3) + ')'; c.fill();
        c.strokeStyle = 'rgba(' + DIM + ',' + (0.75 * on).toFixed(3) + ')'; c.lineWidth = 1; c.stroke();
        c.beginPath(); c.ellipse(lx, ly + lr * 0.12, rpos(lr * 0.62), rpos(lr * 0.46), mid, Math.PI * 0.1, Math.PI * 0.9);
        c.strokeStyle = 'rgba(110,15,28,' + (0.6 * on).toFixed(3) + ')'; c.stroke();
        continue;
      }
      const beat = t ? 0.86 + 0.14 * Math.sin(t * 1.3 + k) : 1;
      halo(c, lx, ly, lr * 3.4, SEED_LIT, 0.3 * on * beat);
      c.beginPath(); c.ellipse(lx, ly, rpos(lr), rpos(lr * 0.8), mid, 0, TAU);
      c.fillStyle = 'rgba(' + SEED + ',' + (0.95 * on).toFixed(3) + ')'; c.fill();
      c.strokeStyle = 'rgba(' + SEED_LIT + ',' + (0.9 * on).toFixed(3) + ')'; c.lineWidth = 1; c.stroke();
      c.beginPath(); c.ellipse(lx - lr * 0.3, ly - lr * 0.3, rpos(lr * 0.26), rpos(lr * 0.16), -0.6, 0, TAU);
      c.fillStyle = 'rgba(255,255,255,' + (0.6 * on).toFixed(3) + ')'; c.fill();
    }
  };
  const pl = mountPlate(cv, draw, { from: 1, to: 0.6 });
  return { take(n) { gone.add(n); pl?.redraw(); } };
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


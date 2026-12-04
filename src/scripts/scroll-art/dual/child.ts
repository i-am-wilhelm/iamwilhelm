/**
 * The Dual Thing: the child at the mirror. A small figure sits on the
 * throne at the mirror's edge, in silhouette the way a vase painter
 * would put him, one arm out to the glass. Under him, in the water of
 * the page's mirror, is his reflection, and while he studies it the
 * reflection comes apart into pieces that drift from one another.
 */
import { hash, memo, phrase, reduce, seg, smooth, TAU } from '../kit';
import { childAt, come, para } from './sky';
import type { Sky } from './sky';

type Fig = { cv: HTMLCanvasElement; ox: number; floor: number; w: number; h: number; k: number };

/** The figure, painted once: every part in one clay tone, with one rim of light round the whole of it. */
function figure(u: number): Fig | null {
  return memo(`dt-child-${Math.round(u)}`, () => {
    if (typeof document === 'undefined') return null;
    const k = 2, w = Math.ceil(u * 1.2), h = Math.ceil(u * 1.34), ox = u * 0.74, floor = h - 3;
    const cv = document.createElement('canvas'); cv.width = w * k; cv.height = h * k;
    const c = cv.getContext('2d');
    if (!c) return null;
    c.setTransform(k, 0, 0, k, 0, 0);
    const X = (x: number) => ox + x * u, Y = (y: number) => floor - y * u;
    const limb = (x1: number, y1: number, x2: number, y2: number, r: number) => {
      const a = Math.atan2(Y(y2) - Y(y1), X(x2) - X(x1));
      c.moveTo(X(x1) + Math.cos(a + Math.PI / 2) * r * u, Y(y1) + Math.sin(a + Math.PI / 2) * r * u);
      c.arc(X(x1), Y(y1), r * u, a + Math.PI / 2, a - Math.PI / 2);
      c.arc(X(x2), Y(y2), r * u, a - Math.PI / 2, a + Math.PI / 2);
      c.closePath();
    };
    const disc = (x: number, y: number, r: number) => { c.moveTo(X(x) + r * u, Y(y)); c.arc(X(x), Y(y), r * u, 0, TAU); };
    const box = (x0: number, y0: number, x1: number, y1: number) => { c.rect(X(x0), Y(y1), (x1 - x0) * u, (y1 - y0) * u); };
    const parts = () => {
      c.beginPath();
      /* the throne: seat, legs, a back with a knob */
      box(-0.2, 0.4, 0.27, 0.46); box(-0.17, 0, -0.12, 0.4); box(0.18, 0, 0.23, 0.4); box(0.22, 0.46, 0.27, 1.12); disc(0.245, 1.16, 0.045);
      /* head, the nose in profile, a knot of hair */
      disc(-0.03, 1.0, 0.135); disc(0.1, 1.06, 0.05);
      c.moveTo(X(-0.15), Y(1.04)); c.lineTo(X(-0.205), Y(0.975)); c.lineTo(X(-0.14), Y(0.94)); c.closePath();
      /* the body, leaning to the glass */
      c.moveTo(X(-0.09), Y(0.9)); c.quadraticCurveTo(X(-0.21), Y(0.72), X(-0.15), Y(0.47)); c.lineTo(X(0.15), Y(0.45)); c.quadraticCurveTo(X(0.21), Y(0.7), X(0.06), Y(0.9)); c.closePath();
      /* legs hanging from the seat, too short to reach the floor */
      limb(0.02, 0.52, -0.33, 0.5, 0.075); limb(-0.34, 0.5, -0.38, 0.2, 0.055); limb(-0.38, 0.17, -0.47, 0.15, 0.04);
      limb(-0.24, 0.47, -0.26, 0.18, 0.05); limb(-0.26, 0.15, -0.35, 0.13, 0.038);
      /* the arm out to the mirror */
      limb(-0.06, 0.83, -0.24, 0.68, 0.047); limb(-0.24, 0.68, -0.42, 0.8, 0.04); disc(-0.44, 0.81, 0.047);
    };
    c.lineJoin = 'round';
    parts(); c.strokeStyle = 'rgba(255,230,180,0.95)'; c.lineWidth = 2.2; c.stroke();
    c.globalCompositeOperation = 'destination-out'; parts(); c.fillStyle = '#000'; c.fill('nonzero');
    c.globalCompositeOperation = 'source-over'; parts(); c.fillStyle = 'rgba(206,140,78,0.42)'; c.fill('nonzero');
    return { cv, ox, floor, w, h, k };
  });
}

export function drawChild(S: Sky) {
  const { c, W, H, P } = S;
  const on = smooth(seg(P.mirror, 0.2, 0.7));
  if (on <= 0.01 || !(W > 0 && H > 0)) return;
  const lede = para('mirrored', 0);
  let p = smooth(come(memo('dt-looks', () => phrase(lede, 'The child looks')) || lede, 0.85, 0.55));
  if (reduce) p = p > 0 ? 1 : 0;
  if (p <= 0.01) return;
  const at = childAt(S), F = figure(at.u);
  if (!F) return;
  const a = on * p * (S.cap < 1 ? 0.5 : 0.92), x0 = at.x - F.ox, y0 = at.y - F.floor;
  c.save();
  c.globalCompositeOperation = 'source-over';
  c.globalAlpha = a;
  c.drawImage(F.cv, x0, y0, F.w, F.h);
  /* the reflection: the same figure upside down in the water, cut three by four, the pieces leaving one another */
  const sep = smooth(come(memo('dt-studying', () => phrase(lede, 'While he is studying')) || lede, 0.7, 0.12)), t = reduce ? 0 : S.t;
  const cols = 3, rows = 4, pw = F.w / cols, ph = F.h / rows, squash = 0.55;
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      const n = j * cols + i, cxp = (i + 0.5) * pw, cyp = (j + 0.5) * ph;
      /* how far this piece stands above the floor is how far it lies below the horizon */
      const up = F.floor - cyp, dx0 = cxp - F.ox;
      const dirx = dx0 / (F.w * 0.5), diry = (up - F.h * 0.45) / (F.h * 0.5);
      const drift = sep * at.u * (0.16 + 0.3 * hash(n * 3.3));
      const px = at.x + dx0 + dirx * drift + Math.sin(t * 0.6 + n * 1.7) * 1.6 * (0.3 + sep);
      const py = at.y + 3 + up * squash + diry * drift * squash + (sep * at.u * 0.12 * j) / rows;
      c.save();
      c.translate(px, py);
      c.rotate((hash(n * 9.1) - 0.5) * 0.7 * sep);
      c.scale(1, -squash);
      c.globalAlpha = a * (0.5 - 0.18 * sep);
      c.drawImage(F.cv, i * pw * F.k, j * ph * F.k, pw * F.k, ph * F.k, -pw / 2, -ph / 2, pw, ph);
      c.restore();
    }
  }
  c.restore();
}

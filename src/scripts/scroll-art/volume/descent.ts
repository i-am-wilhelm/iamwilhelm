/**
 * Equal Volume: the descent. While the lantern is lit the reader is
 * going down through rock: beds of it slide up the screen as the page is
 * scrolled, each a little out of level, jointed here and there. Under
 * them all is one bed that is level. It comes up to the floor line and
 * stops there as the line that names the floor arrives.
 *
 * The lantern overlay is the page's; this only draws what its light
 * falls on.
 */
import { cache, clamp01, hash, noise, reduce } from '../kit';

let lamp: Element | null = null, floorLine: Element | null = null, looked = false;
let lit = 0, seen = 0;

export function drawDescent(c: CanvasRenderingContext2D, o: { W: number; H: number; fy: number; floor: number }) {
  if (!looked && typeof document !== 'undefined') {
    looked = true;
    lamp = document.getElementById('lantern');
    floorLine = document.querySelector('[data-fx="floor"]');
  }
  const now = typeof performance !== 'undefined' ? performance.now() : 0;
  const dt = Math.min(0.05, Math.max(0, (now - seen) / 1000)); seen = now;
  const want = lamp && lamp.classList.contains('on') ? 1 : 0;
  lit = reduce ? want : lit + (want - lit) * (1 - Math.pow(0.05, dt));
  if (lit <= 0.01 || !floorLine) return;
  const { W, H, fy } = o;
  if (!(W > 0 && H > 0) || !isFinite(fy)) return;
  /* how far there is still to go: the floor's own line, on its way up to where it lands */
  const top = floorLine.getBoundingClientRect().top;
  const off = Math.max(0, top - H * 0.8) * 0.55;
  const yb = Math.round((fy + off) * 2) / 2, land = clamp01(o.floor), glow = lit;
  /* the rock moves only when the page is scrolled: painted then, and kept between */
  cache(c, 'ev-strata', `${Math.round(W)}x${Math.round(H)}|${yb}|${Math.round(glow * 24)}|${Math.round(land * 12)}`, [0, 0, W, H], (c2) => paint(c2, W, H, yb, glow, land));
}

function paint(c: CanvasRenderingContext2D, W: number, H: number, yb: number, lit: number, land: number) {
  const gap = Math.max(54, H * 0.085), step = Math.max(18, W / 56);
  const bed = (i: number, x: number) => yb - i * gap + (noise(x * 0.0052 + i * 7.3) - 0.5) * gap * 0.62 + (x / W - 0.5) * gap * 0.7 * (hash(i * 1.7) - 0.5);
  c.save();
  c.lineJoin = 'round'; c.lineCap = 'round';
  const i0 = Math.max(1, Math.ceil((yb - H - gap) / gap)), i1 = Math.floor((yb + gap) / gap);
  for (let i = i0; i <= i1; i++) {
    const heavy = i % 3 === 0;
    c.beginPath();
    for (let x = -step; x <= W + step; x += step) x < 0 ? c.moveTo(x, bed(i, x)) : c.lineTo(x, bed(i, x));
    c.strokeStyle = `rgba(160,154,172,${((heavy ? 0.36 : 0.2 + 0.1 * hash(i * 3.1)) * lit).toFixed(3)})`; c.lineWidth = heavy ? 1.6 : 1; c.stroke();
    /* joints: short breaks that run from this bed toward the one above */
    c.beginPath();
    for (let k = 0; k < 4; k++) {
      const x = W * hash(i * 9.7 + k * 3.3), y = bed(i, x), up = gap * (0.3 + 0.5 * hash(i * 2.1 + k));
      c.moveTo(x, y); c.lineTo(x + (hash(i + k * 5.1) - 0.5) * 14, Math.max(y - up, bed(i + 1, x)));
    }
    c.strokeStyle = `rgba(160,154,172,${(0.14 * lit).toFixed(3)})`; c.lineWidth = 1; c.stroke();
  }
  /* bedrock: dead level, with nothing under it but more of itself */
  if (yb < H + 4) {
    c.fillStyle = `rgba(30,28,36,${(0.55 * lit).toFixed(3)})`; c.fillRect(0, yb, W, Math.max(0, H - yb));
    c.strokeStyle = `rgba(196,188,180,${((0.42 - 0.2 * land) * lit).toFixed(3)})`; c.lineWidth = 1.6;
    c.beginPath(); c.moveTo(0, yb); c.lineTo(W, yb); c.stroke();
    c.strokeStyle = `rgba(160,154,172,${(0.16 * lit).toFixed(3)})`; c.lineWidth = 1;
    c.beginPath();
    for (let r = 1; r <= 4; r++) {
      const y = yb + r * r * 5 + 3;
      if (y > H) break;
      for (let k = 0; k < 5; k++) { const x = W * hash(r * 4.1 + k * 2.9), len = W * (0.08 + 0.16 * hash(r + k * 7.7)); c.moveTo(x, y); c.lineTo(Math.min(W, x + len), y); }
    }
    c.stroke();
  }
  c.restore();
}

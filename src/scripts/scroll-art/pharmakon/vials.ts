/**
 * PHARMAKON: the two vials. Small glass vials, one of venom and one of
 * antidote, stand stoppered either side of the censer while the page is
 * dropping. And no drop falls from empty air any more: wherever one
 * starts, a vial is there, tipped over to let it go, and righted and gone
 * once the ring is on the water.
 */
import { clamp01, reduce, seg, smooth } from '../kit';
import { censerAt, GOLD, rgba, VENOM } from './nave';
import type { Nave } from './nave';

type Drop = { x: number; y0: number; t0: number; kind: number };

/** A vial hung from the middle of its mouth at (x, y), `h` long, turned by `ang`. */
function vial(c: CanvasRenderingContext2D, x: number, y: number, h: number, ang: number, col: number[], a: number, cork: boolean) {
  if (a <= 0.01 || !(h > 2)) return;
  const nw = h * 0.085, bw = h * 0.2;
  const body = () => {
    c.beginPath();
    c.moveTo(-nw, 0); c.lineTo(-nw, h * 0.26); c.quadraticCurveTo(-bw, h * 0.3, -bw, h * 0.44); c.lineTo(-bw, h * 0.84);
    c.quadraticCurveTo(-bw, h, 0, h); c.quadraticCurveTo(bw, h, bw, h * 0.84); c.lineTo(bw, h * 0.44); c.quadraticCurveTo(bw, h * 0.3, nw, h * 0.26); c.lineTo(nw, 0);
  };
  c.save();
  c.translate(x, y); c.rotate(ang);
  c.lineCap = 'round'; c.lineJoin = 'round';
  /* what is in it keeps its level, whichever way the glass is turned */
  c.save();
  body(); c.clip();
  c.fillStyle = rgba([226, 232, 246], 0.07 * a); c.fillRect(-h, -h, h * 2, h * 3);
  c.rotate(-ang);
  const level = Math.cos(ang) * h * 0.52;
  c.fillStyle = rgba(col, 0.62 * a); c.fillRect(-h * 1.5, level, h * 3, h * 3);
  c.fillStyle = rgba([255, 255, 255], 0.3 * a); c.fillRect(-h * 1.5, level, h * 3, 1);
  c.restore();
  /* the glass: its outline, a lip, and one long light down the shoulder */
  body();
  c.strokeStyle = rgba([232, 236, 250], 0.75 * a); c.lineWidth = 1; c.stroke();
  c.beginPath(); c.moveTo(-nw * 1.6, 0); c.lineTo(nw * 1.6, 0); c.stroke();
  c.strokeStyle = rgba([255, 255, 255], 0.5 * a);
  c.beginPath(); c.moveTo(-bw * 0.62, h * 0.46); c.lineTo(-bw * 0.62, h * 0.78); c.stroke();
  if (cork) { c.fillStyle = rgba([150, 116, 84], 0.9 * a); c.fillRect(-nw * 0.9, -h * 0.1, nw * 1.8, h * 0.13); }
  c.restore();
}

/** `tms` is the page's clock, the one the drops are timed on. */
export function drawVials(N: Nave, drops: Drop[], tms: number) {
  const { c } = N, at = censerAt(N), h = N.slim ? 24 : 32;
  /* the pair at rest */
  const rest = Math.min(N.cap, 0.9) * clamp01(N.drops);
  if (rest > 0.01) {
    const off = N.slim ? 38 : 62;
    for (const [side, col] of [[-1, VENOM], [1, GOLD]] as [number, number[]][]) {
      const x = at.x + side * off, y = N.py - 3 - h;
      const g = c.createRadialGradient(x, y + h * 0.7, 0, x, y + h * 0.7, h * 0.9);
      g.addColorStop(0, rgba(col, 0.22 * rest)); g.addColorStop(1, rgba(col, 0));
      c.fillStyle = g; c.fillRect(x - h, y - h * 0.2, h * 2, h * 1.8);
      vial(c, x, y, h, 0, col, rest, true);
    }
  }
  /* the one that is tipped */
  for (const d of drops) {
    const age = (tms - d.t0) / 2200;
    if (age < 0 || age > 0.64) continue;
    const tilt = reduce ? 1 : smooth(seg(age, 0, 0.05)) * (1 - smooth(seg(age, 0.32, 0.52)));
    const a = Math.min(N.cap, 0.95) * seg(age, 0, 0.03) * (1 - seg(age, 0.46, 0.64));
    vial(c, d.x, d.y0 - 3, h, (d.kind ? 1 : -1) * 2.05 * tilt, d.kind ? GOLD : VENOM, a, false);
  }
}

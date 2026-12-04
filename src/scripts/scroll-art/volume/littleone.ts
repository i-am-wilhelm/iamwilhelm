/**
 * Equal Volume: the little one. A child in silhouette: a head large for
 * the body, narrow shoulders, a short tunic, and one arm held out with
 * the lantern hanging from the hand.
 */
import { TAU, reduce, rpos } from '../kit';

export function drawLittleOne(c: CanvasRenderingContext2D, x: number, y: number, h: number, a: number, t: number, tight: boolean) {
  if (!(a > 0.01) || !(h > 4) || !isFinite(x + y)) return;
  const r = h * 0.165, top = y - h, sh = top + r * 2 + h * 0.045;
  c.save();
  c.globalAlpha = Math.min(1, a);
  c.lineCap = 'round'; c.lineJoin = 'round';
  c.fillStyle = '#d9d2c3'; c.strokeStyle = '#d9d2c3';
  /* the head, and a neck under it */
  c.beginPath(); c.arc(x, top + r, rpos(r), 0, TAU); c.fill();
  c.fillRect(x - h * 0.035, top + r * 1.8, h * 0.07, h * 0.08);
  /* shoulders and tunic */
  c.beginPath();
  c.moveTo(x - h * 0.145, sh + h * 0.03);
  c.quadraticCurveTo(x - h * 0.14, sh, x - h * 0.07, sh);
  c.lineTo(x + h * 0.07, sh);
  c.quadraticCurveTo(x + h * 0.14, sh, x + h * 0.145, sh + h * 0.03);
  c.lineTo(x + h * 0.2, y - h * 0.2);
  c.lineTo(x - h * 0.2, y - h * 0.2);
  c.closePath(); c.fill();
  /* legs, feet */
  c.lineWidth = Math.max(1.6, h * 0.07);
  c.beginPath();
  c.moveTo(x - h * 0.075, y - h * 0.21); c.lineTo(x - h * 0.075, y - h * 0.02); c.lineTo(x - h * 0.02, y - h * 0.02);
  c.moveTo(x + h * 0.075, y - h * 0.21); c.lineTo(x + h * 0.075, y - h * 0.02); c.lineTo(x + h * 0.13, y - h * 0.02);
  c.stroke();
  /* one arm hangs; the other is held out, and the hand is closed on the lantern's ring */
  const hx = x + h * 0.33, hy = y - h * 0.5;
  c.lineWidth = Math.max(1.5, h * 0.06);
  c.beginPath();
  c.moveTo(x - h * 0.13, sh + h * 0.05); c.lineTo(x - h * 0.19, y - h * 0.34);
  c.moveTo(x + h * 0.13, sh + h * 0.05); c.lineTo(x + h * 0.25, y - h * 0.44); c.lineTo(hx, hy);
  c.stroke();
  c.beginPath(); c.arc(hx, hy, rpos(h * 0.04), 0, TAU); c.fill();
  /* the lantern: a ring, a cap, a cage, and the light in it */
  const lw = h * 0.1, lh = h * 0.15, ly = hy + h * 0.07;
  const flick = reduce ? 1 : 1 + 0.06 * Math.sin(t * 7.3) + 0.04 * Math.sin(t * 12.1);
  const gr = rpos(h * 0.46 * flick), peak = tight ? 0.5 : 0.8;
  const glow = c.createRadialGradient(hx, ly + lh * 0.5, 0, hx, ly + lh * 0.5, gr || 1);
  glow.addColorStop(0, `rgba(226,180,84,${peak})`); glow.addColorStop(0.35, `rgba(212,168,75,${peak * 0.4})`); glow.addColorStop(1, 'rgba(212,168,75,0)');
  c.fillStyle = glow; c.beginPath(); c.arc(hx, ly + lh * 0.5, gr, 0, TAU); c.fill();
  c.strokeStyle = '#b89a5a'; c.lineWidth = Math.max(1, h * 0.022);
  c.beginPath();
  c.moveTo(hx, hy + h * 0.03); c.lineTo(hx, ly);
  c.moveTo(hx - lw * 0.6, ly); c.lineTo(hx + lw * 0.6, ly);
  c.rect(hx - lw / 2, ly, lw, lh);
  c.moveTo(hx - lw * 0.65, ly + lh); c.lineTo(hx + lw * 0.65, ly + lh);
  c.stroke();
  c.fillStyle = 'rgba(255,236,180,.95)';
  c.beginPath(); c.moveTo(hx, ly + lh * 0.18); c.quadraticCurveTo(hx + lw * 0.34, ly + lh * 0.7, hx, ly + lh * 0.88); c.quadraticCurveTo(hx - lw * 0.34, ly + lh * 0.7, hx, ly + lh * 0.18); c.fill();
  c.restore();
}

/**
 * The Only Sighted One: the massif. A dark mass with its beds showing as
 * strata, snow lying above a line, ribs running down from the peaks, and
 * at dawn a rim of light on every edge that faces east.
 */
import { clamp01, hash, lerp } from '../kit';
import { cliffPath, layer, mixc, rgba } from './scene';
import type { Scene } from './scene';

/** The rock only changes with the light, so it is repainted when the light has moved a step and not every frame. */
export function drawMassif(S: Scene) { layer(S, 'massif', String(Math.round(S.d * 80)), paint); }

function paint(S: Scene) {
  const { c, W, H, d, dc } = S;
  const rock = mixc([3, 4, 8], [20, 22, 30], d * 0.55);
  c.fillStyle = rgba(rock[0], rock[1], rock[2], 1);
  cliffPath(S); c.fill();

  c.save();
  cliffPath(S); c.clip();
  const x0 = S.cliff[0][0], top = Math.min(...S.cliff.map((p) => p[1]));

  /* snow: everything above a ragged line, moonlit by night and warm at dawn */
  const snowY = lerp(top, H, S.tight ? 0.2 : 0.17);
  const snow = mixc([120, 132, 160], [236, 206, 176], dc);
  c.beginPath(); c.moveTo(x0, 0);
  for (let x = x0; x <= W + 12; x += 12) {
    const k = hash(Math.round(x / 12) * 1.7);
    c.lineTo(x, snowY + (k - 0.5) * H * 0.05 + Math.sin(x * 0.021) * H * 0.02);
  }
  c.lineTo(W + 12, 0); c.closePath();
  c.fillStyle = rgba(snow[0], snow[1], snow[2], (0.1 + 0.16 * d) * (S.tight ? 0.8 : 1)); c.fill();

  /* strata: the beds of the rock, dipping to the right, each a little broken */
  const beds = S.tight ? 9 : 14;
  c.lineWidth = 1;
  for (let i = 0; i < beds; i++) {
    const y = lerp(top + H * 0.08, H * 0.98, (i + 0.5) / beds) + (hash(i * 3.3) - 0.5) * H * 0.02;
    const a = (0.07 + 0.09 * hash(i * 5.1)) * (0.7 + 0.6 * d);
    c.strokeStyle = rgba(150, 156, 176, a);
    c.beginPath();
    let pen = false;
    for (let x = x0; x <= W + 10; x += 10) {
      const yy = y + (x - x0) * 0.11 + Math.sin(x * 0.013 + i * 1.9) * 5;
      if (hash(i * 11.1 + Math.round(x / 50)) < 0.14) { pen = false; continue; }
      if (pen) c.lineTo(x, yy); else { c.moveTo(x, yy); pen = true; }
    }
    c.stroke();
  }

  /* ribs: arêtes falling from each peak down the face */
  for (let i = 2; i < S.cliff.length - 1; i++) {
    const [px, py] = S.cliff[i], prev = S.cliff[i - 1], next = S.cliff[i + 1];
    if (!(py < prev[1] && py <= next[1])) continue;
    if (Math.abs(px - S.fx) < S.u * 1.2) continue;
    const len = (H - py) * (0.3 + 0.35 * hash(i * 2.9));
    const gr = c.createLinearGradient(px, py, px, py + len);
    gr.addColorStop(0, rgba(226, 150, 86, (0.1 + 0.4 * dc) * S.cap)); gr.addColorStop(1, rgba(226, 150, 86, 0));
    c.strokeStyle = gr; c.lineWidth = 1.1;
    c.beginPath(); c.moveTo(px, py);
    c.quadraticCurveTo(px + len * 0.1, py + len * 0.5, px + len * (0.28 + 0.2 * hash(i)), py + len);
    c.stroke();
  }
  c.restore();

  /* the dawn rim: brightest on the edges that face the east, a breath of it everywhere */
  for (let i = 1; i < S.cliff.length; i++) {
    const a = S.cliff[i - 1], b = S.cliff[i];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const east = clamp01((a[1] - b[1]) / len * 0.9 + 0.25);
    const al = (0.1 + 0.2 * d + 0.62 * dc * east) * (S.tight ? 0.75 : 1);
    c.strokeStyle = rgba(lerp(150, 240, dc), lerp(140, 168, dc), lerp(150, 96, dc), al);
    c.lineWidth = 1 + 1.3 * dc * east;
    c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke();
  }
}

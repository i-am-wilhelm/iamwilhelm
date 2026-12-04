/**
 * The Keeper and the Flame: the sea. A horizon that can be seen; a slow
 * swell, its crests closer together toward the horizon; and foam along
 * the foot of the headland, where the land gives up its argument.
 *
 * The swell is slow, so it is painted twelve times a second into a canvas
 * of its own and laid down from there.
 */
import { cache, hash, lerp, reduce } from '../kit';
import { mix, rgba, shoreX } from './scene';
import type { RGB, Scene } from './scene';

export function drawSea(K: Scene) {
  const { c, W, H, hz } = K;
  if (!(W > 0 && H > hz)) return;
  const pose = reduce ? 0 : Math.floor(K.t * 12);
  cache(c, 'kf-sea', `${Math.round(W)}x${Math.round(H)}|${pose}|${Math.round(K.d * 24)}|${Math.round(K.red * 8)}`, [0, hz - 3, W, H - hz + 3], (c2) => paint(c2, K, pose / 12));
}

function paint(c: CanvasRenderingContext2D, K: Scene, t: number) {
  const { W, H, hz, d } = K, span = H - hz, shore = shoreX(K, hz);
  const ink: RGB = mix(mix([132, 152, 190], [170, 120, 120], K.red * 0.3), [60, 66, 76], d);
  c.save();
  c.lineCap = 'round'; c.lineJoin = 'round';
  /* the horizon: a pale line, and the water just under it a shade lighter than the rest */
  c.fillStyle = rgba(ink, 0.1 + 0.06 * d); c.fillRect(0, hz, shore, 3);
  c.strokeStyle = rgba(mix([170, 188, 220], [255, 226, 190], d), 0.34 + 0.3 * d); c.lineWidth = 1;
  c.beginPath(); c.moveTo(0, hz + 0.5); c.lineTo(shore, hz + 0.5); c.stroke();
  /* the swell: rows of long low crests, each row drifting at its own pace */
  const rows = 9;
  for (let i = 0; i < rows; i++) {
    const f = (i + 0.6) / rows, y = hz + span * Math.pow(f, 1.7), edge = shoreX(K, y) - 6;
    const amp = 1 + 4.5 * f, len = W * (0.1 + 0.22 * f), gap = len * (1.5 + hash(i * 3.1)), drift = t * (4 + 14 * f) * (i % 2 ? 1 : 0.7);
    c.beginPath();
    for (let x0 = -len + ((drift + hash(i * 7.7) * gap) % gap); x0 < edge; x0 += gap) {
      const x1 = Math.min(edge, x0 + len * (0.7 + 0.5 * hash(i * 2.3 + Math.floor((x0 - drift) / gap))));
      if (x1 - x0 < 8) continue;
      for (let k = 0; k <= 8; k++) {
        const u = k / 8, x = lerp(x0, x1, u), yy = y - Math.sin(Math.PI * u) * amp + Math.sin(u * 9 + t * 0.8 + i) * amp * 0.16;
        k ? c.lineTo(x, yy) : c.moveTo(x, yy);
      }
    }
    c.strokeStyle = rgba(ink, (0.12 + 0.2 * f) * (1 + 0.4 * d)); c.lineWidth = 1 + 0.5 * f; c.stroke();
  }
  /* foam: a white line that works in and out along the foot of the headland, broken where the water has drawn back */
  const foam: RGB = mix([226, 236, 248], [250, 248, 240], d), beat = Math.floor(t * 0.5);
  const lap = (out: number, phase: number, cut: number) => {
    let pen = false;
    c.beginPath();
    for (let i = 0; i <= 96; i++) {
      const u = i / 96, y = lerp(hz + 15, H, u);
      if (Math.sin(u * 37 + phase + beat * 1.3) + Math.sin(u * 13.7 + phase * 2.1) < cut) { pen = false; continue; }
      const x = shoreX(K, y) - out - 3 * (0.5 + 0.5 * Math.sin(t * 0.9 + u * 21 + phase)) - 2.2 * hash(i * 1.7 + phase);
      pen ? c.lineTo(x, y) : c.moveTo(x, y); pen = true;
    }
  };
  lap(1.5, 0, -0.75); c.strokeStyle = rgba(foam, K.tight ? 0.44 : 0.52); c.lineWidth = 1.4; c.stroke();
  lap(8, 2.4, 0.1); c.strokeStyle = rgba(foam, 0.2); c.lineWidth = 1; c.stroke();
  /* and a few flecks of it afloat, just off the rocks */
  c.beginPath();
  for (let i = 0; i < 16; i++) {
    const y = lerp(hz + 18, H, hash(i * 4.9)), x = shoreX(K, y) - 12 - 26 * hash(i * 2.3) - 3 * Math.sin(t * 0.7 + i), w = 3 + 5 * hash(i * 6.1);
    c.moveTo(x - w, y); c.quadraticCurveTo(x - w * 0.4, y - 1.8, x, y);
  }
  c.strokeStyle = rgba(foam, 0.26); c.lineWidth = 1; c.stroke();
  c.restore();
}

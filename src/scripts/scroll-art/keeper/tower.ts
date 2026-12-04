/**
 * The Keeper and the Flame: the tower. A tapered shaft with a door at
 * its foot and a few lit slits up its height; a gallery with a rail; and
 * a lantern room, glazed, under a cap. The lantern stays exactly where
 * the page's beam begins.
 *
 * It goes down in two parts. The masonry goes under the flame. The
 * glazing bars, the rail and the cap go over it, so they stand dark
 * against the glow.
 */
import { cache } from '../kit';
import { mix, rgba } from './scene';
import type { RGB, Scene } from './scene';

const stone = (K: Scene): RGB => mix([3, 4, 7], [52, 46, 42], K.d);
/** The tower is drawn a little stouter than its old stand-in, so a phone can show a door. */
const unit = (K: Scene) => Math.max(13, K.tw);
const keyOf = (K: Scene) => `${Math.round(K.W)}x${Math.round(K.H)}|${Math.round(K.d * 30)}`;
const box = (K: Scene): [number, number, number, number] => { const s = unit(K); return [K.lx - s * 1.6, K.ly - s * 2.6, s * 3.2, K.hz + 10 - (K.ly - s * 2.6)]; };

export function drawTower(K: Scene) {
  if (!(K.W > 0 && K.H > 0)) return;
  cache(K.c, 'kf-tower', keyOf(K) + (K.tight ? 't' : 'w'), box(K), (c) => {
    const { lx, ly, hz, d } = K, s = unit(K), col = stone(K), base = hz + 6, top = ly + 12;
    c.save();
    c.lineJoin = 'round'; c.lineCap = 'round';
    /* the shaft */
    c.fillStyle = rgba(col, 1);
    c.beginPath(); c.moveTo(lx - s * 0.72, base); c.lineTo(lx + s * 0.72, base); c.lineTo(lx + s * 0.44, top); c.lineTo(lx - s * 0.44, top); c.closePath(); c.fill();
    /* its seaward edge, just lit */
    c.strokeStyle = rgba(mix([120, 132, 160], [150, 140, 128], d), 0.3); c.lineWidth = 1;
    c.beginPath(); c.moveTo(lx - s * 0.72, base); c.lineTo(lx - s * 0.44, top); c.stroke();
    /* the gallery deck, on its brackets */
    c.fillStyle = rgba(col, 1);
    c.fillRect(lx - s * 0.95, top - 3, s * 1.9, 4);
    c.beginPath(); c.moveTo(lx - s * 0.95, top + 1); c.lineTo(lx - s * 0.46, top + s * 0.5); c.lineTo(lx - s * 0.44, top + 1); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(lx + s * 0.95, top + 1); c.lineTo(lx + s * 0.46, top + s * 0.5); c.lineTo(lx + s * 0.44, top + 1); c.closePath(); c.fill();
    /* lit from inside: the door, and three slits climbing the stair */
    const lamp = rgba([255, 196, 120], (K.tight ? 0.5 : 0.85) * (1 - d)), dark = rgba([0, 0, 0], 0.5 * d);
    const dw = Math.max(3, s * 0.3), dh = Math.max(6, s * 0.56);
    for (const fill of [lamp, dark]) {
      c.fillStyle = fill;
      c.beginPath(); c.moveTo(lx - dw / 2, base); c.lineTo(lx - dw / 2, base - dh + dw / 2); c.arc(lx, base - dh + dw / 2, dw / 2, Math.PI, 0); c.lineTo(lx + dw / 2, base); c.closePath(); c.fill();
      const sw = Math.max(1.6, s * 0.11), sh = Math.max(3.5, s * 0.3);
      [[-0.16, 0.26], [0.14, 0.5], [-0.08, 0.74]].forEach(([dx, up]) => c.fillRect(lx + dx * s - sw / 2, base + (top - base) * up - sh / 2, sw, sh));
    }
    c.restore();
  });
}

/** Over the flame: the lantern room's glazing, the rail, and the cap. */
export function drawGlazing(K: Scene) {
  if (!(K.W > 0 && K.H > 0)) return;
  cache(K.c, 'kf-glazing', keyOf(K), box(K), (c) => {
    const { lx, ly } = K, s = unit(K), col = stone(K), deck = ly + 9, roof = ly - s * 1.05, hw = s * 0.52;
    c.save();
    c.lineJoin = 'round'; c.lineCap = 'butt';
    c.strokeStyle = rgba(col, 0.96); c.fillStyle = rgba(col, 1);
    /* the lantern room: uprights, a sill, a transom, and the diagonal bars of the upper lights */
    c.lineWidth = Math.max(1, s * 0.07);
    c.beginPath();
    for (const u of [-1, -0.34, 0.34, 1]) { c.moveTo(lx + u * hw, deck); c.lineTo(lx + u * hw, roof); }
    c.moveTo(lx - hw, deck - 1); c.lineTo(lx + hw, deck - 1);
    c.moveTo(lx - hw, (deck + roof) / 2 + s * 0.16); c.lineTo(lx + hw, (deck + roof) / 2 + s * 0.16);
    c.stroke();
    c.lineWidth = Math.max(0.8, s * 0.045);
    c.beginPath();
    c.moveTo(lx - hw, (deck + roof) / 2 + s * 0.16); c.lineTo(lx - hw * 0.34, roof); c.moveTo(lx + hw, (deck + roof) / 2 + s * 0.16); c.lineTo(lx + hw * 0.34, roof);
    c.stroke();
    /* the cap: a low cone, a vent ball, a rod */
    c.beginPath(); c.moveTo(lx - hw * 1.22, roof + 1); c.lineTo(lx - hw * 0.3, roof - s * 0.5); c.lineTo(lx + hw * 0.3, roof - s * 0.5); c.lineTo(lx + hw * 1.22, roof + 1); c.closePath(); c.fill();
    c.beginPath(); c.arc(lx, roof - s * 0.62, Math.max(1.6, s * 0.15), 0, Math.PI * 2); c.fill();
    c.lineWidth = Math.max(1, s * 0.06);
    c.beginPath(); c.moveTo(lx, roof - s * 0.7); c.lineTo(lx, roof - s * 1.12); c.stroke();
    /* the gallery rail: a top rail, a mid rail, balusters */
    const rw = s * 0.95, top = deck - Math.max(6, s * 0.5);
    c.lineWidth = Math.max(1, s * 0.06);
    c.beginPath();
    c.moveTo(lx - rw, top); c.lineTo(lx + rw, top);
    c.moveTo(lx - rw, (top + deck) / 2); c.lineTo(lx + rw, (top + deck) / 2);
    for (let i = 0; i <= 6; i++) { const x = lx - rw + (2 * rw * i) / 6; c.moveTo(x, top); c.lineTo(x, deck + 1); }
    c.stroke();
    c.restore();
  });
}

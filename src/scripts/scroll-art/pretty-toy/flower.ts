/**
 * The Pretty Toy: the flower and its reflection. The kit narcissus stands
 * on the bank and nods out over the pool; the water gives it back upside
 * down, a little short, wavering with the ripple.
 */
import { clamp01, lerp, seg } from '../kit';
import { narcissus, narcissusHead } from '../narcissus';
import type { Scene } from './scene';

export function drawFlower(S: Scene) {
  const { c, t } = S;
  const a = Math.min(0.95 * S.bloom, S.cap) * (1 - S.stone * 0.75);
  const sway = t ? Math.sin(t * 0.6) * 0.035 : 0;
  const opts = { side: -1, nod: 0.6, stem: S.r * 2.7, leaves: 3, sway, p: S.sprout, seed: 3 };

  /* the reflection first, so the plant stands in front of it */
  const ra = a * 0.42 * (1 - S.depth * 0.35);
  if (ra > 0.01) {
    c.save();
    c.beginPath(); c.rect(0, S.wy, S.bankX + S.r * 0.2, S.H - S.wy); c.clip();
    const wob = t ? Math.sin(t * 0.9) * (1.5 + S.ripple * 3) : 0;
    c.translate(wob, S.wy); c.scale(1, -0.9); c.translate(0, -S.wy);
    /* as the reflection becomes a face it keeps its tepals and loses its cup */
    const h = narcissus(c, S.bx, S.by, S.r, { ...opts, a: ra * 0.8, leaves: 0, noHead: true });
    narcissusHead(c, h.x, h.y, S.r, { face: h.face, turn: lerp(0.4, 0.05, S.faceW), a: ra, p: seg(S.sprout, 0.5, 1) * lerp(1, 0.5, S.faceW), seed: 3 });
    c.restore();
  }
  S.head = narcissus(c, S.bx, S.by, S.r, { ...opts, a: clamp01(a) });
}

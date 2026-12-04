/**
 * The Keeper and the Flame: the lens. A Fresnel lens seen face on, round
 * the flame: the bullseye, the rings of refracting prisms about it, and
 * outside those, above and below, the arcs of the reflecting prisms that
 * turn the light that would have gone to the sky. It comes up as the one
 * flame becomes a wheel of suns, and where each ray crosses a ring, the
 * ring catches it.
 */
import { TAU, cache, clamp01, rpos } from '../kit';
import { mix, rgba } from './scene';
import type { Scene } from './scene';

/* One curve cut into six rings of equal depth, as the Seen piece How to Throw a Flame Twenty Miles cuts it:
   a paraboloid's rings end at radii that go as the square root, so they crowd toward the rim. */
const HOOP = 0.62, CUT = (j: number) => HOOP * Math.sqrt(j / 6);
const RINGS = [2, 3, 4, 5].map(CUT), ARCS = [0.68, 0.76, 0.84, 0.92, 1];

export function drawLens(K: Scene) {
  const { c, lx, W, H } = K, a = clamp01(K.wheel) * (1 - K.d), y = K.ly - 3;
  if (a <= 0.02) return;
  const R = Math.max(54, Math.min(150, Math.min(W, H) * 0.15)), cap = K.cap;
  const glass = mix(K.col, [214, 232, 240], 0.55);
  /* the glass and the brass hold still: painted when the lens has come up a step, then kept */
  cache(c, 'kf-lens', `${Math.round(lx)},${Math.round(y)},${Math.round(R)}|${Math.round(a * 24)}|${Math.round(K.red * 6)}`, [lx - R - 6, y - R - 6, R * 2 + 12, R * 2 + 12], (c2) => {
    c2.save();
    c2.lineCap = 'round';
    /* the bullseye */
    c2.fillStyle = rgba(glass, 0.07 * a); c2.beginPath(); c2.arc(lx, y, rpos(R * CUT(1)), 0, TAU); c2.fill();
    c2.strokeStyle = rgba(glass, Math.min(cap, 0.6) * a); c2.lineWidth = 1.2; c2.stroke();
    /* refracting rings: each prism shows as a bright edge and a fainter one just outside it */
    for (const k of RINGS) {
      c2.strokeStyle = rgba(glass, Math.min(cap, 0.46) * a); c2.lineWidth = 1.1;
      c2.beginPath(); c2.arc(lx, y, rpos(R * k), 0, TAU); c2.stroke();
      c2.strokeStyle = rgba(glass, 0.16 * a); c2.lineWidth = 1;
      c2.beginPath(); c2.arc(lx, y, rpos(R * k + Math.max(1.5, R * 0.022)), 0, TAU); c2.stroke();
    }
    /* reflecting prisms: arcs above and below only */
    for (const k of ARCS) {
      c2.strokeStyle = rgba(glass, Math.min(cap, 0.36) * a); c2.lineWidth = 1.1;
      c2.beginPath(); c2.arc(lx, y, rpos(R * k), -Math.PI * 0.82, -Math.PI * 0.18); c2.stroke();
      c2.beginPath(); c2.arc(lx, y, rpos(R * k), Math.PI * 0.18, Math.PI * 0.82); c2.stroke();
    }
    /* the brass that holds the panels: a hoop at the dioptric edge, and four ribs */
    c2.strokeStyle = rgba([196, 156, 96], Math.min(cap, 0.5) * a); c2.lineWidth = 1.6;
    c2.beginPath(); c2.arc(lx, y, rpos(R * HOOP), 0, TAU); c2.stroke();
    c2.beginPath();
    for (const ang of [-Math.PI * 0.82, -Math.PI * 0.18, Math.PI * 0.18, Math.PI * 0.82]) { c2.moveTo(lx + Math.cos(ang) * R * HOOP, y + Math.sin(ang) * R * HOOP); c2.lineTo(lx + Math.cos(ang) * R * 1.02, y + Math.sin(ang) * R * 1.02); }
    c2.stroke();
    c2.restore();
  });
  /* the catch: a point of light where each ray of the wheel crosses each ring */
  const hot = mix(K.col, [255, 255, 255], 0.6), lift = Math.min(cap, 0.95) * a;
  for (let i = 0; i < 12; i++) {
    const ang = K.theta + (i / 12) * TAU, cs = Math.cos(ang), sn = Math.sin(ang), strong = i === 0 ? 1 : 0.6;
    const vertical = Math.abs(sn) > Math.sin(Math.PI * 0.18);
    for (const k of RINGS) { c.fillStyle = rgba(hot, lift * strong); c.fillRect(lx + cs * R * k - 1, y + sn * R * k - 1, 2, 2); }
    if (vertical) for (const k of ARCS) { c.fillStyle = rgba(hot, lift * strong * 0.7); c.fillRect(lx + cs * R * k - 1, y + sn * R * k - 1, 2, 2); }
  }
}

/**
 * The Pretty Toy: what the flower stands on, and what stands in for it.
 *
 *   drawBulb     the bulb in its tunic and the roots under it, in the soil
 *                below the waterline, shown as the page sinks
 *   drawFissure  the ground opening from the foot of the stem
 *   drawFaces    the reflection ceasing to be the flower's: a girl's face,
 *                then the twin sister's
 *   drawMarble   the boy as a statue bent over the pool, and still there in
 *                the dark water at the bottom of the page
 */
import { clamp01, fillOf, halo, hash, lerp, line, seg, smooth, stroke } from '../kit';
import { mirrorY } from './scene';
import type { Scene } from './scene';

const TUNIC = '214,178,120', ROOT = '233,227,212', PETAL = '241,232,194', MARBLE = '226,226,220', CUP = '227,154,60';

/* ---------------- the bulb ---------------- */
export function drawBulb(S: Scene) {
  const { c, t } = S;
  const p = seg(S.depth, 0.24, 0.62);
  if (p <= 0) return;
  const a = S.cap * 0.9;
  const R = Math.max(13, S.r * 0.62);
  const x = S.bx, y0 = S.by, cy = y0 + R * 1.7;
  /* the neck comes down from the stem's foot and swells into the bulb */
  const left = line().M(x - R * 0.14, y0).C(x - R * 0.2, y0 + R * 0.7, x - R * 1.05, cy - R * 0.5, x - R * 0.95, cy + R * 0.25).C(x - R * 0.85, cy + R * 0.85, x - R * 0.3, cy + R * 0.95, x, cy + R * 0.95);
  const right = line().M(x + R * 0.14, y0).C(x + R * 0.2, y0 + R * 0.7, x + R * 1.05, cy - R * 0.5, x + R * 0.95, cy + R * 0.25).C(x + R * 0.85, cy + R * 0.85, x + R * 0.3, cy + R * 0.95, x, cy + R * 0.95);
  halo(c, x, cy, R * 2.6, TUNIC, 0.1 * a * p);
  const bp = seg(p, 0, 0.55);
  stroke(c, left, bp, { rgb: TUNIC, w: 1.3, a, glow: 1 });
  stroke(c, right, bp, { rgb: TUNIC, w: 1.3, a, glow: 1 });
  /* the tunic: papery skins, lines running neck to base */
  for (let i = -1; i <= 1; i++) {
    stroke(c, line().M(x + i * R * 0.05, y0 + R * 0.5).C(x + i * R * 0.62, cy - R * 0.5, x + i * R * 0.56, cy + R * 0.5, x + i * R * 0.12, cy + R * 0.92), seg(p, 0.3, 0.7), { rgb: TUNIC, w: 0.8, a: a * 0.5, glow: 0 });
  }
  /* the basal plate, then the roots feeling down from it */
  stroke(c, line().M(x - R * 0.36, cy + R * 0.9).Q(x, cy + R * 1.06, x + R * 0.36, cy + R * 0.9), seg(p, 0.4, 0.7), { rgb: TUNIC, w: 1.1, a: a * 0.8, glow: 0.4 });
  const n = S.tight ? 8 : 12;
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / n - 0.5, len = R * (1.8 + hash(i * 3.7) * 2.4), rp = seg(p, 0.45 + hash(i) * 0.2, 1);
    if (rp <= 0) continue;
    const sx = x + u * R * 0.66, sy = cy + R * 0.95;
    const drift = t ? Math.sin(t * 0.5 + i) * 1.5 : 0;
    const root = line().M(sx, sy).C(sx + u * R * 1.2, sy + len * 0.3, sx + u * R * 2.6 + (hash(i * 9) - 0.5) * R + drift, sy + len * 0.62, sx + u * R * 3.2 + (hash(i * 5) - 0.5) * R * 1.4, sy + len);
    stroke(c, root, rp, { rgb: ROOT, w: 0.9, a: a * (0.34 + hash(i * 2) * 0.3), glow: 0.4 });
  }
}

/* ---------------- the ground opening ---------------- */
export function drawFissure(S: Scene, p: number) {
  if (p <= 0) return;
  const { c, t } = S;
  const a = S.cap * (0.5 + 0.5 * (1 - seg(S.depth, 0.3, 0.6)));
  const x = S.bx - S.r0 * 0.3, y = S.by + 1;
  const reachDown = Math.max(70, S.H * 0.3), run = Math.max(50, S.r * 1.4);
  /* one main break down through the soil, and cracks running off along the ground and off the break */
  const breaks: { ln: ReturnType<typeof line>; from: number; w: number }[] = [];
  const jag = (x0: number, y0: number, dx: number, dy: number, steps: number, seed: number) => {
    const ln = line().M(x0, y0);
    let px = x0, py = y0;
    for (let i = 1; i <= steps; i++) {
      px += dx / steps + (hash(seed + i * 3.1) - 0.5) * Math.abs(dy + dx) * 0.16;
      py += dy / steps + (hash(seed + i * 7.7) - 0.5) * Math.abs(dx) * 0.12;
      ln.L(px, py);
    }
    return ln;
  };
  breaks.push({ ln: jag(x, y, -reachDown * 0.22, reachDown, 9, 1), from: 0, w: 1.6 });
  breaks.push({ ln: jag(x, y, -run, 3, 6, 20), from: 0.05, w: 1.1 });
  breaks.push({ ln: jag(x, y, run * 0.9, -2, 6, 40), from: 0.1, w: 1.1 });
  const main = breaks[0].ln;
  for (let i = 0; i < 4; i++) {
    const [mx, my] = main.at(0.2 + i * 0.2);
    breaks.push({ ln: jag(mx, my, (i % 2 ? 1 : -1) * run * (0.5 + hash(i) * 0.4), reachDown * 0.12, 4, 60 + i * 9), from: 0.3 + i * 0.12, w: 0.9 });
  }
  /* light from below, in the break */
  const glowP = seg(p, 0.3, 1), pulse = t ? 0.8 + 0.2 * Math.sin(t * 1.4) : 1;
  const [gx, gy] = main.at(0.5);
  halo(c, gx, gy, reachDown * 0.7, CUP, 0.1 * a * glowP * pulse);
  for (const b of breaks) {
    const bp = seg(p, b.from, b.from + 0.5);
    stroke(c, b.ln, bp, { rgb: '7,9,13', w: b.w * 3.4, a: 0.85 * a, glow: 0 });
    stroke(c, b.ln, bp, { rgb: CUP, w: b.w * 0.7, a: 0.75 * a, glow: 1.3 });
  }
}

/* ---------------- the faces in the water ---------------- */
function face(c: CanvasRenderingContext2D, x: number, y: number, r: number, p: number, a: number, sister: boolean) {
  if (p <= 0 || a <= 0.003) return;
  const ink = { rgb: PETAL, w: Math.max(0.9, r / 30), a, glow: 0.8 };
  const L = (ax: number, ay: number) => [x + ax * r, y + ay * r] as const;
  /* cheek and jaw, one stroke round from temple to temple */
  const jaw = line().M(...L(-0.6, -0.3)).C(...L(-0.66, 0.42), ...L(-0.34, 0.98), ...L(0, 1.0)).C(...L(0.34, 0.98), ...L(0.66, 0.42), ...L(0.6, -0.3));
  stroke(c, jaw, seg(p, 0, 0.4), ink);
  /* brow running into the nose, the way a vase painter makes it one line */
  stroke(c, line().M(...L(-0.42, -0.1)).Q(...L(-0.2, -0.24), ...L(-0.05, -0.1)).L(...L(-0.07, 0.36)).Q(...L(0, 0.46), ...L(0.1, 0.38)), seg(p, 0.3, 0.6), ink);
  stroke(c, line().M(...L(0.1, -0.12)).Q(...L(0.26, -0.24), ...L(0.44, -0.1)), seg(p, 0.4, 0.62), ink);
  /* eyes lowered: two lids */
  stroke(c, line().M(...L(-0.38, 0.06)).Q(...L(-0.26, 0.15), ...L(-0.14, 0.06)), seg(p, 0.5, 0.7), ink);
  stroke(c, line().M(...L(0.14, 0.06)).Q(...L(0.27, 0.15), ...L(0.4, 0.06)), seg(p, 0.55, 0.74), ink);
  /* the mouth, closed */
  stroke(c, line().M(...L(-0.14, 0.64)).Q(...L(0, 0.7), ...L(0.15, 0.63)), seg(p, 0.62, 0.8), ink);
  const hp = seg(p, 0.5, 1), hair = { ...ink, a: a * 0.85 };
  if (!sister) {
    /* the girl: hair parted and drawn back under a band, a knot behind */
    stroke(c, line().M(...L(-0.62, -0.26)).C(...L(-0.7, -0.9), ...L(-0.1, -1.08), ...L(0, -0.72)).C(...L(0.1, -1.08), ...L(0.7, -0.9), ...L(0.62, -0.26)), hp, hair);
    stroke(c, line().M(...L(-0.6, -0.5)).Q(...L(0, -0.74), ...L(0.6, -0.5)), seg(hp, 0.3, 1), hair);
    stroke(c, line().A(x + 0.78 * r, y - 0.52 * r, 0.2 * r, 0.24 * r, 0, Math.PI * 2), seg(hp, 0.5, 1), hair);
  } else {
    /* the sister: the same face, hair loose to the jaw under a hunter's fillet */
    stroke(c, line().M(...L(-0.6, 0.5)).C(...L(-0.86, 0.1), ...L(-0.8, -1.0), ...L(0, -1.0)).C(...L(0.8, -1.0), ...L(0.86, 0.1), ...L(0.6, 0.5)), hp, hair);
    stroke(c, line().M(...L(-0.66, -0.42)).Q(...L(0, -0.6), ...L(0.66, -0.42)), seg(hp, 0.3, 1), hair);
    stroke(c, line().M(...L(-0.64, -0.34)).Q(...L(0, -0.52), ...L(0.64, -0.34)), seg(hp, 0.4, 1), hair);
    stroke(c, line().M(...L(-0.7, -0.1)).Q(...L(-0.78, 0.2), ...L(-0.66, 0.46)).M(...L(0.7, -0.1)).Q(...L(0.78, 0.2), ...L(0.66, 0.46)), seg(hp, 0.55, 1), hair);
  }
}

/** `girl` and `sister` are 0..1: how far each face has come up in the water. */
export function drawFaces(S: Scene, girl: number, sister: number) {
  if (girl <= 0.01 && sister <= 0.01) return;
  const { c, t } = S;
  const fx = S.head.x + (t ? Math.sin(t * 0.9) * (1.5 + S.ripple * 3) : 0), fy = mirrorY(S, S.head.y);
  const r = S.r * 0.6, a = Math.min(0.85, S.cap) * S.bloom;
  c.save();
  c.beginPath(); c.rect(0, S.wy, S.bankX + S.r * 0.2, S.H - S.wy); c.clip();
  halo(c, fx, fy, r * 2.2, PETAL, 0.07 * a * Math.max(girl, sister));
  face(c, fx, fy - r * 0.2, r, girl, a * smooth(girl), false);
  face(c, fx, fy - r * 0.2, r, sister, a * smooth(sister), true);
  c.restore();
}

/* ---------------- the marble boy ---------------- */
/*
 * Kneeling at the water's edge in profile, sat back on his heels, the trunk
 * bent out over the pool, head hung, one arm let down to the surface. One
 * contour, as a relief is cut; unit = his height standing, origin his knee.
 */
function boy(x: number, y: number, s: number, k: number) {
  const X = (u: number) => x + u * s, Y = (v: number) => y + v * s * k;
  const body = line()
    .M(X(0.56), Y(-0.015))
    .Q(X(0.575), Y(-0.07), X(0.5), Y(-0.078))
    .C(X(0.5), Y(-0.13), X(0.5), Y(-0.23), X(0.42), Y(-0.275))
    .C(X(0.33), Y(-0.37), X(0.18), Y(-0.5), X(0.0), Y(-0.53))
    .C(X(-0.08), Y(-0.545), X(-0.14), Y(-0.53), X(-0.19), Y(-0.5))
    .C(X(-0.22), Y(-0.525), X(-0.28), Y(-0.535), X(-0.33), Y(-0.5))
    .C(X(-0.385), Y(-0.465), X(-0.4), Y(-0.4), X(-0.365), Y(-0.36))
    .C(X(-0.345), Y(-0.338), X(-0.315), Y(-0.33), X(-0.29), Y(-0.348))
    .C(X(-0.265), Y(-0.37), X(-0.235), Y(-0.385), X(-0.21), Y(-0.39))
    .C(X(-0.25), Y(-0.3), X(-0.3), Y(-0.15), X(-0.315), Y(-0.035))
    .Q(X(-0.325), Y(0.0), X(-0.275), Y(-0.004))
    .C(X(-0.262), Y(-0.12), X(-0.2), Y(-0.26), X(-0.125), Y(-0.335))
    .C(X(-0.07), Y(-0.3), X(0.0), Y(-0.265), X(0.07), Y(-0.245))
    .C(X(0.02), Y(-0.17), X(-0.03), Y(-0.08), X(0.0), Y(-0.012))
    .L(X(0.56), Y(-0.015));
  /* what a chisel adds inside the outline: the fold of thigh on calf, the spine, the far arm */
  const fold = line().M(X(0.05), Y(-0.075)).Q(X(0.25), Y(-0.12), X(0.44), Y(-0.1));
  const spine = line().M(X(0.36), Y(-0.29)).Q(X(0.16), Y(-0.45), X(-0.06), Y(-0.49));
  const arm = line().M(X(-0.09), Y(-0.37)).C(X(-0.13), Y(-0.26), X(-0.19), Y(-0.13), X(-0.215), Y(-0.02));
  return { body, fold, spine, arm };
}

export function drawMarble(S: Scene, p: number) {
  if (p <= 0) return;
  const { c, t } = S;
  const s = Math.max(40, Math.min(S.H * 0.34, S.r0 * 6, (S.wy - 8) / 0.56));
  const x = S.bankX + s * 0.27, y = S.wy;
  const a = Math.min(0.62, S.cap) * smooth(p);
  const up = boy(x, y, s, 1);
  fillOf(c, up.body, MARBLE, a * 0.3 * seg(p, 0.5, 1));
  stroke(c, up.body, seg(p, 0, 0.8), { rgb: MARBLE, w: 1.3, a, glow: 1.3 });
  const cut = { rgb: MARBLE, w: 0.9, a: a * 0.6, glow: 0.3 };
  stroke(c, up.fold, seg(p, 0.5, 0.9), cut);
  stroke(c, up.spine, seg(p, 0.55, 0.95), cut);
  stroke(c, up.arm, seg(p, 0.6, 1), cut);
  /* and the same body in the water: fainter by day, the only one left by the Styx */
  const dark = lerp(0.45, 1.3, seg(S.depth, 0.7, 1));
  c.save();
  c.beginPath(); c.rect(0, S.wy, S.W, S.H - S.wy); c.clip();
  const wob = t ? Math.sin(t * 0.8) * 2.5 : 0;
  const dn = boy(x + wob, y, s, -0.9);
  fillOf(c, dn.body, MARBLE, clamp01(a * 0.22 * dark) * seg(p, 0.5, 1));
  stroke(c, dn.body, seg(p, 0.2, 1), { rgb: MARBLE, w: 1.1, a: clamp01(a * 0.6 * dark), glow: 1.5 });
  c.restore();
}

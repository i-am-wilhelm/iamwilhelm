/**
 * Questions Wearing Teeth: Room II, the whale (ketos). The walker is inside
 * the animal, looking down its length: a spine overhead, vertebra after
 * vertebra, and from each one a pair of ribs springing out and down to the
 * floor, smaller and dimmer the further they are from the lamp. Wet wall
 * between the ribs, sinew strung from bone to bone, the fringe of the
 * baleen hanging in at the top of the picture.
 *
 * On the far wall, where the ribs close, is the huge thing: the walker's
 * own shadow, thrown there by the lamp he is carrying. It breathes. It has
 * eyes until he asks the better question; then it has a gold edge instead.
 */
import { env } from './env';
import type { Hole, RGB } from './env';
import { bodyPath, walkPose } from './figure';
import { Layer, TAU, bell, clamp, glow, hash, lerp, mix, rgb } from './pen';
import type { Pt } from './pen';

const N = 8, KFAR = 0.56;
const IN = (s: number) => bell(s, 4.85, 5.1, 5.85, 6.1);
let fixY: number | null = null;
function nave() {
  const e = env(), { W, H } = e, cx = e.wide ? 0.7 * W : 0.5 * W, fY = fixY ?? e.floorAt(cx, e.S.s, 1), vy = H * 0.52;
  const span = e.wide ? 0.4 * W : 0.78 * W, apex = -H * 0.04;
  /* a point of the near frame, pulled toward the vanishing point by depth k */
  const at = (k: number, px: number, py: number): Pt => [cx + (px - cx) * k, vy + (py - vy) * k];
  return { cx, fY, vy, span, apex, at };
}
const kOf = (i: number) => lerp(1, KFAR, (i / (N - 1)) ** 0.8);
/** One side of the arch at depth k: from the spine out and down to the floor. */
function ribLine(side: number, k: number, n = 16): Pt[] {
  const { cx, fY, span, apex, at } = nave(), out: Pt[] = [];
  const p0: Pt = [cx + side * span * 0.03, apex], p1: Pt = [cx + side * span * 0.7, apex - (fY - apex) * 0.04], p2: Pt = [cx + side * span * 1.13, lerp(apex, fY, 0.5)], p3: Pt = [cx + side * span * 0.92, fY + 3];
  for (let i = 0; i <= n; i++) { const t = i / n, u = 1 - t; out.push(at(k, u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0], u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1])); }
  return out;
}
function archPath(p: Path2D, k: number) { const l = ribLine(-1, k), r = ribLine(1, k); p.moveTo(l[l.length - 1][0], l[l.length - 1][1]); for (let i = l.length - 2; i >= 0; i--) p.lineTo(l[i][0], l[i][1]); for (const q of r) p.lineTo(q[0], q[1]); p.closePath(); }

/** The nave as it would look with the lamp everywhere: painted once, and again only when the floor or the gold moves. */
const naveL = new Layer();
function paintNave(c: CanvasRenderingContext2D, seekP: number) {
  const e = env(), { M } = e, { cx, fY, apex, at } = nave();
  const bone = mix([226, 212, 184], [246, 204, 120], seekP);
  const lampFill = (near: RGB, far: RGB, depth: number) => rgb(mix(far, near, depth));
  c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
  for (let i = N - 1; i >= 0; i--) {
    const k = kOf(i), kb = i === N - 1 ? k : kOf(i + 1), depth = 0.3 + 0.7 * (1 - i / (N - 1)) ** 1.2;
    /* the wall between this rib and the one behind: wet, dark red, and the floor running back */
    const ring = new Path2D(); archPath(ring, k);
    if (i === N - 1) { c.fillStyle = lampFill([64, 34, 30], [9, 5, 8], 0.55); c.fill(ring); }
    else { archPath(ring, kb); c.fillStyle = lampFill([104, 40, 36], [22, 8, 12], depth); c.fill(ring, 'evenodd'); }
    if (i < N - 1) {
      const f0 = at(k, cx, fY), f1 = at(kb, cx, fY), l0 = ribLine(-1, k), r0 = ribLine(1, k), l1 = ribLine(-1, kb), r1 = ribLine(1, kb), n = l0.length - 1;
      c.fillStyle = lampFill([70, 44, 34], [7, 4, 7], depth); c.beginPath(); c.moveTo(l0[n][0], f0[1] + 3 * k); c.lineTo(r0[n][0], f0[1] + 3 * k); c.lineTo(r1[n][0], f1[1] + 3 * kb); c.lineTo(l1[n][0], f1[1] + 3 * kb); c.closePath(); c.fill();
      /* sinew, strung from this rib to the next and sagging */
      for (const side of [-1, 1]) {
        const A = side < 0 ? l0 : r0, B = side < 0 ? l1 : r1;
        for (let j = 0; j < 3; j++) { const ia = 2 + Math.floor(hash(i * 7 + j * 3 + side) * 9), ib = Math.min(n, ia + 1 + Math.floor(hash(i * 5 + j + side * 2) * 3)), p = A[ia], q = B[ib], sag = (8 + 22 * hash(i + j * 9 + side)) * k; c.beginPath(); c.moveTo(p[0], p[1]); c.quadraticCurveTo((p[0] + q[0]) / 2, (p[1] + q[1]) / 2 + sag, q[0], q[1]); c.strokeStyle = rgb(mix([150, 96, 80], bone, 0.3), 0.3 * depth); c.lineWidth = Math.max(0.6, 1.3 * k); c.stroke(); }
      }
    }
    /* the two ribs */
    const wk = M * 0.03 * k;
    for (const side of [-1, 1]) {
      const ln = ribLine(side, k), n = ln.length - 1, inn: Pt[] = [], outp: Pt[] = [];
      for (let j = 0; j <= n; j++) {
        const p = ln[j], q = ln[Math.min(n, j + 1)], o = ln[Math.max(0, j - 1)], dx = q[0] - o[0], dy = q[1] - o[1], d = Math.hypot(dx, dy) || 1, t = j / n;
        const w = wk * (0.42 + 0.5 * Math.sin(Math.min(1, t * 1.4) * Math.PI) ** 0.7 * (1 - t * 0.45) + (t < 0.08 ? 0.3 : 0));
        /* the inside of the curve is the side the walker sees lit */
        const nx = (-dy / d) * side, ny = (dx / d) * side;
        inn.push([p[0] + nx * w * 0.5, p[1] + ny * w * 0.5]); outp.push([p[0] - nx * w * 0.5, p[1] - ny * w * 0.5]);
      }
      const b = new Path2D(); inn.forEach((p, j) => (j ? b.lineTo(p[0], p[1]) : b.moveTo(p[0], p[1]))); for (let j = n; j >= 0; j--) b.lineTo(outp[j][0], outp[j][1]); b.closePath();
      c.fillStyle = lampFill(mix(bone, [120, 96, 80], 0.25), [70, 56, 52], depth); c.fill(b);
      /* round: a dark outer side, a lit inner edge */
      c.beginPath(); outp.forEach((p, j) => (j ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.strokeStyle = 'rgba(0,0,0,.5)'; c.lineWidth = Math.max(1, wk * 0.34); c.save(); c.clip(b); c.stroke(); c.restore();
      c.beginPath(); inn.forEach((p, j) => (j ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.strokeStyle = lampFill(mix(bone, [255, 236, 200], 0.6), [130, 106, 92], depth); c.lineWidth = Math.max(0.8, wk * 0.16); c.stroke();
    }
    /* the vertebra the pair hangs from, and one between it and the next */
    for (const kk of i === N - 1 ? [k] : [(k + kb) / 2, k]) {
      const v = at(kk, cx, apex), u = M * 0.034 * kk;
      c.fillStyle = lampFill(mix(bone, [120, 96, 80], 0.3), [64, 50, 48], depth * 0.9);
      c.beginPath(); c.ellipse(v[0], v[1], u * 1.25, u * 0.8, 0, 0, TAU); c.fill();
      c.beginPath(); c.moveTo(v[0] - u * 0.5, v[1] + u * 0.5); c.lineTo(v[0], v[1] + u * 2.1); c.lineTo(v[0] + u * 0.5, v[1] + u * 0.5); c.closePath(); c.fill();
      c.fillStyle = 'rgba(0,0,0,.4)'; c.beginPath(); c.ellipse(v[0], v[1] - u * 0.25, u * 1.1, u * 0.42, 0, 0, TAU); c.fill();
    }
  }
  c.restore();
}
export function ribs(s: number) {
  const a = IN(s); if (a < 0.01) return;
  const e = env(), c = e.ctx, { W, H } = e, { fY, cx, span } = nave();
  const seekP = e.ap(e.S.rooms[1].ts, 2.0), L = e.lampPos(), R = Math.max(W, H) * (e.wide ? 0.55 : 0.8);
  /* the floor rides up and down a little as he walks: the painting is kept for a floor nearby and moved to fit */
  const fq = Math.round(fY / 24) * 24;
  /* the lamp's reach is painted in too, for where the lamp is to the nearest step */
  const lx = Math.round(L.x / 40) * 40, ly = Math.round(L.y / 40) * 40;
  naveL.ensure([W, H, fq, Math.round(seekP * 12), lx, ly].join(), [Math.max(0, Math.floor(cx - span * 1.2)), -20, Math.ceil(Math.min(W, cx + span * 1.2)) - Math.max(0, Math.floor(cx - span * 1.2)), H + 40], e.DPR, (lc) => {
    fixY = fq;
    try {
      const sq = Math.round(seekP * 12) / 12; paintNave(lc, sq);
      /* the far wall, lit so that there is something for a shadow to fall on */
      const n = nave(), foot = n.at(KFAR, n.cx, n.fY), top = n.at(KFAR, n.cx, n.apex), wallH = foot[1] - top[1], far = new Path2D(); archPath(far, KFAR);
      lc.save(); lc.clip(far); lc.globalCompositeOperation = 'lighter';
      glow(lc, n.cx, foot[1] - wallH * 0.42, wallH * 0.95, [255, 170, 110], 0.34 * (1 + 0.4 * sq)); glow(lc, n.cx, foot[1] - wallH * 0.3, wallH * 0.5, [255, 206, 150], 0.2); lc.restore();
      const dark = new Path2D(); archPath(dark, 1.025);
      const g = lc.createRadialGradient(lx, ly - (fY - fq), 0, lx, ly - (fY - fq), R); g.addColorStop(0, 'rgba(6,3,6,0)'); g.addColorStop(0.5, 'rgba(6,3,6,.5)'); g.addColorStop(1, 'rgba(6,3,6,.84)');
      lc.save(); lc.clip(dark); lc.fillStyle = g; lc.fillRect(0, -40, W, H + 80); lc.restore();
    } finally { fixY = null; }
  });
  naveL.draw(c, a, 0, fY - fq);
}


export function whaleHoles(s: number, holes: Hole[]) {
  const a = IN(s); if (a < 0.01) return;
  const { cx, vy, span } = nave(), e = env();
  holes.push([cx, vy, span * (e.wide ? 0.95 : 0.8), 0.9 * a]);
}

export function shadowFront(s: number) {
  const a = IN(s); if (a < 0.01) return;
  const e = env(), c = e.ctx, { W, H, M } = e, S = e.S, T = e.reduce ? 0 : e.T, { cx, fY, at, apex } = nave();
  const st = S.rooms[1], seekP = e.ap(st.ts, 1.2), chewP = e.ap(st.tc, 0.8) * (1 - seekP);
  const foot = at(KFAR, cx, fY), top = at(KFAR, cx, apex), wallH = foot[1] - top[1];
  const far = new Path2D(); archPath(far, KFAR);
  c.save(); c.globalAlpha = a;
  /* the far wall, lit by the lamp so that there is something for a shadow to fall on */
  c.save(); c.clip(far);
  c.globalCompositeOperation = 'lighter';
  c.globalCompositeOperation = 'source-over';
  /* the shadow: his own shape, far too big, leaning up the wall */
  const breath = Math.sin(T * 1.4) * (1 - seekP), h = wallH * lerp(0.8, 0.97, chewP), k = h;
  const J = walkPose(k, S.walk || 0, 1, 0.1, 0, [k * 0.215, -k * 0.6]), body = bodyPath(k, J, { pack: true, skirt: 0.13 });
  c.translate(cx - h * 0.04, foot[1] + 2); c.scale(1.08 + 0.03 * breath, 1 + 0.014 * breath);
  c.lineJoin = 'round';
  c.strokeStyle = 'rgba(8,4,6,.2)'; c.lineWidth = h * 0.07; c.stroke(body);
  c.strokeStyle = 'rgba(8,4,6,.3)'; c.lineWidth = h * 0.03; c.stroke(body);
  if (seekP > 0.01) { c.strokeStyle = rgb([246, 204, 120], 0.85 * seekP); c.lineWidth = Math.max(2.4, h * 0.014); c.stroke(body); }
  c.fillStyle = 'rgba(5,3,5,.93)'; c.fill(body);
  const eo = 1 - seekP;
  if (eo > 0.02) {
    const hr = k * 0.062; c.globalCompositeOperation = 'lighter';
    for (const dx of [-0.2, 0.62]) {
      const ex = J.head[0] + dx * hr, ey = J.head[1] - hr * 0.05;
      glow(c, ex, ey, hr * 1.5, [255, 60, 30], 0.55 * eo * (1 + 0.7 * S.flare + 0.6 * chewP));
      c.fillStyle = rgb([255, 214, 186], 0.95 * eo); c.beginPath(); c.ellipse(ex, ey, hr * 0.2, hr * 0.11 * eo, 0, 0, TAU); c.fill();
    }
    c.globalCompositeOperation = 'source-over';
  }
  c.restore();
  /* the baleen, hanging in at the top of the picture: plates with a frayed edge, black against what light there is */
  const x0 = e.wide ? W * 0.43 : -W * 0.02, x1 = W * 1.02, n = e.wide ? 46 : 26, L = e.lampPos();
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1), x = lerp(x0, x1, t), mid = Math.abs(t - (e.wide ? 0.47 : 0.5)) * 2, len = H * (0.035 + 0.15 * mid ** 1.6) * (0.8 + 0.4 * hash(i * 3.3)), w = Math.max(3, (x1 - x0) / n * 0.82), sway = Math.sin(T * 0.7 + i * 0.6) * w * 0.25;
    c.fillStyle = 'rgb(10,6,8)'; c.beginPath(); c.moveTo(x - w / 2, -2); c.lineTo(x + w / 2, -2); c.lineTo(x + w * 0.3 + sway, len); c.lineTo(x - w * 0.3 + sway, len); c.closePath(); c.fill();
    /* the lit edge, on the side the lamp is */
    const sd = L.x > x ? 1 : -1; c.strokeStyle = rgb([200, 150, 104], 0.3 * clamp(1.2 - Math.abs(L.x - x) / (W * 0.5))); c.lineWidth = 1; c.beginPath(); c.moveTo(x + sd * w / 2, 0); c.lineTo(x + sd * w * 0.3 + sway, len); c.stroke();
    /* the bristles at its end */
    c.strokeStyle = 'rgba(16,10,10,.9)'; c.lineWidth = 0.8; c.beginPath();
    for (let j = 0; j < 5; j++) { const bx = x + (j / 4 - 0.5) * w * 0.6 + sway; c.moveTo(bx, len - 1); c.lineTo(bx + (hash(i * 7 + j) - 0.5) * w * 0.5 + sway * 0.6, len + H * (0.012 + 0.02 * hash(i + j * 5))); }
    c.stroke();
  }
  void M;
  c.restore();
}

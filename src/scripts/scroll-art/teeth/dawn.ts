/**
 * Questions Wearing Teeth: the return. A hill in the foreground is cut
 * open like the wall of a tomb, and inside it runs the night: a band of
 * stars along the top, the river along the bottom, and the twelve gates of
 * the twelve hours standing in it. The sun's boat goes through them as the
 * reader goes through the paragraph, each gate lit once it is passed, and
 * the serpent comes on behind the boat the whole way.
 *
 * On the hill itself, in the open, a scarab is rolling the new sun up the
 * slope and over the top.
 */
import { env } from './env';
import type { RGB } from './env';
import { phrase, reach } from '../kit';
import { TAU, clamp, glow, lerp, noise, rgb, ss } from './pen';

type C2 = CanvasRenderingContext2D;
const GOLD: RGB = [232, 178, 88], PALE: RGB = [255, 232, 180];
let rE: Range | null | undefined, rS: Range | null | undefined, rM: Range | null | undefined;
function ranges() {
  if (rE === undefined) { const root = document.querySelector('#sunrise'); rE = phrase(root, 'The Egyptians said the sun sails'); rS = phrase(root, 'Every morning it comes back up'); rM = phrase(root, 'The mountain and the cave were one mountain'); }
}
function box() {
  const e = env(), { W, H } = e;
  return e.wide ? { x0: W * 0.555, x1: W * 0.99, y0: H * 0.775, y1: H * 0.918 } : { x0: W * 0.025, x1: W * 0.975, y0: H * 0.69, y1: H * 0.81 };
}
/** The top of the hill the night is inside: low on the left, one round height toward the right. */
function hillY(x: number) {
  const b = box(), t = (x - b.x0) / (b.x1 - b.x0), hh = (b.y1 - b.y0) * 0.5;
  return b.y0 - hh * (0.22 + 0.2 * Math.sin(t * 3.1) + 0.72 * Math.exp(-(((t - 0.8) / 0.13) ** 2)) + 0.08 * noise(t * 9));
}

/** A person as the tomb painters drew one: head in profile, shoulders square, a kilt, one arm out. */
function crew(c: C2, x: number, y: number, h: number, face: number, col: string) {
  c.save(); c.translate(x, y); c.scale(face, 1); c.fillStyle = col; c.strokeStyle = col; c.lineCap = 'round';
  c.beginPath(); c.arc(0, -h * 0.9, h * 0.085, 0, TAU); c.fill();
  c.fillRect(-h * 0.1, -h * 0.94, h * 0.1, h * 0.17);
  c.beginPath(); c.moveTo(-h * 0.15, -h * 0.76); c.lineTo(h * 0.15, -h * 0.76); c.lineTo(h * 0.07, -h * 0.47); c.lineTo(-h * 0.07, -h * 0.47); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(-h * 0.08, -h * 0.48); c.lineTo(h * 0.09, -h * 0.48); c.lineTo(h * 0.17, -h * 0.27); c.lineTo(-h * 0.1, -h * 0.27); c.closePath(); c.fill();
  c.lineWidth = Math.max(1, h * 0.06); c.beginPath(); c.moveTo(-h * 0.04, -h * 0.28); c.lineTo(-h * 0.08, 0); c.moveTo(h * 0.07, -h * 0.28); c.lineTo(h * 0.14, 0); c.moveTo(h * 0.13, -h * 0.72); c.lineTo(h * 0.3, -h * 0.56); c.stroke();
  c.restore();
}

function scarab(c: C2, x: number, y: number, u: number, ang: number, T: number, roll: number) {
  c.save(); c.translate(x, y); c.rotate(ang);
  /* the ball: the new sun, turning as it is pushed */
  const br = u * 0.62, bx = u * 1.02, by = -br;
  c.globalCompositeOperation = 'lighter'; glow(c, bx, by, br * 4.2, [255, 204, 110], 0.5); c.globalCompositeOperation = 'source-over';
  const g = c.createRadialGradient(bx - br * 0.3, by - br * 0.35, 0, bx, by, br); g.addColorStop(0, 'rgb(255,246,214)'); g.addColorStop(0.6, 'rgb(255,206,110)'); g.addColorStop(1, 'rgb(226,130,50)');
  c.fillStyle = g; c.beginPath(); c.arc(bx, by, br, 0, TAU); c.fill();
  c.strokeStyle = 'rgba(180,90,30,.45)'; c.lineWidth = Math.max(0.6, u * 0.03);
  for (let i = 0; i < 3; i++) { const a0 = roll + i * 2.1; c.beginPath(); c.arc(bx, by, br * 0.62, a0, a0 + 0.8); c.stroke(); }
  /* the beetle, head down, walking backward with its hind feet on the ball */
  c.translate(-u * 0.12, -u * 0.36); c.rotate(-0.5);
  const step = Math.sin(T * 9) * 0.18;
  c.strokeStyle = 'rgb(16,12,18)'; c.lineWidth = Math.max(1, u * 0.07); c.lineCap = 'round'; c.lineJoin = 'round';
  const legs: [number, number, number, number, number, number][] = [[0.3, 0.1, 0.62, 0.02 + step * 0.3, 0.86, -0.3 - step * 0.2], [0.05, 0.16, 0.2, 0.5, 0.42 + step * 0.2, 0.62], [-0.3, 0.14, -0.42, 0.42, -0.34 - step * 0.25, 0.7], [0.3, -0.12, 0.66, -0.3 - step * 0.3, 0.9, -0.14 + step * 0.2]];
  for (const l of legs) { c.beginPath(); c.moveTo(l[0] * u, l[1] * u); c.lineTo(l[2] * u, l[3] * u); c.lineTo(l[4] * u, l[5] * u); c.stroke(); }
  c.fillStyle = 'rgb(14,10,18)';
  c.beginPath(); c.ellipse(0.12 * u, 0, 0.42 * u, 0.3 * u, 0, 0, TAU); c.fill();
  c.beginPath(); c.ellipse(-0.33 * u, 0, 0.2 * u, 0.26 * u, 0, 0, TAU); c.fill();
  c.beginPath(); c.moveTo(-0.48 * u, -0.18 * u); c.lineTo(-0.72 * u, -0.12 * u); c.lineTo(-0.66 * u, 0); c.lineTo(-0.72 * u, 0.12 * u); c.lineTo(-0.48 * u, 0.18 * u); c.closePath(); c.fill();
  /* the sheen on the wing cases, and the seam between them */
  c.strokeStyle = 'rgba(120,170,220,.75)'; c.lineWidth = Math.max(0.7, u * 0.04); c.beginPath(); c.ellipse(0.12 * u, 0, 0.34 * u, 0.22 * u, 0, Math.PI * 1.1, Math.PI * 1.75); c.stroke();
  c.strokeStyle = 'rgba(255,214,140,.7)'; c.beginPath(); c.ellipse(-0.33 * u, 0, 0.15 * u, 0.2 * u, 0, Math.PI * 1.15, Math.PI * 1.7); c.stroke();
  c.strokeStyle = 'rgba(70,60,90,.9)'; c.lineWidth = Math.max(0.6, u * 0.025); c.beginPath(); c.moveTo(-0.14 * u, 0); c.lineTo(0.54 * u, 0); c.stroke();
  c.restore();
}

export function nightBoat(s: number) {
  if (s < 10.2) return;
  ranges();
  const e = env(), c = e.ctx, { M } = e, T = e.reduce ? 0 : e.T, b = box(), w = b.x1 - b.x0, h = b.y1 - b.y0;
  const a = (e.wide ? reach(rE ?? null, 1.0, 0.82) : reach(rE ?? null, 1.5, 1.3)) * (1 - (e.wide ? reach(rM ?? null, 0.86, 0.66) : reach(rM ?? null, 1.62, 1.46))) * ss(10.3, 10.5, s); if (a < 0.01) return;
  const p = e.wide ? reach(rE ?? null, 0.9, 0.28) : reach(rE ?? null, 1.32, 0.72), q = e.wide ? reach(rS ?? null, 0.8, 0.36) : reach(rE ?? null, 1.1, 0.66);
  /* the hill comes up out of the ground whole, and goes back into it the same way */
  c.save(); c.translate(0, (1 - a) * (1 - a) * (e.H - b.y0 + h * 1.2)); c.lineCap = 'round'; c.lineJoin = 'round';
  /* the hill, dark against the morning, its top edge taking the sun */
  const hill = new Path2D(), yb = b.y1 + h * 0.34; hill.moveTo(b.x0 - w * 0.16, yb); hill.bezierCurveTo(b.x0 - w * 0.08, yb, b.x0 - w * 0.07, hillY(b.x0) + h * 0.06, b.x0, hillY(b.x0));
  for (let i = 1; i <= 60; i++) { const x = lerp(b.x0, b.x1, i / 60); hill.lineTo(x, hillY(x)); }
  hill.bezierCurveTo(b.x1 + w * 0.07, hillY(b.x1) + h * 0.2, b.x1 + w * 0.08, yb, b.x1 + w * 0.16, yb); hill.closePath();
  const hg = c.createLinearGradient(0, b.y0 - h * 0.5, 0, yb); hg.addColorStop(0, 'rgb(74,44,62)'); hg.addColorStop(0.3, 'rgb(40,24,40)'); hg.addColorStop(0.78, 'rgba(30,18,34,1)'); hg.addColorStop(1, 'rgba(30,18,34,0)');
  c.fillStyle = hg; c.fill(hill);
  c.strokeStyle = rgb([255, 214, 150], 0.85); c.lineWidth = 1.4; c.beginPath(); for (let i = 0; i <= 60; i++) { const x = lerp(b.x0, b.x1, i / 60), y = hillY(x); if (i) c.lineTo(x, y); else c.moveTo(x, y); } c.stroke();
  /* the cut: the wall of the night, in three registers */
  const r = Math.min(10, h * 0.1), bx0 = b.x0 + w * 0.012, bx1 = b.x1 - w * 0.012, by0 = b.y0 + h * 0.04, by1 = b.y1, bh = by1 - by0, bw = bx1 - bx0;
  const wall = new Path2D(); wall.moveTo(bx0 + r, by0); wall.lineTo(bx1 - r, by0); wall.quadraticCurveTo(bx1, by0, bx1, by0 + r); wall.lineTo(bx1, by1 - r); wall.quadraticCurveTo(bx1, by1, bx1 - r, by1); wall.lineTo(bx0 + r, by1); wall.quadraticCurveTo(bx0, by1, bx0, by1 - r); wall.lineTo(bx0, by0 + r); wall.quadraticCurveTo(bx0, by0, bx0 + r, by0); wall.closePath();
  const ng = c.createLinearGradient(0, by0, 0, by1); ng.addColorStop(0, 'rgb(14,16,44)'); ng.addColorStop(0.6, 'rgb(8,9,26)'); ng.addColorStop(1, 'rgb(6,12,24)');
  c.fillStyle = ng; c.fill(wall);
  c.save(); c.clip(wall);
  const sp = bw / 12, starY = by0 + bh * 0.1, waterY = by0 + bh * 0.8, boatX = bx0 + sp * 0.5 + (bw - sp) * p, gh = bh * 0.52, gw = sp * 0.5;
  /* the sky of the dead: a row of five-armed stars */
  c.strokeStyle = rgb(GOLD, 0.8); c.lineWidth = Math.max(0.7, bh * 0.012);
  for (let i = 0; i < 24; i++) { const x = bx0 + (i + 0.5) * (bw / 24), rr = bh * 0.045, tw = e.reduce ? 1 : 0.7 + 0.3 * Math.sin(T * 1.7 + i * 2.3); c.globalAlpha = tw; c.beginPath(); for (let k = 0; k < 5; k++) { const an = -Math.PI / 2 + (k * TAU) / 5; c.moveTo(x, starY); c.lineTo(x + Math.cos(an) * rr, starY + Math.sin(an) * rr); } c.stroke(); }
  c.globalAlpha = 1;
  c.strokeStyle = rgb(GOLD, 0.5); c.lineWidth = 1; c.beginPath(); c.moveTo(bx0, by0 + bh * 0.19); c.lineTo(bx1, by0 + bh * 0.19); c.stroke();
  /* the river, in the old sign for water */
  for (let k = 0; k < 3; k++) {
    const y = waterY + k * bh * 0.062, zz = bh * 0.022; c.strokeStyle = rgb([70, 130, 150], 0.75 - k * 0.18); c.lineWidth = Math.max(0.8, bh * 0.012); c.beginPath();
    const n = Math.round(bw / (zz * 2.2)), off = e.reduce ? 0 : (T * 6 * (k % 2 ? -1 : 1)) % (zz * 2.2);
    for (let i = -1; i <= n + 1; i++) { const x = bx0 + i * zz * 2.2 + off; if (i === -1) c.moveTo(x, y); c.lineTo(x + zz * 1.1, y - zz); c.lineTo(x + zz * 2.2, y); }
    c.stroke();
  }
  /* the serpent, coming on behind the boat */
  const sh = bx0 + Math.max(sp * 0.2, boatX - bx0 - sp * 1.12), tailX = sh - sp * 3.4, sy0 = waterY - bh * 0.1, amp = bh * 0.085;
  const sp1: [number, number][] = [];
  for (let i = 0; i <= 44; i++) { const t = i / 44, x = lerp(tailX, sh, t); sp1.push([x, sy0 + Math.sin(t * 15 - T * 3.2) * amp * (0.35 + 0.65 * t) * (1 - ss(0.86, 1, t)) - ss(0.84, 1, t) * bh * 0.2]); }
  const sline = () => { c.beginPath(); sp1.forEach((pt, i) => (i ? c.lineTo(pt[0], pt[1]) : c.moveTo(pt[0], pt[1]))); };
  c.strokeStyle = 'rgb(20,58,46)'; c.lineWidth = Math.max(2.4, bh * 0.07); sline(); c.stroke();
  c.strokeStyle = rgb([120, 190, 130], 0.8); c.lineWidth = Math.max(0.7, bh * 0.012); c.setLineDash([bh * 0.02, bh * 0.045]); sline(); c.stroke(); c.setLineDash([]);
  { const hp = sp1[44], u = Math.max(3, bh * 0.07); c.save(); c.translate(hp[0], hp[1]); c.rotate(-0.25);
    c.fillStyle = 'rgb(20,58,46)'; c.beginPath(); c.moveTo(-u * 0.6, -u * 0.6); c.quadraticCurveTo(u * 1.1, -u * 1.0, u * 2.0, -u * 0.35); c.lineTo(u * 0.7, 0); c.lineTo(u * 1.9, u * 0.45); c.quadraticCurveTo(u * 0.9, u * 0.8, -u * 0.6, u * 0.6); c.closePath(); c.fill();
    c.fillStyle = 'rgb(255,90,60)'; c.beginPath(); c.arc(u * 0.6, -u * 0.42, Math.max(0.9, u * 0.16), 0, TAU); c.fill();
    c.strokeStyle = 'rgb(220,60,50)'; c.lineWidth = Math.max(0.7, u * 0.1); c.beginPath(); c.moveTo(u * 0.8, u * 0.04); c.lineTo(u * 2.5, u * 0.1); c.lineTo(u * 3, -u * 0.18); c.moveTo(u * 2.5, u * 0.1); c.lineTo(u * 3, u * 0.4); c.stroke(); c.restore(); }
  /* the twelve gates of the twelve hours */
  for (let i = 0; i < 12; i++) {
    const gx = bx0 + (i + 0.5) * sp, base = waterY - bh * 0.02, top = base - gh, passed = clamp((boatX - gx) / (sp * 0.5) + 0.5), col = rgb(lerpc([132, 104, 72], GOLD, passed));
    if (passed > 0.02) { c.globalCompositeOperation = 'lighter'; const dg = c.createLinearGradient(0, top, 0, base); dg.addColorStop(0, rgb(PALE, 0.5 * passed)); dg.addColorStop(1, rgb([255, 170, 80], 0.12 * passed)); c.fillStyle = dg; c.fillRect(gx - gw * 0.24, top + gh * 0.2, gw * 0.48, gh * 0.8); c.globalCompositeOperation = 'source-over'; }
    c.fillStyle = col;
    for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(gx + sd * gw * 0.24, base); c.lineTo(gx + sd * gw * 0.56, base); c.lineTo(gx + sd * gw * 0.46, top + gh * 0.16); c.lineTo(gx + sd * gw * 0.24, top + gh * 0.16); c.closePath(); c.fill(); }
    c.fillRect(gx - gw * 0.48, top + gh * 0.08, gw * 0.96, gh * 0.12);
    c.beginPath(); c.moveTo(gx - gw * 0.5, top + gh * 0.08); c.lineTo(gx - gw * 0.62, top); c.lineTo(gx + gw * 0.62, top); c.lineTo(gx + gw * 0.5, top + gh * 0.08); c.closePath(); c.fill();
    /* its hour, counted the Egyptian way: a stroke for one, an arch for ten */
    const n = i + 1, tens = n >= 10 ? 1 : 0, ones = n - tens * 10, mw = gw * 0.13, tot = (tens ? 1.6 : 0) + ones, ny = top - bh * 0.04; let mx = gx - (tot * mw) / 2;
    c.strokeStyle = col; c.lineWidth = Math.max(0.7, bh * 0.012);
    if (tens) { c.beginPath(); c.arc(mx + mw * 0.6, ny, mw * 0.55, Math.PI, 0); c.lineTo(mx + mw * 1.15, ny + bh * 0.03); c.moveTo(mx + mw * 0.05, ny); c.lineTo(mx + mw * 0.05, ny + bh * 0.03); c.stroke(); mx += mw * 1.6; }
    c.beginPath(); for (let k = 0; k < ones; k++) { c.moveTo(mx + (k + 0.5) * mw, ny - bh * 0.035); c.lineTo(mx + (k + 0.5) * mw, ny + bh * 0.03); } c.stroke();
  }
  /* the boat: papyrus, high at both ends, the sun shut in its shrine amidships with a snake coiled over it */
  const bl = Math.max(sp * 1.25, bh * 0.9), byy = waterY - bh * 0.03 + (e.reduce ? 0 : Math.sin(T * 1.6) * bh * 0.008), k = bl;
  c.save(); c.translate(boatX, byy);
  c.globalCompositeOperation = 'lighter'; glow(c, 0, -k * 0.16, k * 0.75, [255, 170, 80], 0.5); c.globalCompositeOperation = 'source-over';
  c.fillStyle = rgb(GOLD); c.beginPath(); c.moveTo(-k * 0.5, -k * 0.24); c.quadraticCurveTo(-k * 0.46, -k * 0.02, -k * 0.26, 0); c.lineTo(k * 0.26, 0); c.quadraticCurveTo(k * 0.47, -k * 0.02, k * 0.5, -k * 0.3); c.quadraticCurveTo(k * 0.53, -k * 0.36, k * 0.46, -k * 0.36); c.quadraticCurveTo(k * 0.42, -k * 0.1, k * 0.24, -k * 0.07); c.lineTo(-k * 0.24, -k * 0.07); c.quadraticCurveTo(-k * 0.42, -k * 0.1, -k * 0.47, -k * 0.27); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(60,36,14,.7)'; c.lineWidth = 1; c.beginPath(); for (let i = -4; i <= 4; i++) { c.moveTo(i * k * 0.055, -k * 0.068); c.lineTo(i * k * 0.055, -k * 0.004); } c.stroke();
  c.fillStyle = rgb([150, 108, 52]); c.fillRect(-k * 0.12, -k * 0.3, k * 0.24, k * 0.23);
  c.fillStyle = rgb(GOLD); c.beginPath(); c.moveTo(-k * 0.13, -k * 0.3); c.lineTo(-k * 0.16, -k * 0.345); c.lineTo(k * 0.16, -k * 0.345); c.lineTo(k * 0.13, -k * 0.3); c.closePath(); c.fill();
  c.fillStyle = 'rgb(16,12,30)'; c.fillRect(-k * 0.095, -k * 0.285, k * 0.19, k * 0.2);
  const dgr = c.createRadialGradient(-k * 0.02, -k * 0.2, 0, 0, -k * 0.185, k * 0.075); dgr.addColorStop(0, 'rgb(255,236,180)'); dgr.addColorStop(1, 'rgb(240,110,50)'); c.fillStyle = dgr; c.beginPath(); c.arc(0, -k * 0.185, k * 0.072, 0, TAU); c.fill();
  c.strokeStyle = 'rgb(120,190,130)'; c.lineWidth = Math.max(0.8, k * 0.014); c.beginPath(); c.arc(0, -k * 0.185, k * 0.088, Math.PI * 0.95, Math.PI * 2.2); c.stroke();
  crew(c, k * 0.3, -k * 0.07, k * 0.27, 1, rgb(PALE)); crew(c, -k * 0.3, -k * 0.07, k * 0.27, 1, rgb(PALE));
  c.strokeStyle = rgb(PALE); c.lineWidth = Math.max(0.8, k * 0.014); c.beginPath(); c.moveTo(k * 0.385, -k * 0.225); c.lineTo(k * 0.44, k * 0.1); c.moveTo(-k * 0.22, -k * 0.22); c.lineTo(-k * 0.44, k * 0.12); c.stroke();
  c.restore();
  c.restore();
  c.strokeStyle = rgb(GOLD, 0.9); c.lineWidth = 1.2; c.stroke(wall);
  /* out on the hill: the scarab and the new day */
  const u = Math.max(9, M * (e.wide ? 0.024 : 0.03)), t0 = 0.58, t1 = 0.86, tx = lerp(t0, t1, q), sx = lerp(b.x0, b.x1, tx), sy = hillY(sx), sl = Math.atan2(hillY(sx + 4) - hillY(sx - 4), 8);
  scarab(c, sx, sy, u, sl, T, q * 14);
  c.restore();
}
const lerpc = (p: RGB, q: RGB, t: number): RGB => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t];

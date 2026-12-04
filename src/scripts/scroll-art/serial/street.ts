/**
 * III. Standardized. A street in elevation: four buildings with their
 * cornices, windows lit and unlit, a shopfront, a mast with its panels. The
 * mast's beam sweeps the street, and where it passes the walls stop
 * counting: the people inside show as radar returns, in the one red.
 */
import { C, L, TAU, box, bracket, ease, hash, hatch, layer, lerp, lw, poly, put, stamp, still, sub, tx } from './pen';
import type { Ctx, Scene } from './pen';
import { CAST, SIT, STAND, figure, walk } from './people';

const G = 760, FL = 60;
/* x, width, height, floors' first sill below the roof */
const BLD: number[][] = [[390, 150, 330], [550, 170, 250], [730, 110, 400], [850, 100, 300]];
const TX = 170, TY = 284, BX = TX + 22, BY = TY - 18;

function win(c: Ctx, x: number, y: number, w: number, h: number, lit: boolean) {
  const p = poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]]);
  put(c, p, C('sheet'), null);
  if (!lit) hatch(c, p, [x, y, x + w, y + h], { ang: -0.8, gap: 3.4, w: 1.2, a: 0.9 });
  else { c.strokeStyle = C('ink', 0.5); c.lineWidth = lw(c, 1); c.beginPath(); c.moveTo(x + 2, y + 2); c.quadraticCurveTo(x + w * 0.4, y + h * 0.4, x + 3, y + h - 2); c.moveTo(x + w - 2, y + 2); c.quadraticCurveTo(x + w * 0.6, y + h * 0.4, x + w - 3, y + h - 2); c.stroke(); }
  c.strokeStyle = C('ink'); c.lineWidth = lw(c, 1.8); c.stroke(p);
  c.lineWidth = lw(c, 1.2); L(c, x + w / 2, y, x + w / 2, y + h); L(c, x - 3, y + h + 2, x + w + 3, y + h + 2);
}

function facades(c: Ctx) {
  /* far roofs, to close the street */
  c.strokeStyle = C('ink', 0.35); c.lineWidth = lw(c, 1.3);
  c.stroke(poly([[250, G], [250, 610], [300, 610], [300, 560], [360, 560], [360, G]], false)); c.stroke(poly([[940, G], [940, 520], [975, 520], [975, G]], false));
  BLD.forEach((b, k) => {
    const x = b[0], w = b[1], h = b[2], top = G - h, p = poly([[x, top], [x + w, top], [x + w, G], [x, G]]);
    put(c, p, C('sheet'), null);
    /* the shaded flank and the brick courses */
    hatch(c, p, [x, top, x + w, G], { ang: 0, gap: 7.5, w: 0.8, a: 0.5, tone: (px) => (px > x + w - 16 ? 0.9 : 0.3) });
    hatch(c, p, [x + w - 16, top, x + w, G], { ang: 1.57, gap: 4, w: 0.9, a: 0.6 });
    put(c, p, null, C('ink'), 2.6);
    c.fillStyle = C('sheet'); c.fillRect(x - 6, top - 9, w + 12, 11); c.strokeStyle = C('ink'); c.lineWidth = 2; c.strokeRect(x - 6, top - 9, w + 12, 11);
    c.lineWidth = lw(c, 1.2); for (let d = x; d < x + w; d += 9) L(c, d, top + 2, d, top + 7);
    const cols = Math.floor((w - 20) / 40), gap = (w - cols * 26) / (cols + 1);
    for (let f = 0, y = top + 26; y + 40 < G - 70; y += FL, f++) for (let i = 0; i < cols; i++) win(c, x + gap + i * (26 + gap), y, 26, 36, hash(k * 31 + f * 7 + i * 3) > 0.42);
    /* the ground floor */
    if (k === 1) {
      put(c, poly([[x + 12, G - 76], [x + w - 12, G - 76], [x + w - 12, G], [x + 12, G]]), C('sheet'), C('ink'), 2);
      c.lineWidth = lw(c, 1.2); L(c, x + 62, G - 76, x + 62, G); L(c, x + 108, G - 76, x + 108, G); L(c, x + 12, G - 16, x + 62, G - 16); L(c, x + 108, G - 16, x + w - 12, G - 16);
      c.fillStyle = C('ink'); c.beginPath(); c.arc(x + 101, G - 36, 2.5, 0, TAU); c.fill();
    } else {
      const dx = x + w / 2 - 14 + (k === 0 ? -34 : 0);
      put(c, poly([[dx, G - 58], [dx + 28, G - 58], [dx + 28, G], [dx, G]]), C('ink', 0.85), C('ink'), 2);
      c.fillStyle = C('sheet'); c.fillRect(dx - 5, G - 6, 38, 6); c.strokeRect(dx - 5, G - 6, 38, 6);
      if (k === 0) { win(c, x + 84, G - 56, 26, 34, true); }
    }
  });
  /* a water tank on the tall block, a chimney on the last */
  const tk = poly([[758, 342], [806, 342], [802, 318], [762, 318]]); put(c, tk, C('sheet'), C('ink'), 2); hatch(c, tk, [758, 318, 806, 342], { ang: 1.57, gap: 5 });
  c.strokeStyle = C('ink'); c.lineWidth = 2; L(c, 764, 342, 760, 360); L(c, 800, 342, 804, 360); L(c, 782, 318, 782, 308); c.stroke(poly([[764, 318], [782, 306], [800, 318]], false));
  put(c, poly([[918, 430], [934, 430], [934, 460], [918, 460]]), C('sheet'), C('ink'), 2);
  /* the street: kerb, a lamp, a tree */
  c.strokeStyle = C('ink'); c.lineWidth = 3; L(c, 40, G, 960, G); c.lineWidth = lw(c, 1.2); L(c, 40, G + 8, 960, G + 8);
  c.beginPath(); for (let x = 46; x < 960; x += 16) { c.moveTo(x, G + 8); c.lineTo(x - 8, G + 18); } c.stroke();
  c.lineWidth = 3; L(c, 318, G, 318, G - 150); c.lineWidth = 2; c.beginPath(); c.moveTo(318, G - 150); c.quadraticCurveTo(318, G - 172, 342, G - 170); c.stroke();
  put(c, poly([[334, G - 172], [354, G - 172], [350, G - 160], [338, G - 160]]), C('sheet'), C('ink'), 1.8);
}

function mast(c: Ctx) {
  c.strokeStyle = C('ink'); c.lineWidth = 3;
  L(c, TX - 34, G, TX - 6, TY); L(c, TX + 34, G, TX + 6, TY);
  c.lineWidth = 1.8;
  for (let i = 0; i < 8; i++) {
    const y1 = lerp(G, TY, i / 8), y2 = lerp(G, TY, (i + 1) / 8), w1 = lerp(34, 6, i / 8), w2 = lerp(34, 6, (i + 1) / 8);
    L(c, TX - w1, y1, TX + w2, y2); L(c, TX + w1, y1, TX - w2, y2); L(c, TX - w2, y2, TX + w2, y2);
  }
  /* sector panels, a dish, the cabinet at the foot */
  [-22, 10].forEach((d) => { const p = poly([[TX + d, TY - 44], [TX + d + 12, TY - 44], [TX + d + 12, TY + 8], [TX + d, TY + 8]]); put(c, p, C('sheet'), C('ink'), 2); hatch(c, p, [TX + d, TY - 44, TX + d + 12, TY + 8], { ang: 0, gap: 4 }); });
  c.lineWidth = 2.5; L(c, TX, TY - 6, TX, TY - 60); c.fillStyle = C('acc'); c.beginPath(); c.arc(TX, TY - 62, 4, 0, TAU); c.fill();
  c.beginPath(); c.ellipse(TX - 16, TY + 70, 7, 18, 0, 0, TAU); c.fillStyle = C('sheet'); c.fill(); c.strokeStyle = C('ink'); c.lineWidth = 2; c.stroke();
  const cab = poly([[TX + 44, G - 66], [TX + 92, G - 66], [TX + 92, G], [TX + 44, G]]); put(c, cab, C('sheet'), C('ink'), 2.2); hatch(c, cab, [TX + 44, G - 66, TX + 92, G], { ang: 0, gap: 5, tone: (_x, y) => (y < G - 40 ? 0.7 : 0.15) });
  L(c, TX + 68, G - 66, TX + 68, G);
}

/** Everyone indoors, as the mast would have them: a return on each floor, drawn in red. */
function returns(c: Ctx) {
  const red = C('acc');
  BLD.forEach((b, k) => {
    for (let f = 0, y = G - b[2] + 26 + 44; y < G - 20; y += FL, f++) {
      const n = hash(k * 13 + f * 5) > 0.3 ? (hash(k * 7 + f * 3) > 0.6 ? 2 : 1) : 0;
      c.strokeStyle = C('acc', 0.5); c.lineWidth = lw(c, 1); c.setLineDash([3, 4]); L(c, b[0] + 4, y + 2, b[0] + b[1] - 4, y + 2); c.setLineDash([]);
      for (let i = 0; i < n; i++) {
        const x = b[0] + 22 + hash(k * 3 + f * 11 + i * 17) * (b[1] - 50), kind = hash(k + f * 19 + i * 5);
        figure(c, x, y + 2, 44, kind < 0.4 ? SIT : kind < 0.7 ? STAND : walk(kind * 3), CAST[(k + f + i) % CAST.length], { mono: red, detail: false, flip: kind > 0.5 });
        bracket(c, x - 16, y - 46, 32, 50, C('acc', 0.8), 1.4);
      }
    }
  });
}

function drone(c: Ctx, x: number, y: number, t: number) {
  c.strokeStyle = C('ink'); c.fillStyle = C('ink'); c.lineWidth = 3;
  L(c, x - 34, y - 6, x + 34, y - 6); c.lineWidth = 2; L(c, x - 34, y - 6, x - 34, y - 14); L(c, x + 34, y - 6, x + 34, y - 14);
  box(c, x - 14, y - 12, 28, 16, 5); c.fill();
  c.beginPath(); c.arc(x, y + 9, 5, 0, TAU); c.fill();
  c.lineWidth = 1.6; L(c, x - 12, y + 4, x - 18, y + 16); L(c, x + 12, y + 4, x + 18, y + 16); L(c, x - 24, y + 16, x - 12, y + 16); L(c, x + 12, y + 16, x + 24, y + 16);
  const sp = still ? 1 : 0.4 + 0.6 * Math.abs(Math.sin(t * 31));
  [-34, 34].forEach((d) => { c.beginPath(); c.ellipse(x + d, y - 15, 22 * sp, 3, 0, 0, TAU); c.fillStyle = C('ink', 0.5); c.fill(); });
}

export function street(c: Ctx, s: Scene, t: number) {
  const k2 = s.at(2), k3 = s.at(3), k4 = s.at(4), k5 = s.at(5), len = 900, a = still ? 0.34 : 0.3 + 0.24 * Math.sin(t * 0.5), hw = 0.13;
  layer(c, 'street.facades', 'f', [36, 280, 944, 504], facades);
  /* the beam: where it lies, the people behind the walls come up */
  const wedge = new Path2D(); wedge.moveTo(BX, BY); wedge.lineTo(BX + len * Math.cos(a - hw), BY + len * Math.sin(a - hw)); wedge.lineTo(BX + len * Math.cos(a + hw), BY + len * Math.sin(a + hw)); wedge.closePath();
  c.fillStyle = C('acc', 0.1); c.fill(wedge);
  c.save(); c.clip(wedge); c.globalAlpha = 0.6 + 0.4 * k3;
  layer(c, 'street.returns', 'r', [380, 350, 580, 420], returns);
  c.restore();
  c.lineWidth = 3;
  for (let i = 0; i < 6; i++) { const r = ((still ? 2 : t) * 140 + i * 150) % 900; c.strokeStyle = C('acc', 0.8 * (1 - r / 900)); c.beginPath(); c.arc(BX, BY, r, a - hw, a + hw); c.stroke(); }
  layer(c, 'street.mast', 'm', [120, 200, 150, 570], mast);
  tx(c, 'ONE SIGNAL', 50, 112, 34, C('ink'), { w: 700 });
  if (k2 > 0.01) {
    c.save(); c.globalAlpha = k2;
    tx(c, 'TWO JOBS', 50, 154, 34, C('acc'), { w: 700 });
    tx(c, 'connect + sense', 50, 186, 22, C('soft'));
    c.lineWidth = 2.5;
    BLD.forEach((b) => {
      const ex = b[0], ey = G - b[2], ang = Math.atan2(BY - ey, BX - ex);
      for (let j = 0; j < 3; j++) { const r = ((still ? 1 : t) * 60 + j * 50) % 150; c.strokeStyle = C('ink', 0.6 * (1 - r / 150)); c.beginPath(); c.arc(ex, ey, r, ang - 0.5, ang + 0.5); c.stroke(); }
    });
    c.restore();
  }
  if (k3 > 0.01) {
    const dx = 560 + (still ? 0 : Math.sin(t * 0.7) * 30), dy = 190 + (still ? 0 : Math.cos(t * 0.9) * 14), e3 = ease(sub(s.k[3], 0.4, 1));
    c.save(); c.globalAlpha = k3;
    drone(c, dx, dy, t);
    bracket(c, dx - 60, dy - 44, 120, 84, C('acc'));
    tx(c, 'TARGET 01 · DRONE', dx + 76, dy + 8, 24, C('acc'), { w: 700 });
    for (let i = 0; i < 5; i++) {
      const sp = 10 + i * 3, wx = 250 + ((i * 137 + (still ? 3 : t) * sp) % 680);
      c.globalAlpha = k3; figure(c, wx, G, 66, walk(((still ? 3 : t) * sp) / 54 + i * 0.37), CAST[(i * 3 + 1) % CAST.length], { detail: false });
      if (e3 > 0.01) { c.globalAlpha = k3 * e3; bracket(c, wx - 20, G - 72, 40, 76, C('acc'), 2.4); }
    }
    c.globalAlpha = k3 * e3; tx(c, 'HUMAN-CENTRIC SENSING', 250, G + 50, 24, C('acc'), { w: 700 });
    c.restore();
  }
  if (k4 > 0.01) {
    c.save(); c.globalAlpha = k4;
    /* the awning comes out over the shopfront */
    c.fillStyle = C('acc'); c.beginPath(); c.moveTo(556, G - 80); c.lineTo(714, G - 80); c.lineTo(722, G - 58); c.lineTo(548, G - 58); c.closePath(); c.fill();
    c.fillStyle = C('bg'); for (let x = 560; x < 716; x += 22) c.fillRect(x, G - 80, 10, 22);
    tx(c, 'SHOPPING EXPERIENCE TRACKER', 50, 866, 28, C('acc'), { w: 700 });
    for (let i = 0; i < 3; i++) {
      box(c, 50 + i * 210, 886, 190, 52, 4); c.fillStyle = C('sheet'); c.fill(); c.strokeStyle = C('ink'); c.lineWidth = 2; c.stroke();
      tx(c, 'CARRIER ' + 'ABC'.charAt(i), 145 + i * 210, 921, 24, C('ink'), { a: 'center', w: 700 });
    }
    c.strokeStyle = C('acc'); c.lineWidth = 3; L(c, 662, 912, 736, 912);
    c.beginPath(); c.moveTo(724, 902); c.lineTo(738, 912); c.lineTo(724, 922); c.stroke();
    box(c, 742, 886, 210, 52, 4); c.fillStyle = C('acc'); c.fill();
    tx(c, 'OUTSIDE FIRM', 847, 921, 24, C('bg'), { a: 'center', w: 700 });
    c.setLineDash([8, 7]); c.strokeStyle = C('acc'); L(c, 635, G + 22, 635, 882); c.setLineDash([]);
    c.restore();
  }
  if (k5 > 0.01) {
    c.save(); c.globalAlpha = k5;
    tx(c, 'COST OF ALWAYS-ON SENSING', 950, 48, 20, C('soft'), { a: 'right' });
    c.strokeStyle = C('ink'); c.lineWidth = 2; c.strokeRect(610, 60, 340, 26);
    c.fillStyle = C('acc'); c.fillRect(613, 63, 334 * (0.5 + 0.44 * ease(s.k[5])), 20);
    stamp(c, 'DRAFT', 500, 480, 190, -0.12, C('acc'), 1);
    c.restore();
  }
}

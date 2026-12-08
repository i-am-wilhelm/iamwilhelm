/**
 * The bumpers: a sounding. Between two levels the page shows the shaft it
 * is going down, in section: the ground hatched either side, a mark on the
 * wall for each level, a plumb bob on its line. The bob goes down a level
 * with the scroll, and on the way back to the hope it is hauled the whole
 * way up to the surface. Drawn on one fixed canvas, only while a bumper is
 * on screen, clipped to the gap it leaves in the page, and only when the
 * scroll moves: there is no loop here.
 */
import { C, MONO, clamp01, ease, hash, lerp } from './pen';

const MOVES: Record<string, [number, number]> = { 'down-1': [0, 1], 'down-2': [1, 2], 'down-3': [2, 3], 'down-4': [3, 4], up: [4, 0] };

export function mountSounding() {
  const cv = document.getElementById('sounding') as HTMLCanvasElement | null, c = cv && cv.getContext('2d');
  if (!cv || !c) return;
  const wipe = () => { c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); };
  function draw(name: string, p: number, y0c: number, y1c: number) {
    const dpr = Math.min(window.devicePixelRatio || 1, window.innerWidth < 900 ? 1.5 : 2), W = cv!.clientWidth, H = cv!.clientHeight;
    const pw = Math.round(W * dpr), ph = Math.round(H * dpr);
    if (cv!.width !== pw || cv!.height !== ph) { cv!.width = pw; cv!.height = ph; }
    wipe(); c!.setTransform(dpr, 0, 0, dpr, 0, 0);
    const g = c!, mv = MOVES[name], d = lerp(mv[0], mv[1], ease(clamp01((p - 0.08) / 0.84))), S = H * 0.56, cx = W / 2, hw = Math.min(40, W * 0.085), bw = Math.min(120, W * 0.2);
    const yOf = (q: number) => H * 0.5 + (q - d) * S, y0 = yOf(0), INK = C('ink');
    /* seen only through the gap the bumper leaves in the page */
    g.save(); g.beginPath(); g.rect(0, y0c, W, y1c - y0c); g.clip();
    g.lineCap = 'round'; g.lineJoin = 'round';
    /* the ground either side of the shaft: hatching that closes up with depth, a seam at every half level, a few stones */
    [-1, 1].forEach((sd) => {
      const x0 = cx + sd * hw;
      g.save(); g.beginPath(); g.rect(sd < 0 ? x0 - bw : x0, Math.max(0, y0), bw, H); g.clip();
      g.strokeStyle = INK; g.lineWidth = 1; g.beginPath();
      let y = Math.max(0, y0) - bw;
      for (let n = 0; n < 600 && y < H + bw; n++) {
        const q = clamp01((d + (y - H * 0.5) / S) / 4), len = bw * (0.45 + 0.55 * hash(Math.round((y + d * S) / 7) + sd * 3));
        g.moveTo(x0, y); g.lineTo(x0 + sd * len, y - len * 0.7 * sd * sd);
        y += lerp(13, 5, q);
      }
      g.globalAlpha *= 0.55; g.stroke(); g.globalAlpha /= 0.55;
      for (let k = -1; k < 10; k++) {
        const ys = yOf(k * 0.5 + 0.27);
        if (ys < -20 || ys > H + 20) continue;
        g.lineWidth = 1.6; g.beginPath();
        for (let u = 0; u <= 10; u++) { const xx = x0 + (sd * bw * u) / 10, yy = ys + 6 * Math.sin(u * 1.3 + k * 2 + sd); if (!u) g.moveTo(xx, yy); else g.lineTo(xx, yy); }
        g.stroke();
        const sx = x0 + sd * bw * (0.25 + 0.5 * hash(k * 7 + sd + 20)); g.fillStyle = C('bg'); g.beginPath(); g.ellipse(sx, ys + 24, 9, 6, 0.3 * sd, 0, Math.PI * 2); g.fill(); g.stroke();
      }
      g.restore();
      /* the wall */
      g.strokeStyle = INK; g.lineWidth = 2.4; g.beginPath(); g.moveTo(x0, Math.max(-4, y0)); g.lineTo(x0, H + 4); g.stroke();
    });
    /* the surface, and the tripod the line hangs from */
    let top = -10;
    if (y0 > -90) {
      g.strokeStyle = INK; g.lineWidth = 2.4; g.beginPath(); g.moveTo(cx - hw - bw, y0); g.lineTo(cx - hw, y0); g.moveTo(cx + hw, y0); g.lineTo(cx + hw + bw, y0); g.stroke();
      g.lineWidth = 1.2; g.beginPath();
      for (let k = 0; k < 14; k++) { const xx = cx + (k % 2 ? 1 : -1) * (hw + 10 + Math.floor(k / 2) * (bw / 7.5)); g.moveTo(xx, y0); g.lineTo(xx - 3, y0 - 8); g.moveTo(xx + 4, y0); g.lineTo(xx + 6, y0 - 6); }
      g.stroke();
      g.lineWidth = 3; g.beginPath(); g.moveTo(cx - hw - 22, y0); g.lineTo(cx, y0 - 74); g.lineTo(cx + hw + 22, y0); g.stroke();
      g.fillStyle = C('bg'); g.beginPath(); g.arc(cx, y0 - 66, 9, 0, Math.PI * 2); g.fill(); g.lineWidth = 2; g.stroke();
      top = y0 - 66;
    }
    /* a mark on the wall for each level */
    g.font = '700 15px ' + MONO; g.textAlign = 'center'; g.textBaseline = 'middle';
    for (let k = 1; k <= 4; k++) {
      const y = yOf(k); if (y < -30 || y > H + 30) continue;
      g.strokeStyle = INK; g.lineWidth = 2.4; g.beginPath(); g.moveTo(cx - hw, y); g.lineTo(cx - hw + 14, y); g.moveTo(cx + hw - 14, y); g.lineTo(cx + hw, y); g.stroke();
      g.fillStyle = C('bg'); g.fillRect(cx + hw + 10, y - 13, 26, 26); g.lineWidth = 1.6; g.strokeRect(cx + hw + 10, y - 13, 26, 26);
      g.fillStyle = INK; g.fillText(String(k), cx + hw + 23, y + 1);
    }
    /* the line and the bob, swinging a little while it travels */
    const by = H * 0.5 - 50, sw = 5 * Math.sin(p * 11) * Math.sin(Math.PI * clamp01(p)), bx = cx + sw;
    g.strokeStyle = INK; g.lineWidth = 1.6; g.beginPath(); g.moveTo(cx, top); g.lineTo(bx, by); g.stroke();
    g.save(); g.translate(bx, by);
    g.beginPath(); g.moveTo(-5, 0); g.lineTo(5, 0); g.lineTo(5, 7); g.lineTo(12, 14); g.lineTo(12, 24); g.lineTo(0, 50); g.lineTo(-12, 24); g.lineTo(-12, 14); g.lineTo(-5, 7); g.closePath();
    g.fillStyle = C('sheet'); g.fill(); g.lineWidth = 2; g.stroke();
    g.lineWidth = 1; g.beginPath(); for (let k = 0; k < 5; k++) { g.moveTo(2 + k * 2.2, 12 + k * 1.5); g.lineTo(1 + k * 1.2, 44 - k * 5.5); } g.stroke();
    g.restore();
    g.restore();
  }
  const list = Array.prototype.slice.call(document.querySelectorAll('[data-bumper-name]')).filter((b: Element) => MOVES[b.getAttribute('data-bumper-name') || '']) as HTMLElement[];
  let drawn = false, raf = 0;
  function refresh() {
    raf = 0;
    const H = window.innerHeight;
    for (const b of list) {
      const r = b.getBoundingClientRect();
      if (r.bottom <= 0 || r.top >= H || !r.height) continue;
      draw(b.getAttribute('data-bumper-name') || '', clamp01((H / 2 - r.top) / r.height), Math.max(0, r.top), Math.min(H, r.bottom));
      drawn = true; return;
    }
    if (drawn) { wipe(); drawn = false; }
  }
  const ask = () => { if (!raf) raf = requestAnimationFrame(refresh); };
  /* the bumper says where it is while the middle of the screen is inside it; the scroll covers its two ends */
  document.addEventListener('iw:bumper', ask);
  window.addEventListener('scroll', ask, { passive: true });
  window.addEventListener('resize', ask);
  refresh();
}

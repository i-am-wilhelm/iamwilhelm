/**
 * The flood. One canvas fixed behind the whole page. When the jar is tipped
 * the water comes up from the bottom of the screen; index cards and typed
 * sheets ride on it. Through the bumper the reader goes under: the surface
 * leaves by the top, the paper sinks, and the ink washes off it in threads.
 * Under the coda the water is deep and still, with the light coming down.
 * This is the only colour on the page, and the only light.
 */
import { clamp01, guardLoop, lerp, reduce, smooth } from '../kit';

type Leaf = { x: number; w: number; h: number; card: boolean; ph: number; rot: number; late: number; fall: number; lines: number[] };

export function mountFlood(coda: HTMLElement | null, scene: HTMLElement | null = null) {
  const cv = document.createElement('canvas');
  cv.className = 'ix-flood'; cv.setAttribute('aria-hidden', 'true');
  document.body.appendChild(cv);
  const c = cv.getContext('2d');
  if (!c) return { bump(_p: number) { /* no canvas */ } };
  const phone = matchMedia('(max-width:899px)');
  let W = 0, H = 0, dpr = 1;
  const size = () => {
    dpr = Math.min(window.devicePixelRatio || 1, phone.matches ? 1.5 : 2);
    W = window.innerWidth; H = window.innerHeight;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
  };
  size();

  /* the paper that floats: the same leaves every time */
  let seed = 41;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const leaves: Leaf[] = [];
  for (let i = 0; i < 26; i++) {
    const card = i % 3 !== 1;
    const lines: number[] = [];
    for (let k = 0; k < (card ? 3 : 8); k++) lines.push(0.45 + rnd() * 0.5);
    leaves.push({ x: (i + 0.2 + rnd() * 0.6) / 26, w: card ? 92 : 104, h: card ? 58 : 136, card, ph: rnd() * 6.28, rot: (rnd() - 0.5) * 0.5, late: rnd() * 0.55, fall: 0.5 + rnd() * 0.9, lines });
  }
  /* shuffle across the width so cards and sheets do not sort by size */
  leaves.forEach((l, i) => { l.x = ((i * 11) % 26 + 0.5 + (l.x * 26 - i - 0.5) * 0.8) / 26; });

  let level = 0, bp = 0, since = -1, wasFlood = false;
  const SURF = 0.86, TOP = 1.3;
  const target = () => {
    const past = !!coda && coda.getBoundingClientRect().top < window.innerHeight * 1.05;
    if (past) return TOP;
    return document.body.classList.contains('flood') ? lerp(SURF, TOP, smooth(bp)) : 0;
  };

  const leaf = (l: Leaf, x: number, y: number, r: number, k: number, wash: number, dim: number) => {
    c.save(); c.translate(x, y); c.rotate(r); c.scale(k, k);
    c.globalAlpha = dim;
    c.fillStyle = 'rgba(8,40,52,.28)'; c.fillRect(-l.w / 2 + 3, -l.h / 2 + 4, l.w, l.h);
    c.fillStyle = l.card ? '#f1f2ee' : '#f6f6f3'; c.fillRect(-l.w / 2, -l.h / 2, l.w, l.h);
    c.strokeStyle = 'rgba(21,23,26,.55)'; c.lineWidth = 1; c.strokeRect(-l.w / 2, -l.h / 2, l.w, l.h);
    const ink = 1 - wash;
    if (l.card) { c.fillStyle = `rgba(192,40,28,${0.85 * ink})`; c.fillRect(-l.w / 2 + 7, -l.h / 2 + 12, l.w - 14, 1.6); }
    c.fillStyle = `rgba(21,23,26,${0.82 * ink})`;
    const top = l.card ? -l.h / 2 + 21 : -l.h / 2 + 16, gap = l.card ? 10 : 13;
    l.lines.forEach((f, i) => c.fillRect(-l.w / 2 + 9, top + i * gap, (l.w - 18) * f, l.card ? 2.4 : 2.8));
    /* the ink leaving: threads going up from the sheet as it goes down */
    const out = wash * (1 - wash) * 4;
    if (out > 0.02) {
      c.strokeStyle = `rgba(14,22,28,${0.34 * out})`; c.lineWidth = 2.2; c.lineCap = 'round';
      for (let j = 0; j < 4; j++) {
        const sx = -l.w / 2 + 14 + j * (l.w - 28) / 3, len = (50 + j * 17) * (0.4 + wash);
        c.beginPath(); c.moveTo(sx, -l.h / 2 + 12);
        c.bezierCurveTo(sx + 12, -l.h / 2 - len * 0.35, sx - 14, -l.h / 2 - len * 0.7, sx + 6 * (j % 2 ? 1 : -1), -l.h / 2 - len);
        c.stroke();
      }
    }
    c.restore();
  };

  const draw = (t: number, dt: number) => {
    const tg = target(), flooded = tg > 0;
    if (flooded && !wasFlood) since = t;
    wasFlood = flooded;
    if (reduce) level = tg;
    else if (tg > level) { if (t - since > 1.15 || level > 0.02) level = Math.min(tg, level + dt * (level < SURF ? 0.5 : 2.2) + (tg - level) * dt * 1.2); }
    else if (tg < level) {
      /* it drains while the bearer's scene is in view; reached from anywhere else, the page is simply dry */
      const r = scene ? scene.getBoundingClientRect() : null;
      level = r && (r.bottom < 0 || r.top > window.innerHeight) ? tg : Math.max(tg, level - dt * 1.8);
    }
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.clearRect(0, 0, W, H);
    if (level <= 0.002) { if (!flooded) loop.stop(); running = flooded; return; }
    const sy = H * (1 - level);
    const under = clamp01((level - SURF) / (TOP - SURF)); /* 0 at the surface, 1 well under */
    const deep = coda ? clamp01((H - coda.getBoundingClientRect().top) / (H * 0.14)) : 0;
    const wave = (x: number) => sy + Math.sin(x * 0.012 + t * 1.1) * 5 + Math.sin(x * 0.031 - t * 0.8) * 2.6;
    const water = (alpha: number) => {
      const g = c.createLinearGradient(0, sy, 0, sy + H * 1.1);
      g.addColorStop(0, `rgba(27,122,146,${alpha})`); g.addColorStop(0.3, `rgba(14,94,115,${alpha})`); g.addColorStop(1, `rgba(12,86,106,${alpha})`);
      c.fillStyle = g;
      c.beginPath(); c.moveTo(0, H + 2); c.lineTo(0, wave(0));
      for (let x = 24; x <= W + 24; x += 24) c.lineTo(x, wave(x));
      c.lineTo(W, H + 2); c.closePath(); c.fill();
    };
    water(1);
    /* the paper: riding the surface, then going down */
    const n = phone.matches ? 13 : leaves.length, k = phone.matches ? 0.62 : 1;
    for (let i = 0; i < n; i++) {
      const l = leaves[i];
      const sink = clamp01((under * 1.6 - l.late) / 1.05);
      const x = l.x * W + Math.sin(t * 0.23 + l.ph) * 14;
      const ride = wave(x) + 4 + Math.sin(t * 0.9 + l.ph) * 2.5;
      const y = ride + sink * H * (0.34 + l.fall * 0.62) + (deep > 0 && coda ? Math.min(0, coda.getBoundingClientRect().top - H) * 0.1 : 0);
      const r = l.rot * (1 - sink * 0.4) + Math.sin(t * 0.5 + l.ph) * 0.05 + sink * l.rot * 1.6;
      leaf(l, x, y, r, k, clamp01(sink * 1.5), 1);
    }
    /* the water over what is under it, so the sunk paper goes the colour of the sea */
    c.save();
    c.beginPath(); c.moveTo(0, H + 2); c.lineTo(0, wave(0) + 7);
    for (let x = 24; x <= W + 24; x += 24) c.lineTo(x, wave(x) + 7);
    c.lineTo(W, H + 2); c.closePath(); c.clip();
    c.fillStyle = `rgba(12,86,106,${lerp(0.52, 0.945, Math.max(deep, under * 0.35))})`; c.fillRect(0, 0, W, H);
    /* light coming down through it */
    const la = lerp(0.075, 0.035, deep);
    for (let j = 0; j < 6; j++) {
      const bx = W * (0.08 + j * 0.17) + Math.sin(t * 0.17 + j * 1.7) * 30, bw = 40 + (j % 3) * 34, sl = H * 0.34;
      const g = c.createLinearGradient(0, sy, 0, sy + H * 1.05);
      g.addColorStop(0, `rgba(214,236,236,${la * 1.6})`); g.addColorStop(1, 'rgba(214,236,236,0)');
      c.fillStyle = g;
      c.beginPath(); c.moveTo(bx, sy - 8); c.lineTo(bx + bw, sy - 8); c.lineTo(bx + bw * 1.9 - sl, sy + H * 1.05); c.lineTo(bx - bw * 0.6 - sl, sy + H * 1.05); c.closePath(); c.fill();
    }
    /* the net of light just under the surface */
    c.strokeStyle = `rgba(214,236,236,${0.1 * (1 - under)})`; c.lineWidth = 1.2;
    for (let j = 0; j < 4 && under < 0.98; j++) {
      c.beginPath();
      for (let x = 0; x <= W + 30; x += 30) { const y = sy + 22 + j * 26 + Math.sin(x * 0.02 + t * (0.7 + j * 0.2) + j * 2) * (6 + j * 2); if (x) c.lineTo(x, y); else c.moveTo(x, y); }
      c.stroke();
    }
    c.restore();
    /* the surface itself: a bright line, a second under it, and glints */
    if (sy > -20) {
      c.strokeStyle = 'rgba(232,244,242,.9)'; c.lineWidth = 2; c.beginPath();
      for (let x = 0; x <= W + 12; x += 12) { if (x) c.lineTo(x, wave(x)); else c.moveTo(x, wave(x)); }
      c.stroke();
      c.strokeStyle = 'rgba(232,244,242,.32)'; c.lineWidth = 1.2; c.beginPath();
      for (let x = 0; x <= W + 12; x += 12) { const y = wave(x + 40) + 9; if (x) c.lineTo(x, y); else c.moveTo(x, y); }
      c.stroke();
      c.fillStyle = 'rgba(240,248,246,.75)';
      for (let j = 0; j < 14; j++) { const x = ((j * 137 + t * 9) % (W + 80)) - 40; c.fillRect(x, wave(x) + 14 + (j % 4) * 7, 14 + (j % 3) * 10, 1.4); }
    }
  };
  const loop = guardLoop(draw);
  let running = false;
  const wake = () => {
    if (reduce) { loop.once(); return; }
    if (!running && (target() > 0 || level > 0)) { running = true; loop.start(); }
  };
  addEventListener('scroll', wake, { passive: true });
  addEventListener('resize', () => { size(); wake(); if (reduce) loop.once(); });
  new MutationObserver(wake).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { loop.stop(); running = false; } else wake(); });
  wake();
  return { bump(p: number) { bp = p; wake(); } };
}

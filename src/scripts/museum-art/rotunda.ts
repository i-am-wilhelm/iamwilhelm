/**
 * The Foyer: the rotunda, seen from the floor.
 *
 * A coffered dome in the wall's own stone, lit from one side, with a bronze
 * zodiac band round the eye and the sky through it. The headline stands in
 * the eye. The band is a chart: the Ascendant at nine o'clock, the houses
 * running the way a chart runs, and a stud for each body at its own degree
 * (src/scripts/natal/chart.michael.ts), so Saturn sits at the crown. Nothing
 * on the page says so.
 *
 * In the eye stands the mark: the M of the logo (public/brand/m-mark.png,
 * cut from the logo itself) on a waterline, and under it the same letter in
 * the water, which reads as the W. The page says where it goes: the canvas
 * reads the box of [data-mark] and stands the letter on a line 60% down it.
 *
 * Smoke and embers go up to the eye (./fumigation). In the Mysteries
 * (html[data-mode='mysteries']) the dome is under night: the stone goes
 * dark, the eye shows stars, the letter is lit, the smoke burns in colour.
 *
 * The doors page hangs the same eye on the wall as a medallion
 * (./oculus), with this file's band engraving and letter tints.
 *
 * The dome is painted once per size and mode; each frame lays it down and
 * adds what moves: the sky, the water, the patch of light that crosses the
 * coffers, the band turning with the scroll, the smoke.
 */
import { TAU, clamp01, hash, lerp, noise, reduce } from '../scroll-art/kit';
import { GLYPHS, SIGNS } from '../../components/museum/zodiac';
import { CHART } from '../natal/chart.michael';
import { layer, mountStage, rgba } from './stage';
import { makeFumigation } from './fumigation';
import { makeMwWater } from './mw-water';

export const MARK_SRC = '/brand/m-mark.png', MARK_ASPECT = 729 / 572;
export const isNight = () => document.documentElement.dataset.mode === 'mysteries';

/* stone, bronze and sky */
const STONE = [238, 229, 211], GILT = '176,138,67', BRIGHT = '236,212,150', DEEP = '96,70,22', SHADE = '70,52,24';
/* the light travels down and to the right */
const LX = 0.58, LY = 0.81;
const N = 24, Q = 1 + TAU / N;
/* how far down [data-mark] the waterline runs: halfway, so the W has the M's full height */
const LINE = 0.5;

const tone = (k: number, b: number) => {
  /* k: how deep the step is (0 the rib, 3 the floor); b: -1 in shadow .. 1 lit */
  const d = 1 - k * 0.055, f = b >= 0 ? 1 + b * 0.07 : 1 + b * 0.17;
  return 'rgb(' + STONE.map((v, i) => Math.round(Math.min(255, v * d * f * (i === 2 ? 1 - k * 0.012 : 1)))).join(',') + ')';
};

type Eye = { cy: number; r?: number; need?: number };
function geometry(w: number, h: number, eye?: Eye) {
  const cx = w / 2, cy = eye?.cy ?? h / 2;
  const base = Math.max(Math.min(w * 0.46, h * 0.43), Math.min(w * 0.54, h * 0.37));
  const R0 = eye?.r ?? Math.max(base, eye?.need ?? 0);
  return { cx, cy, R0, lip: R0 * 1.045, band: R0 * 1.3, R1: R0 * 1.37 };
}

/** One wall of a coffer step: the strip between an outer and an inner polar quad on one side. */
function wall(c: CanvasRenderingContext2D, side: number, o: number[], i: number[]) {
  const P = (r: number, a: number) => [Math.cos(a) * r, Math.sin(a) * r];
  c.beginPath();
  if (side === 0) { c.arc(0, 0, o[0], o[2], o[3]); c.arc(0, 0, i[0], i[3], i[2], true); }
  else if (side === 1) { c.arc(0, 0, o[1], o[2], o[3]); c.arc(0, 0, i[1], i[3], i[2], true); }
  else {
    const a = side === 2 ? 2 : 3, p = [P(o[0], o[a]), P(o[1], o[a]), P(i[1], i[a]), P(i[0], i[a])];
    c.moveTo(p[0][0], p[0][1]); for (let k = 1; k < 4; k++) c.lineTo(p[k][0], p[k][1]);
  }
  c.closePath();
}

function paintDome(c: CanvasRenderingContext2D, w: number, h: number, eye?: Eye) {
  const g = geometry(w, h, eye), far = Math.hypot(Math.max(g.cx, w - g.cx), Math.max(g.cy, h - g.cy)) + 4;
  c.fillStyle = tone(0, 0); c.fillRect(0, 0, w, h);
  c.save(); c.translate(g.cx, g.cy);
  /* a plain course between the band and the first ring of coffers */
  let ra = g.R1 * 1.03;
  for (let ring = 0; ra < far; ring++) {
    const rb = ra * Q, gap = (rb - ra) * 0.1, off = (ring % 2) * 0;
    for (let j = 0; j < N; j++) {
      const a0 = (j / N) * TAU + off, a1 = a0 + TAU / N, am = (a0 + a1) / 2;
      const ux = Math.cos(am), uy = Math.sin(am), rad = ux * LX + uy * LY, tan = -uy * LX + ux * LY;
      const rm = (ra + rb) / 2;
      let o = [ra + gap, rb - gap, a0 + gap / rm, a1 - gap / rm];
      /* the cell's cast shadow: the lit rib throws a little dark into the recess */
      for (let k = 0; k < 3; k++) {
        const d = (rb - ra) * (0.085 - k * 0.012);
        const i = [o[0] + d, o[1] - d, o[2] + d / rm, o[3] - d / rm];
        /* inner wall faces outward along -u, outer along +u */
        wall(c, 0, o, i); c.fillStyle = tone(k + 0.5, -rad); c.fill();
        wall(c, 1, o, i); c.fillStyle = tone(k + 0.5, rad); c.fill();
        wall(c, 2, o, i); c.fillStyle = tone(k + 0.5, -tan); c.fill();
        wall(c, 3, o, i); c.fillStyle = tone(k + 0.5, tan); c.fill();
        /* the tread of the step */
        c.beginPath(); c.arc(0, 0, i[0], i[2], i[3]); c.arc(0, 0, i[1], i[3], i[2], true); c.closePath();
        c.fillStyle = tone(k + 1, 0); c.fill();
        /* a hairline where each wall meets its tread */
        c.strokeStyle = rgba(SHADE, 0.1); c.lineWidth = 0.6; c.stroke();
        o = i;
      }
      /* a bronze rosette on the floor of each coffer */
      const s = Math.min(o[1] - o[0], (o[3] - o[2]) * rm) * 0.2, px = ux * rm, py = uy * rm;
      if (s > 2.2) {
        c.beginPath(); c.arc(px + LX * s * 0.35, py + LY * s * 0.35, s * 1.05, 0, TAU); c.fillStyle = rgba(SHADE, 0.22); c.fill();
        for (let p = 0; p < 8; p++) {
          const pa = am + (p / 8) * TAU;
          c.beginPath(); c.ellipse(px + Math.cos(pa) * s * 0.62, py + Math.sin(pa) * s * 0.62, s * 0.46, s * 0.24, pa, 0, TAU);
          c.fillStyle = rgba(Math.cos(pa) * -LX + Math.sin(pa) * -LY > 0 ? BRIGHT : GILT, 0.95); c.fill();
          c.strokeStyle = rgba(DEEP, 0.45); c.lineWidth = 0.5; c.stroke();
        }
        const rg = c.createRadialGradient(px - LX * s * 0.2, py - LY * s * 0.2, 0, px, py, s * 0.42);
        rg.addColorStop(0, '#fbeec4'); rg.addColorStop(0.6, 'rgb(' + GILT + ')'); rg.addColorStop(1, 'rgb(' + DEEP + ')');
        c.beginPath(); c.arc(px, py, s * 0.4, 0, TAU); c.fillStyle = rg; c.fill();
      }
    }
    ra = rb;
  }
  /* the dome falls away from the light: darker toward the springing, and on the side the sun has left */
  const ao = c.createRadialGradient(0, 0, g.R1, 0, 0, far);
  ao.addColorStop(0, rgba(SHADE, 0)); ao.addColorStop(0.55, rgba(SHADE, 0.12)); ao.addColorStop(1, rgba(SHADE, 0.34));
  c.fillStyle = ao; c.fillRect(-g.cx, -g.cy, w, h);
  const side = c.createLinearGradient(-LX * far, -LY * far, LX * far, LY * far);
  side.addColorStop(0, rgba(SHADE, 0.2)); side.addColorStop(0.45, rgba(SHADE, 0)); side.addColorStop(1, 'rgba(255,250,236,0.2)');
  c.fillStyle = side; c.fillRect(-g.cx, -g.cy, w, h);

  /* the band's shadow on the stone */
  c.save();
  c.shadowColor = rgba(SHADE, 0.55); c.shadowBlur = g.R0 * 0.09; c.shadowOffsetX = LX * g.R0 * 0.035; c.shadowOffsetY = LY * g.R0 * 0.035;
  c.beginPath(); c.arc(0, 0, g.band, 0, TAU); c.arc(0, 0, g.lip, 0, TAU, true); c.fillStyle = 'rgb(' + GILT + ')'; c.fill('evenodd');
  c.restore();
  /* the bronze: a ring that takes the light on the side it comes from */
  const la = Math.atan2(-LY, -LX);
  const metal = (bright: number) => {
    if (typeof c.createConicGradient !== 'function') return 'rgb(' + GILT + ')';
    const m = c.createConicGradient(la, 0, 0);
    const stops: [number, string][] = [[0, '#f3dfa6'], [0.07, '#d9b970'], [0.2, '#b08a43'], [0.36, '#8a6a2c'], [0.5, '#6b4f1c'], [0.62, '#8a6a2c'], [0.74, '#b9954c'], [0.8, '#dcc07a'], [0.86, '#b08a43'], [0.95, '#d9b970'], [1, '#f3dfa6']];
    for (const [p, col] of stops) m.addColorStop(p, bright < 1 ? col : col);
    return m;
  };
  c.beginPath(); c.arc(0, 0, g.band, 0, TAU); c.arc(0, 0, g.lip, 0, TAU, true); c.fillStyle = metal(1); c.fill('evenodd');
  /* two raised mouldings and their bevels */
  for (const [r, wd] of [[g.band - g.R0 * 0.012, g.R0 * 0.02], [g.lip + g.R0 * 0.012, g.R0 * 0.018]] as const) {
    c.beginPath(); c.arc(-LX * 0.8, -LY * 0.8, r, 0, TAU); c.strokeStyle = 'rgba(255,244,205,0.75)'; c.lineWidth = wd; c.stroke();
    c.beginPath(); c.arc(LX * 0.8, LY * 0.8, r, 0, TAU); c.strokeStyle = rgba(DEEP, 0.5); c.lineWidth = wd; c.stroke();
    c.beginPath(); c.arc(0, 0, r, 0, TAU); c.strokeStyle = 'rgb(' + GILT + ')'; c.lineWidth = wd * 0.8; c.stroke();
  }
  /* the eye's own lip of stone, lit where the light lands inside it */
  if (typeof c.createConicGradient === 'function') {
    const m = c.createConicGradient(Math.atan2(LY, LX), 0, 0);
    m.addColorStop(0, '#fffaf0'); m.addColorStop(0.25, tone(1, 0)); m.addColorStop(0.5, tone(3, -1)); m.addColorStop(0.75, tone(1, 0)); m.addColorStop(1, '#fffaf0');
    c.fillStyle = m;
  } else c.fillStyle = tone(1, 0);
  c.beginPath(); c.arc(0, 0, g.lip, 0, TAU); c.arc(0, 0, g.R0, 0, TAU, true); c.fill('evenodd');
  c.beginPath(); c.arc(0, 0, g.R0, 0, TAU); c.strokeStyle = rgba(SHADE, 0.28); c.lineWidth = 1; c.stroke();
  c.restore();
}

/** The engraving on the band, in the band's own frame (centre at 0,0), turned as one piece. */
export function paintBand(c: CanvasRenderingContext2D, size: number, R0: number) {
  const lip = R0 * 1.045 + R0 * 0.03, band = R0 * 1.3 - R0 * 0.03, mid = (lip + band) / 2, ht = band - lip;
  c.translate(size / 2, size / 2);
  const ang = (lon: number) => Math.PI - ((lon - CHART.asc) * Math.PI) / 180;
  const cut = (draw: () => void, wd: number) => {
    /* an engraved line: a bright lower edge under a dark cut */
    c.save(); c.translate(LX * 0.9, LY * 0.9); c.strokeStyle = 'rgba(255,242,200,0.7)'; c.lineWidth = wd; draw(); c.restore();
    c.strokeStyle = 'rgba(60,42,10,0.9)'; c.lineWidth = wd; draw();
  };
  c.lineCap = 'round'; c.lineJoin = 'round';
  /* the degrees, on the outer edge */
  cut(() => {
    c.beginPath();
    for (let d = 0; d < 360; d += 2) {
      const a = ang(d), len = d % 30 === 0 ? 0 : d % 10 === 0 ? ht * 0.2 : ht * 0.1;
      if (!len) continue;
      c.moveTo(Math.cos(a) * band, Math.sin(a) * band); c.lineTo(Math.cos(a) * (band - len), Math.sin(a) * (band - len));
    }
    c.stroke();
  }, Math.max(0.8, R0 * 0.0028));
  /* the twelve divisions */
  cut(() => {
    c.beginPath();
    for (let i = 0; i < 12; i++) { const a = ang(i * 30); c.moveTo(Math.cos(a) * lip, Math.sin(a) * lip); c.lineTo(Math.cos(a) * band, Math.sin(a) * band); }
    c.stroke();
  }, Math.max(1, R0 * 0.004));
  /* the signs, upright to the centre */
  const gs = ht * 0.5;
  SIGNS.forEach((sign, i) => {
    const a = ang(i * 30 + 15), p = new Path2D(GLYPHS[sign]);
    c.save();
    c.translate(Math.cos(a) * (mid - ht * 0.04), Math.sin(a) * (mid - ht * 0.04)); c.rotate(a + Math.PI / 2);
    c.scale(gs / 24, gs / 24); c.translate(-12, -12);
    c.save(); c.translate(0.9, 0.9); c.strokeStyle = 'rgba(255,242,200,0.75)'; c.lineWidth = 2.1; c.stroke(p); c.restore();
    c.strokeStyle = 'rgba(52,36,8,0.95)'; c.lineWidth = 2.1; c.stroke(p);
    c.restore();
  });
  /* a stud for each body, at its degree; the lights are larger */
  const big: Record<string, number> = { sun: 1.5, moon: 1.35, saturn: 1.2, venus: 1.1 };
  for (const [id, b] of Object.entries(CHART.bodies)) {
    if (id === 'mercury' || id === 'vesta') continue;
    const a = ang(b.lon), r = lip + ht * 0.13, s = R0 * 0.0125 * (big[id] ?? 0.85), x = Math.cos(a) * r, y = Math.sin(a) * r;
    c.beginPath(); c.arc(x + LX * s * 0.5, y + LY * s * 0.5, s * 1.15, 0, TAU); c.fillStyle = 'rgba(50,34,8,0.55)'; c.fill();
    const rg = c.createRadialGradient(x - LX * s * 0.4, y - LY * s * 0.4, 0, x, y, s);
    if (id === 'moon') { rg.addColorStop(0, '#ffffff'); rg.addColorStop(0.6, '#d9d6cc'); rg.addColorStop(1, '#8d8878'); }
    else { rg.addColorStop(0, '#fff6d6'); rg.addColorStop(0.55, '#e3c379'); rg.addColorStop(1, '#7a5a1f'); }
    c.beginPath(); c.arc(x, y, s, 0, TAU); c.fillStyle = rg; c.fill();
    if (id === 'saturn') { c.beginPath(); c.ellipse(x, y, s * 1.9, s * 0.55, a + Math.PI / 2 + 0.35, 0, TAU); c.strokeStyle = 'rgba(52,36,8,0.9)'; c.lineWidth = Math.max(0.8, s * 0.22); c.stroke(); }
  }
  /* the two angles: a small arrowhead at the Ascendant, a crown notch at the Midheaven */
  for (const lon of [CHART.asc, CHART.mc]) {
    const a = ang(lon), x = Math.cos(a) * (lip - R0 * 0.012), y = Math.sin(a) * (lip - R0 * 0.012), s = R0 * 0.018;
    c.save(); c.translate(x, y); c.rotate(a);
    c.beginPath(); c.moveTo(s, 0); c.lineTo(-s * 0.7, -s * 0.7); c.lineTo(-s * 0.7, s * 0.7); c.closePath();
    c.fillStyle = 'rgba(96,70,22,0.9)'; c.fill(); c.restore();
  }
}


/** A canvas the size of the mark, the letter filled with a colour (or a gradient). */
export function tinted(img: HTMLImageElement, fill: (c: CanvasRenderingContext2D, w: number, h: number) => void) {
  const cv = document.createElement('canvas'); cv.width = img.naturalWidth; cv.height = img.naturalHeight;
  const c = cv.getContext('2d');
  if (c) { c.drawImage(img, 0, 0); c.globalCompositeOperation = 'source-in'; fill(c, cv.width, cv.height); }
  return cv;
}

export function mountRotunda(cv: HTMLCanvasElement | null) {
  if (!cv) return;
  const foyer = cv.closest<HTMLElement>('.foyer');
  const inner = foyer?.querySelector<HTMLElement>('[data-eye-all]') ?? null, eyeBox = foyer?.querySelector<HTMLElement>('[data-eye]') ?? null, markBox = foyer?.querySelector<HTMLElement>('[data-mark]') ?? null;
  const phone = matchMedia('(max-width: 640px)');
  const dome: { cv?: HTMLCanvasElement; key?: string } = {}, band: { cv?: HTMLCanvasElement; key?: string } = {};
  const smoke = makeFumigation();
  let turn = 0, goal = 0, mx = 0, my = 0, tx = 0, ty = 0;
  const onScroll = () => { goal = (window.scrollY / Math.max(window.innerHeight, 1)) * 0.52; };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  if (!reduce) addEventListener('pointermove', (e) => { tx = e.clientX / innerWidth - 0.5; ty = e.clientY / innerHeight - 0.5; }, { passive: true });

  /* the letter, in the colours each light gives it */
  const marks: Record<string, HTMLCanvasElement> = {};
  const refl = document.createElement('canvas');
  const img = new Image();
  img.onload = () => {
    marks.dayM = tinted(img, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#2c261c'); g.addColorStop(1, '#16130f'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
    marks.dayW = tinted(img, (c, w, h) => { c.fillStyle = '#82601f'; c.fillRect(0, 0, w, h); });
    marks.nightM = tinted(img, (c, w, h) => { c.fillStyle = '#f3ead8'; c.fillRect(0, 0, w, h); });
    marks.nightW = tinted(img, (c, w, h) => { c.fillStyle = '#c9a45c'; c.fillRect(0, 0, w, h); });
    stage?.redraw();
  };
  img.src = MARK_SRC;

  /* the mark in water (./mw-water); without WebGL the drawing below stands in */
  const water = makeMwWater(() => stage?.redraw());
  if (water && foyer && !reduce) {
    const at = (e: PointerEvent, k: number) => { const o = cv.getBoundingClientRect(); water.touch(e.clientX - o.left, e.clientY - o.top, k); };
    foyer.addEventListener('pointermove', (e) => at(e, 0.55), { passive: true });
    foyer.addEventListener('pointerdown', (e) => at(e, 1), { passive: true });
  }

  const stage = mountStage(cv, (c, w, h, t) => {
    const o = cv.getBoundingClientRect(), night = isNight(), dpr = c.getTransform().a || 1;
    const box = (el: HTMLElement | null) => { if (!el) return null; const r = el.getBoundingClientRect(); return r.height ? { x: r.left - o.left, y: r.top - o.top, w: r.width, h: r.height } : null; };
    const eb = box(phone.matches ? eyeBox : inner), mb = box(markBox);
    let eye: Eye | undefined;
    if (eb && phone.matches) eye = { cy: eb.y + eb.h / 2, r: eb.h / 2 };
    else if (eb && inner) {
      /* the eye must clear every line of words: the farthest corner of any of them from its centre */
      const cy0 = eb.y + eb.h / 2;
      let need = eb.h / 2;
      inner.querySelectorAll<HTMLElement>('h1, .foyer__kicker, .foyer__name, .foyer__roles > span, .foyer__titles > span, .foyer__enter').forEach((el) => {
        const r = box(el);
        if (r) need = Math.max(need, Math.hypot(Math.max(Math.abs(r.x - w / 2), Math.abs(r.x + r.w - w / 2)), Math.max(Math.abs(r.y - cy0), Math.abs(r.y + r.h - cy0))));
      });
      eye = { cy: cy0, need: need + 20 };
    }
    const g = geometry(w, h, eye);
    turn = reduce ? goal : turn + (goal - turn) * 0.07; mx += (tx - mx) * 0.05; my += (ty - my) * 0.05;
    const zoom = 1 + Math.min(0.1, turn * 0.16);

    /* ---- through the eye: sky, water, the letter and its other self ---- */
    c.save();
    c.beginPath(); c.arc(g.cx, g.cy, g.R0 * zoom + 2, 0, TAU); c.clip();
    const E = g.R0 * 1.2, wl = mb ? mb.y + mb.h * LINE : g.cy;
    const r = g.R0 * zoom + 2, live = mb && water ? water.paint({ cx: g.cx, cy: g.cy, r, wl, cap: mb.h * LINE, night, t, dpr, still: reduce }) : null;
    foyer?.classList.toggle('is-mw', !!live); /* the words in the eye go light over the water */
    if (live) c.drawImage(live, g.cx - r, g.cy - r, r * 2, r * 2);
    else {
    if (night) {
      const sky = c.createLinearGradient(0, g.cy - g.R0, 0, wl);
      sky.addColorStop(0, '#1f2f3e'); sky.addColorStop(1, '#141c26');
      c.fillStyle = sky; c.fillRect(g.cx - E, g.cy - E, E * 2, E * 2);
      for (let i = 0; i < 46; i++) {
        const a = hash(i * 3.1 + 1) * TAU, rr = Math.sqrt(hash(i * 7.3 + 2)) * g.R0 * 0.97, x = g.cx + Math.cos(a) * rr, y = g.cy + Math.sin(a) * rr;
        if (y > wl - 4) continue;
        const tw = 0.45 + 0.55 * Math.sin(t * (0.6 + hash(i) * 1.6) + i * 2.7);
        c.beginPath(); c.arc(x, y, 0.6 + hash(i + 5) * 1.3, 0, TAU); c.fillStyle = rgba('226,232,240', 0.25 + tw * 0.6); c.fill();
      }
    } else {
      const sky = c.createRadialGradient(g.cx - LX * g.R0 * 0.5, g.cy - LY * g.R0 * 0.6, 0, g.cx, g.cy, g.R0 * 1.25);
      sky.addColorStop(0, '#fffdf7'); sky.addColorStop(0.55, '#f8f3e6'); sky.addColorStop(1, '#e7e6dc');
      c.fillStyle = sky; c.fillRect(g.cx - E, g.cy - E, E * 2, E * 2);
    }
    /* cloud, thin and high, crossing slowly (kept above the water) */
    c.save(); c.beginPath(); c.rect(g.cx - E, g.cy - E, E * 2, wl - (g.cy - E)); c.clip();
    for (let i = 0; i < 7; i++) {
      const sp = 0.006 + hash(i + 3) * 0.008, u = ((hash(i * 7 + 1) + t * sp) % 1) * 2.6 - 1.3;
      const x = g.cx + u * g.R0 - mx * g.R0 * 0.08, y = g.cy + (hash(i * 3 + 5) - 0.75) * g.R0 * 1.1 + Math.sin(t * 0.05 + i) * 6 - my * g.R0 * 0.05;
      const rx = g.R0 * (0.36 + hash(i + 11) * 0.34), ry = rx * (0.16 + hash(i + 2) * 0.1);
      c.save(); c.translate(x, y); c.scale(1, ry / rx);
      const cg = c.createRadialGradient(0, 0, 0, 0, 0, rx);
      const cool = night ? '120,140,170' : i % 2 ? '206,214,220' : '255,255,255';
      cg.addColorStop(0, rgba(cool, night ? 0.12 : i % 2 ? 0.34 : 0.75)); cg.addColorStop(1, rgba(cool, 0));
      c.fillStyle = cg; c.fillRect(-rx, -rx, rx * 2, rx * 2); c.restore();
    }
    c.restore();
    /* the water: still enough to hold a letter */
    const depth = g.cy + g.R0 - wl;
    if (depth > 4) {
      const wg = c.createLinearGradient(0, wl, 0, wl + depth);
      if (night) { wg.addColorStop(0, '#1b2026'); wg.addColorStop(0.3, '#0c0f13'); wg.addColorStop(1, '#07090c'); }
      else { wg.addColorStop(0, 'rgba(126,138,142,0.34)'); wg.addColorStop(0.35, 'rgba(160,166,160,0.16)'); wg.addColorStop(1, 'rgba(200,196,180,0.05)'); }
      c.fillStyle = wg; c.fillRect(g.cx - E, wl, E * 2, depth + 4);
      for (let i = 0; i < 26; i++) {
        const v = hash(i * 2.3 + 7), y = wl + 6 + v * v * depth * 0.95, len = g.R0 * (0.06 + hash(i + 4) * 0.16) * (0.6 + v);
        const x = g.cx + ((hash(i * 5.1 + 3) + t * 0.004 * (i % 2 ? 1 : -1)) % 1 - 0.5) * g.R0 * 1.9;
        c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + len / 2, y - 1.6, x + len, y);
        c.strokeStyle = night ? rgba('200,206,214', 0.1 + (1 - v) * 0.14) : rgba('90,96,98', 0.1 + (1 - v) * 0.16); c.lineWidth = 1; c.stroke();
      }
    }
    if (mb) {
      const mh = mb.h * LINE, mw = mh * MARK_ASPECT, x0 = g.cx - mw / 2, M = night ? marks.nightM : marks.dayM, W = night ? marks.nightW : marks.dayW;
      if (M && W) {
        /* the other self: the letter turned over in the water, each row of it moved by the swell */
        const rh = Math.min(mh * 0.86, depth), pad = Math.ceil(mw * 0.06), rw = Math.ceil(mw + pad * 2), sh = W.height;
        if (rh > 2) {
          const rc = refl.getContext('2d'), pw = Math.round(rw * dpr), ph = Math.round(rh * dpr);
          if (rc) {
            if (refl.width !== pw || refl.height !== ph) { refl.width = pw; refl.height = ph; }
            rc.setTransform(1, 0, 0, 1, 0, 0); rc.globalCompositeOperation = 'source-over'; rc.clearRect(0, 0, pw, ph);
            for (let y = 0; y < ph; y++) {
              const v = y / ph, amp = mw * dpr * (0.004 + v * 0.034);
              const dx = Math.sin(v * 15 + t * 1.25) * amp + Math.sin(v * 37 - t * 1.9) * amp * 0.35;
              rc.drawImage(W, 0, sh * (1 - ((y + 1) / ph) * (rh / mh)), W.width, Math.max(1, (sh / ph) * (rh / mh)), pad * dpr + dx, y, mw * dpr, 1);
            }
            const fg = rc.createLinearGradient(0, 0, 0, ph);
            fg.addColorStop(0, 'rgba(0,0,0,' + (night ? 0.8 : 0.85) + ')'); fg.addColorStop(0.55, 'rgba(0,0,0,0.42)'); fg.addColorStop(1, 'rgba(0,0,0,0)');
            rc.globalCompositeOperation = 'destination-in'; rc.fillStyle = fg; rc.fillRect(0, 0, pw, ph);
            c.drawImage(refl, x0 - pad, wl, rw, rh);
          }
        }
        c.globalAlpha = 1;
        /* the letter itself, standing on the line */
        if (night) { c.save(); c.shadowColor = 'rgba(243,234,216,0.55)'; c.shadowBlur = mh * 0.09; c.drawImage(M, x0, wl - mh, mw, mh); c.restore(); }
        else { c.save(); c.shadowColor = 'rgba(70,52,24,0.3)'; c.shadowBlur = mh * 0.05; c.shadowOffsetY = 2; c.drawImage(M, x0, wl - mh, mw, mh); c.restore(); }
      }
      /* the waterline, bright where the sky meets it */
      const hl = c.createLinearGradient(g.cx - g.R0, 0, g.cx + g.R0, 0), hc = night ? '250,240,214' : '150,116,44';
      hl.addColorStop(0, rgba(hc, 0)); hl.addColorStop(0.12, rgba(hc, night ? 0.95 : 0.8)); hl.addColorStop(0.88, rgba(hc, night ? 0.95 : 0.8)); hl.addColorStop(1, rgba(hc, 0));
      if (night) { c.fillStyle = rgba(hc, 0.14); c.fillRect(g.cx - g.R0, wl - 4, g.R0 * 2, 8); }
      c.fillStyle = hl; c.fillRect(g.cx - g.R0, wl - 0.9, g.R0 * 2, night ? 2.2 : 1.6);
    }
    }
    /* the rim's shadow falls into the eye on the side the light comes from */
    const rim = c.createRadialGradient(g.cx + LX * g.R0 * 0.1, g.cy + LY * g.R0 * 0.1, g.R0 * 0.86, g.cx, g.cy, g.R0 * 1.02);
    rim.addColorStop(0, rgba(night ? '0,0,0' : SHADE, 0)); rim.addColorStop(1, rgba(night ? '0,0,0' : SHADE, night ? 0.5 : 0.2));
    c.fillStyle = rim; c.fillRect(g.cx - E, g.cy - E, E * 2, E * 2);
    c.restore();

    /* ---- the dome, with the eye cut out of it ---- */
    const key = w + 'x' + h + ':' + g.cy.toFixed(0) + ':' + g.R0.toFixed(1) + (night ? ':n' : ':d');
    const d = layer(dome, key, w, h, dpr, (c2) => {
      paintDome(c2, w, h, eye);
      if (night) {
        /* under night the stone keeps its carving and loses its day */
        c2.globalCompositeOperation = 'multiply'; c2.fillStyle = '#39415a'; c2.fillRect(0, 0, w, h);
        c2.globalCompositeOperation = 'source-over';
      }
      c2.globalCompositeOperation = 'destination-out';
      c2.beginPath(); c2.arc(g.cx, g.cy, g.R0, 0, TAU); c2.fill();
      c2.globalCompositeOperation = 'source-over';
    });
    c.save(); c.translate(g.cx, g.cy); c.scale(zoom, zoom); c.translate(-g.cx, -g.cy);
    c.drawImage(d, 0, 0, w, h);
    /* the engraving turns with the scroll */
    const size = Math.ceil(g.band * 2 + 8);
    const b = layer(band, size + ':' + g.R0.toFixed(1), size, size, dpr, (c2) => paintBand(c2, size, g.R0));
    c.translate(g.cx, g.cy); c.rotate(turn); c.globalAlpha = night ? 0.7 : 1; c.drawImage(b, -size / 2, -size / 2, size, size); c.globalAlpha = 1;
    c.restore();

    /* the patch of light on the coffers: the eye thrown on the far side of the dome, creeping round */
    const pa = Math.atan2(LY, LX) + Math.sin(t * 0.03) * 0.22 + mx * 0.25, pr = g.R0 * (2.05 + my * 0.12);
    const sx = g.cx + Math.cos(pa) * pr, sy = g.cy + Math.sin(pa) * pr, lit = night ? '170,190,230' : '255,247,222';
    c.save(); c.translate(sx, sy); c.rotate(pa); c.scale(1.5, 1);
    if (night) c.globalCompositeOperation = 'lighter';
    const sun = c.createRadialGradient(0, 0, g.R0 * 0.2, 0, 0, g.R0 * 0.78);
    sun.addColorStop(0, rgba(lit, night ? 0.2 : 0.62)); sun.addColorStop(0.7, rgba(lit, night ? 0.08 : 0.3)); sun.addColorStop(1, rgba(lit, 0));
    c.fillStyle = sun; c.fillRect(-g.R0, -g.R0, g.R0 * 2, g.R0 * 2); c.restore();

    /* a glint that rides the bronze */
    const ga = Math.atan2(-LY, -LX) + Math.sin(t * 0.11) * 0.16 + turn * 0.3 - mx * 0.5;
    const gx = g.cx + Math.cos(ga) * (g.R0 * 1.17) * zoom, gy = g.cy + Math.sin(ga) * (g.R0 * 1.17) * zoom;
    const gl = c.createRadialGradient(gx, gy, 0, gx, gy, g.R0 * 0.3);
    gl.addColorStop(0, 'rgba(255,250,225,0.5)'); gl.addColorStop(1, 'rgba(255,250,225,0)');
    c.save(); c.beginPath(); c.arc(g.cx, g.cy, g.band * zoom, 0, TAU); c.arc(g.cx, g.cy, g.lip * zoom, 0, TAU, true); c.clip('evenodd');
    c.fillStyle = gl; c.fillRect(gx - g.R0 * 0.3, gy - g.R0 * 0.3, g.R0 * 0.6, g.R0 * 0.6); c.restore();

    /* the fumigation: smoke and embers on their way up to the eye */
    smoke(c, { cx: g.cx, cy: g.cy, R0: g.R0, w, h, t: reduce ? 7 : t, night });
  });
  addEventListener('iw:mode', () => stage?.redraw());
  foyer?.classList.add('is-art');
  return stage;
}

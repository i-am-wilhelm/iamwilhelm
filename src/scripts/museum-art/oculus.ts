/**
 * The doors page's oculus: the eye of the Foyer's dome, taken down from the
 * ceiling and hung on the wall as a medallion (/doors/).
 *
 * The same pieces as the rotunda (./rotunda): the bronze band engraved with
 * the chart (paintBand), the M standing on the waterline and its other self
 * in the water, which reads as the W, and the fumigation going up to the
 * eye (./fumigation). Here the band is the whole frame, the stone is the
 * wall the medallion hangs on, and the eye is a pool you can touch: a press
 * on the medallion sends rings across the water and sets the W swimming,
 * then lets it settle. Please touch the exhibits.
 *
 * In the Mysteries (html[data-mode='mysteries']) the sky in the eye goes to
 * night and shows stars, the letter is lit, and the smoke burns in colour.
 *
 * The box of [data-oculus-eye] places the medallion: its centre is the eye's
 * centre and its width is the band's outer edge. Under reduced motion the
 * picture is drawn whole and still; a press does nothing to it.
 */
import { TAU, hash, reduce } from '../scroll-art/kit';
import { layer, mountStage, rgba } from './stage';
import { makeFumigation } from './fumigation';
import { makeMwWater } from './mw-water';
import { MARK_ASPECT, MARK_SRC, isNight, paintBand, tinted } from './rotunda';

const LX = 0.58, LY = 0.81;
const GILT = '176,138,67', DEEP = '96,70,22', SHADE = '70,52,24';

/** The bronze stops, round the ring from the side the light comes from. */
const METAL: [number, string][] = [
  [0, '#f3dfa6'], [0.07, '#d9b970'], [0.2, '#b08a43'], [0.36, '#8a6a2c'], [0.5, '#6b4f1c'], [0.62, '#8a6a2c'],
  [0.74, '#b9954c'], [0.8, '#dcc07a'], [0.86, '#b08a43'], [0.95, '#d9b970'], [1, '#f3dfa6'],
];

type Ring = { x: number; y: number; t0: number };

export function mountOculus(cv: HTMLCanvasElement | null, eyeBox: HTMLElement | null) {
  if (!cv || !eyeBox) return null;
  const smoke = makeFumigation();
  const band: { cv?: HTMLCanvasElement; key?: string } = {};
  const marks: Record<string, HTMLCanvasElement> = {};
  const refl = document.createElement('canvas');
  const rings: Ring[] = [];
  let stir = 0, clock = 0, last = 0, turn = 0, goal = 0, mx = 0, my = 0, tx = 0, ty = 0;

  const img = new Image();
  img.onload = () => {
    marks.dayM = tinted(img, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#2c261c'); g.addColorStop(1, '#16130f'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
    marks.dayW = tinted(img, (c, w, h) => { c.fillStyle = '#82601f'; c.fillRect(0, 0, w, h); });
    marks.nightM = tinted(img, (c, w, h) => { c.fillStyle = '#f3ead8'; c.fillRect(0, 0, w, h); });
    marks.nightW = tinted(img, (c, w, h) => { c.fillStyle = '#c9a45c'; c.fillRect(0, 0, w, h); });
    stage?.redraw();
  };
  img.src = MARK_SRC;

  const onScroll = () => { goal = (window.scrollY / Math.max(window.innerHeight, 1)) * 0.6; };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  if (!reduce) addEventListener('pointermove', (e) => { tx = e.clientX / innerWidth - 0.5; ty = e.clientY / innerHeight - 0.5; }, { passive: true });

  /* the mark in water (./mw-water); without WebGL the drawing below stands in */
  const water = makeMwWater(() => stage?.redraw());
  const at = (e: PointerEvent, k: number) => { const o = cv.getBoundingClientRect(); water?.touch(e.clientX - o.left, e.clientY - o.top, k); };
  if (!reduce) eyeBox.addEventListener('pointermove', (e) => at(e, 0.55), { passive: true });

  const stage = mountStage(cv, (c, w, h, t) => {
    clock = t;
    const dt = Math.min(0.1, Math.max(0, t - last)); last = t;
    const night = isNight(), dpr = c.getTransform().a || 1;
    const o = cv.getBoundingClientRect(), r = eyeBox.getBoundingClientRect();
    const cx = r.left - o.left + r.width / 2, cy = r.top - o.top + r.height / 2;
    /* the band's outer edge is the box's edge */
    const R0 = (r.width / 2) / 1.36, lip = R0 * 1.045, bandR = R0 * 1.3, R1 = R0 * 1.36;
    turn = reduce ? goal : turn + (goal - turn) * 0.06;
    mx += (tx - mx) * 0.05; my += (ty - my) * 0.05;
    stir = reduce ? 0 : stir * Math.exp(-dt * 1.1);

    /* ---- the fumigation, going up to the medallion from below and round it ---- */
    smoke(c, { cx, cy, R0: R1 * 0.95, w, h, t: reduce ? 7 : t, night });

    /* ---- the medallion's shadow on the wall ---- */
    c.save();
    c.shadowColor = night ? 'rgba(0,0,0,0.6)' : rgba(SHADE, 0.42);
    c.shadowBlur = R0 * 0.16; c.shadowOffsetX = LX * R0 * 0.06; c.shadowOffsetY = LY * R0 * 0.06;
    c.beginPath(); c.arc(cx, cy, R1, 0, TAU); c.fillStyle = 'rgb(' + GILT + ')'; c.fill();
    c.restore();

    /* ---- the bronze ring ---- */
    const la = Math.atan2(-LY, -LX);
    let metal: CanvasGradient | string = 'rgb(' + GILT + ')';
    if (typeof c.createConicGradient === 'function') {
      const m = c.createConicGradient(la, cx, cy);
      for (const [p, col] of METAL) m.addColorStop(p, col);
      metal = m;
    }
    c.beginPath(); c.arc(cx, cy, R1, 0, TAU); c.arc(cx, cy, lip, 0, TAU, true); c.fillStyle = metal; c.fill('evenodd');
    if (night) { c.beginPath(); c.arc(cx, cy, R1, 0, TAU); c.arc(cx, cy, lip, 0, TAU, true); c.fillStyle = 'rgba(20,26,40,0.34)'; c.fill('evenodd'); }
    /* raised mouldings: the outer rim, the band's edge, the lip */
    for (const [rr, wd] of [[R1 - R0 * 0.012, R0 * 0.02], [bandR - R0 * 0.012, R0 * 0.018], [lip + R0 * 0.012, R0 * 0.018]] as const) {
      c.beginPath(); c.arc(cx - LX * 0.8, cy - LY * 0.8, rr, 0, TAU); c.strokeStyle = 'rgba(255,244,205,0.75)'; c.lineWidth = wd; c.stroke();
      c.beginPath(); c.arc(cx + LX * 0.8, cy + LY * 0.8, rr, 0, TAU); c.strokeStyle = rgba(DEEP, 0.5); c.lineWidth = wd; c.stroke();
      c.beginPath(); c.arc(cx, cy, rr, 0, TAU); c.strokeStyle = 'rgb(' + GILT + ')'; c.lineWidth = wd * 0.8; c.stroke();
    }
    /* a bead course between the band and the rim */
    const beads = Math.max(36, Math.round(R0 * 0.55)), br = (bandR + R1) / 2, bs = (R1 - bandR) * 0.26;
    for (let i = 0; i < beads; i++) {
      const a = (i / beads) * TAU + turn * 0.4, x = cx + Math.cos(a) * br, y = cy + Math.sin(a) * br;
      c.beginPath(); c.arc(x + LX * bs * 0.4, y + LY * bs * 0.4, bs, 0, TAU); c.fillStyle = rgba(SHADE, 0.35); c.fill();
      const g = c.createRadialGradient(x - LX * bs * 0.4, y - LY * bs * 0.4, 0, x, y, bs);
      g.addColorStop(0, '#fff3cf'); g.addColorStop(0.6, '#c9a45c'); g.addColorStop(1, '#6b4f1c');
      c.beginPath(); c.arc(x, y, bs, 0, TAU); c.fillStyle = g; c.fill();
    }
    /* the engraving: the chart, turning with the scroll and, slowly, with the time */
    const size = Math.ceil(bandR * 2 + 8);
    const b = layer(band, size + ':' + R0.toFixed(1), size, size, dpr, (c2) => paintBand(c2, size, R0));
    c.save(); c.translate(cx, cy); c.rotate(turn + (reduce ? 0 : t * 0.006)); c.globalAlpha = night ? 0.75 : 1;
    c.drawImage(b, -size / 2, -size / 2, size, size); c.restore();

    /* ---- the stone lip, lit where the light lands inside it ---- */
    if (typeof c.createConicGradient === 'function') {
      const m = c.createConicGradient(Math.atan2(LY, LX), cx, cy);
      const stone = night ? ['#9aa3b5', '#5c6476', '#2d3442'] : ['#fffaf0', '#e8dcc4', '#b9a88a'];
      m.addColorStop(0, stone[0]); m.addColorStop(0.25, stone[1]); m.addColorStop(0.5, stone[2]); m.addColorStop(0.75, stone[1]); m.addColorStop(1, stone[0]);
      c.fillStyle = m;
    } else c.fillStyle = night ? '#5c6476' : '#e8dcc4';
    c.beginPath(); c.arc(cx, cy, lip, 0, TAU); c.arc(cx, cy, R0, 0, TAU, true); c.fill('evenodd');

    /* ---- through the eye: sky, water, the letter and its other self ---- */
    c.save();
    c.beginPath(); c.arc(cx, cy, R0, 0, TAU); c.clip();
    const E = R0 * 1.05, live = water?.paint({ cx, cy, r: R0, wl: cy, cap: R0 * 0.6, night, t, dpr, still: reduce });
    if (live) c.drawImage(live, cx - R0, cy - R0, R0 * 2, R0 * 2);
    else {
    const wl = cy + R0 * 0.2;
    if (night) {
      const sky = c.createLinearGradient(0, cy - R0, 0, wl);
      sky.addColorStop(0, '#1f2f3e'); sky.addColorStop(1, '#141c26');
      c.fillStyle = sky; c.fillRect(cx - E, cy - E, E * 2, E * 2);
      for (let i = 0; i < 40; i++) {
        const a = hash(i * 3.1 + 1) * TAU, rr = Math.sqrt(hash(i * 7.3 + 2)) * R0 * 0.97, x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr;
        if (y > wl - 4) continue;
        const tw = 0.45 + 0.55 * Math.sin(t * (0.6 + hash(i) * 1.6) + i * 2.7);
        c.beginPath(); c.arc(x, y, 0.5 + hash(i + 5) * 1.1, 0, TAU); c.fillStyle = rgba('226,232,240', 0.25 + tw * 0.6); c.fill();
      }
    } else {
      const sky = c.createRadialGradient(cx - LX * R0 * 0.5, cy - LY * R0 * 0.6, 0, cx, cy, R0 * 1.25);
      sky.addColorStop(0, '#fffdf7'); sky.addColorStop(0.55, '#f8f3e6'); sky.addColorStop(1, '#e7e6dc');
      c.fillStyle = sky; c.fillRect(cx - E, cy - E, E * 2, E * 2);
    }
    /* cloud, thin and high, crossing slowly */
    c.save(); c.beginPath(); c.rect(cx - E, cy - E, E * 2, wl - (cy - E)); c.clip();
    for (let i = 0; i < 6; i++) {
      const sp = 0.006 + hash(i + 3) * 0.008, u = ((hash(i * 7 + 1) + t * sp) % 1) * 2.6 - 1.3;
      const x = cx + u * R0 - mx * R0 * 0.1, y = cy + (hash(i * 3 + 5) - 0.8) * R0 * 1.1 + Math.sin(t * 0.05 + i) * 4 - my * R0 * 0.06;
      const rx = R0 * (0.36 + hash(i + 11) * 0.34), ry = rx * (0.16 + hash(i + 2) * 0.1);
      c.save(); c.translate(x, y); c.scale(1, ry / rx);
      const cg = c.createRadialGradient(0, 0, 0, 0, 0, rx);
      const cool = night ? '120,140,170' : i % 2 ? '206,214,220' : '255,255,255';
      cg.addColorStop(0, rgba(cool, night ? 0.12 : i % 2 ? 0.34 : 0.75)); cg.addColorStop(1, rgba(cool, 0));
      c.fillStyle = cg; c.fillRect(-rx, -rx, rx * 2, rx * 2); c.restore();
    }
    c.restore();
    /* the water */
    const depth = cy + R0 - wl;
    const wg = c.createLinearGradient(0, wl, 0, wl + depth);
    if (night) { wg.addColorStop(0, '#1b2026'); wg.addColorStop(0.3, '#0c0f13'); wg.addColorStop(1, '#07090c'); }
    else { wg.addColorStop(0, 'rgba(126,138,142,0.38)'); wg.addColorStop(0.35, 'rgba(160,166,160,0.18)'); wg.addColorStop(1, 'rgba(200,196,180,0.06)'); }
    c.fillStyle = wg; c.fillRect(cx - E, wl, E * 2, depth + 4);
    for (let i = 0; i < 18; i++) {
      const v = hash(i * 2.3 + 7), y = wl + 5 + v * v * depth * 0.95, len = R0 * (0.06 + hash(i + 4) * 0.16) * (0.6 + v);
      const x = cx + ((hash(i * 5.1 + 3) + t * 0.004 * (i % 2 ? 1 : -1)) % 1 - 0.5) * R0 * 1.9;
      c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + len / 2, y - 1.4 - stir * 2, x + len, y);
      c.strokeStyle = night ? rgba('200,206,214', 0.1 + (1 - v) * 0.14) : rgba('90,96,98', 0.1 + (1 - v) * 0.16); c.lineWidth = 1; c.stroke();
    }
    /* the rings a touch leaves: ellipses on the surface, widening and fading */
    for (let i = rings.length - 1; i >= 0; i--) {
      const ring = rings[i], age = t - ring.t0;
      if (age > 3.2 || age < 0) { rings.splice(i, 1); continue; }
      for (let k = 0; k < 3; k++) {
        const a2 = age - k * 0.32;
        if (a2 <= 0) continue;
        const rx = R0 * 0.12 + a2 * R0 * 0.42, ry = rx * 0.2, al = (1 - a2 / 3.2) * (1 - k * 0.28);
        c.beginPath(); c.ellipse(ring.x, ring.y, rx, ry, 0, 0, TAU);
        c.strokeStyle = night ? rgba('236,222,190', al * 0.5) : rgba('96,90,80', al * 0.42); c.lineWidth = 1.1; c.stroke();
      }
    }
    /* the letter and its other self */
    const mh = R0 * 0.6, mw = mh * MARK_ASPECT, x0 = cx - mw / 2;
    const M = night ? marks.nightM : marks.dayM, W = night ? marks.nightW : marks.dayW;
    if (M && W) {
      const rh = Math.min(mh * 0.86, depth), pad = Math.ceil(mw * 0.12), rw = Math.ceil(mw + pad * 2), sh = W.height;
      const rc = refl.getContext('2d'), pw = Math.round(rw * dpr), ph = Math.round(rh * dpr);
      if (rc && rh > 2) {
        if (refl.width !== pw || refl.height !== ph) { refl.width = pw; refl.height = ph; }
        rc.setTransform(1, 0, 0, 1, 0, 0); rc.globalCompositeOperation = 'source-over'; rc.clearRect(0, 0, pw, ph);
        const swell = 1 + stir * 5;
        for (let y = 0; y < ph; y++) {
          const v = y / ph, amp = mw * dpr * (0.004 + v * 0.034) * swell;
          const dx = Math.sin(v * 15 + t * 1.25 + stir * 6) * amp + Math.sin(v * 37 - t * 1.9) * amp * 0.35;
          rc.drawImage(W, 0, sh * (1 - ((y + 1) / ph) * (rh / mh)), W.width, Math.max(1, (sh / ph) * (rh / mh)), pad * dpr + dx, y, mw * dpr, 1);
        }
        const fg = rc.createLinearGradient(0, 0, 0, ph);
        fg.addColorStop(0, 'rgba(0,0,0,' + (night ? 0.82 : 0.86) + ')'); fg.addColorStop(0.55, 'rgba(0,0,0,0.42)'); fg.addColorStop(1, 'rgba(0,0,0,0)');
        rc.globalCompositeOperation = 'destination-in'; rc.fillStyle = fg; rc.fillRect(0, 0, pw, ph);
        c.drawImage(refl, x0 - pad, wl, rw, rh);
      }
      c.save();
      if (night) { c.shadowColor = 'rgba(243,234,216,0.55)'; c.shadowBlur = mh * 0.1; }
      else { c.shadowColor = 'rgba(70,52,24,0.3)'; c.shadowBlur = mh * 0.05; c.shadowOffsetY = 2; }
      c.drawImage(M, x0, wl - mh, mw, mh);
      c.restore();
    }
    /* the waterline, bright where the sky meets it */
    const hc = night ? '250,240,214' : '150,116,44';
    const hl = c.createLinearGradient(cx - R0, 0, cx + R0, 0);
    hl.addColorStop(0, rgba(hc, 0)); hl.addColorStop(0.12, rgba(hc, night ? 0.95 : 0.8)); hl.addColorStop(0.88, rgba(hc, night ? 0.95 : 0.8)); hl.addColorStop(1, rgba(hc, 0));
    if (night) { c.fillStyle = rgba(hc, 0.14); c.fillRect(cx - R0, wl - 4, R0 * 2, 8); }
    c.fillStyle = hl; c.fillRect(cx - R0, wl - 0.9, R0 * 2, night ? 2.2 : 1.6);
    }
    /* the rim's shadow falls into the eye on the side the light comes from */
    const rim = c.createRadialGradient(cx + LX * R0 * 0.1, cy + LY * R0 * 0.1, R0 * 0.84, cx, cy, R0 * 1.02);
    rim.addColorStop(0, rgba(night ? '0,0,0' : SHADE, 0)); rim.addColorStop(1, rgba(night ? '0,0,0' : SHADE, night ? 0.5 : 0.24));
    c.fillStyle = rim; c.fillRect(cx - E, cy - E, E * 2, E * 2);
    c.restore();

    /* ---- a glint that rides the bronze ---- */
    const ga = la + Math.sin(t * 0.11) * 0.2 + turn * 0.3 - mx * 0.6;
    const gx = cx + Math.cos(ga) * (R0 * 1.18), gy = cy + Math.sin(ga) * (R0 * 1.18);
    const gl = c.createRadialGradient(gx, gy, 0, gx, gy, R0 * 0.32);
    gl.addColorStop(0, 'rgba(255,250,225,' + (night ? 0.3 : 0.55) + ')'); gl.addColorStop(1, 'rgba(255,250,225,0)');
    c.save(); c.beginPath(); c.arc(cx, cy, R1, 0, TAU); c.arc(cx, cy, lip, 0, TAU, true); c.clip('evenodd');
    c.fillStyle = gl; c.fillRect(gx - R0 * 0.32, gy - R0 * 0.32, R0 * 0.64, R0 * 0.64); c.restore();
  });

  /* A press on the eye: rings where the finger lands (on the water, or at the
     waterline under it when it lands in the sky), and the W set swimming. */
  eyeBox.addEventListener('pointerdown', (e) => {
    if (reduce) return;
    const o = cv.getBoundingClientRect(), r = eyeBox.getBoundingClientRect();
    const cy = r.top - o.top + r.height / 2, R0 = (r.width / 2) / 1.36, wl = cy + R0 * 0.2;
    rings.push({ x: e.clientX - o.left, y: Math.max(wl + 6, e.clientY - o.top), t0: clock });
    water?.touch(e.clientX - o.left, Math.max(cy + 8, e.clientY - o.top), 1);
    if (rings.length > 6) rings.shift();
    stir = Math.min(1.4, stir + 0.8);
  });
  /* the same from the keyboard (a click with no pointer behind it): rings from the middle of the water */
  eyeBox.addEventListener('click', (e) => {
    if (reduce || e.detail !== 0) return;
    const o = cv.getBoundingClientRect(), r = eyeBox.getBoundingClientRect();
    const R0 = (r.width / 2) / 1.36;
    rings.push({ x: r.left - o.left + r.width / 2, y: r.top - o.top + r.height / 2 + R0 * 0.55, t0: clock });
    water?.touch(r.left - o.left + r.width / 2, r.top - o.top + r.height * 0.62, 1);
    stir = Math.min(1.4, stir + 0.8);
  });
  addEventListener('iw:mode', () => stage?.redraw());
  return stage;
}

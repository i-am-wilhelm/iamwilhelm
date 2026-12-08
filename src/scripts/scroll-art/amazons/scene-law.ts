/**
 * True Amazons, the depth pass: the steppe of the law (step II).
 *
 * Two canvases around the field svg, both painted in the svg's own
 * 600 x 190 units so the vase-painting figures stand on the ground:
 *
 *   #law-art   under the figures: a storm sky with the last light low on
 *              the left, cloud banks drifting on the wind, rain falling far
 *              off, a low horizon with grave mounds on it, the plain in
 *              raked light, grass far and middle, the shadows of horse and
 *              men, and the shadow of the arrow crossing the ground.
 *   #law-over  over them: the near grass and its plumes, the dust at the
 *              hooves, the arrow on its arc, the dust where a man lands.
 *
 * The page's script still owns the game. This only watches it: a click or
 * Enter or Space on an enemy starts the painted arrow, timed to land when
 * the page adds `.down` (330 ms); `.down` on an enemy spreads his shadow
 * and raises the dust; "Reset the law" takes both away again. The horse's
 * mane and tail are the svg's own paths, redrawn here every frame.
 *
 * Under reduced motion nothing loops and nothing flies: the picture is
 * whole, a shot man is simply down with the arrow in him.
 */
import { TAU, cache, clamp01, halo, hash, lerp, noise, reduce, rpos, seg, smooth } from '../kit';
import { BONE, BRONZE, BRONZE_HI, VERD, VERD_HI, live, mix, rgba, type Frame } from './paint';

const wrap = document.querySelector<HTMLElement>('.amazons .lawwrap');
const svg = wrap?.querySelector<SVGSVGElement>('svg.field') ?? null;
const cvUnder = document.querySelector<HTMLCanvasElement>('#law-art');
const cvOver = document.querySelector<HTMLCanvasElement>('#law-over');

type Fig = { x: number; y: number; s: number };
/* where the svg's units fall on the canvas, what part of them shows, and where the figures stand */
const geo = {
  k: 1, ox: 0, oy: 0, T: 0, B: 190, key: '',
  rider: { x: 58, y: 104, s: 1 } as Fig,
  en: [{ x: 220, y: 150, s: 1 }, { x: 345, y: 150, s: 1 }, { x: 470, y: 150, s: 1 }] as Fig[],
};
const DUST = mix(BRONZE_HI, BONE, 0.4);
const W = 660; /* the grass repeats over this width as it slides */
const wrapx = (x: number) => (((x % W) + W) % W) - 30;

if (wrap && svg && cvUnder && cvOver) {
  const rider = svg.querySelector<SVGGElement>('.rider');
  const horse = svg.querySelector<SVGGElement>('.rider .horse');
  const archer = svg.querySelector<SVGGElement>('.rider .archer');
  const tail = svg.querySelector<SVGPathElement>('.rider .tail');
  const mane = svg.querySelector<SVGPathElement>('.rider .mane');
  const enemies = Array.from(svg.querySelectorAll<SVGGElement>('.enemy'));
  /* each man: is he down, since when, and how far his shadow has spread */
  const men = enemies.map(() => ({ down: false, at: 0, f: 0, lie: 0 }));
  type Shot = { i: number; t0: number; x0: number; y0: number; x1: number; y1: number; a: number; s: number; g0: number; g1: number; end: number };
  let shot: Shot | null = null;
  const T0 = performance.now();
  let now = 0, last = 0, dt = 0, frame = -1, count = 0;

  function measure() {
    const m = svg!.getScreenCTM(), cr = cvUnder!.getBoundingClientRect();
    if (!m || !(m.a > 0) || !cr.width) return;
    geo.k = m.a; geo.ox = m.e - cr.left; geo.oy = m.f - cr.top;
    geo.T = -geo.oy / geo.k; geo.B = (cr.height - geo.oy) / geo.k;
    const fig = (el: SVGGraphicsElement | null, d: Fig): Fig => {
      const q = el?.getScreenCTM();
      return q && q.a > 0 ? { x: (q.e - m.e) / m.a, y: (q.f - m.f) / m.a, s: q.a / m.a } : d;
    };
    geo.rider = fig(rider, geo.rider);
    enemies.forEach((e, i) => { geo.en[i] = fig(e, geo.en[i] || { x: 220 + i * 125, y: 150, s: 1 }); });
    geo.key = [cr.width, cr.height, geo.k.toFixed(4), geo.rider.y.toFixed(1), geo.en[0].y.toFixed(1)].join('|');
  }

  /* ---- the arrow's path: a low arc from the bow to his chest ---- */
  const arcAt = (s: Shot, u: number): [number, number, number] => {
    const dx = s.x1 - s.x0, dy = s.y1 - s.y0, b = dy - s.a;
    return [s.x0 + dx * u, s.y0 + s.a * u + b * u * u, Math.atan2(s.a + 2 * b * u, dx)];
  };
  function loose(i: number) {
    const e = enemies[i];
    if (reduce || !e || e.classList.contains('down')) return;
    if (shot && shot.i === i && !shot.end) return;
    measure();
    const R = geo.rider, E = geo.en[i];
    const x0 = R.x + 30 * R.s, y0 = R.y - 32 * R.s, x1 = E.x - 12 * E.s, y1 = E.y - 36 * E.s;
    shot = { i, t0: performance.now(), x0, y0, x1, y1, a: -(x1 - x0) * 0.27, s: (R.s + E.s) / 2, g0: R.y + 54 * R.s, g1: E.y + 22 * E.s, end: 0 };
    rider?.classList.add('loosed');
    setTimeout(() => rider?.classList.remove('loosed'), 430);
  }
  enemies.forEach((e, i) => {
    e.addEventListener('click', () => loose(i));
    e.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' || ev.key === ' ') loose(i); });
  });

  /* ---- the horse's own hair: the svg's two paths, redrawn ---- */
  const n1 = (v: number) => v.toFixed(1);
  function hair(t: number) {
    if (tail) {
      /* the tail streams back off the rump, a wave running down it */
      const up: string[] = [], dn: string[] = [], N = 9;
      for (let j = 0; j <= N; j++) {
        const u = j / N;
        const sx = -38 - u * 40, sy = 7 + Math.sin(u * Math.PI * 1.5 - t * 9.5) * 3.6 * u - 6 * u * u + Math.sin(t * 4.3) * 1.2 * u;
        const hw = (1 + 4.4 * Math.sin(Math.PI * Math.pow(u, 0.55)) * (1 - 0.4 * u)) * (u > 0.7 ? Math.pow((1 - u) / 0.3, 0.8) : 1) + 0.12;
        up.push(n1(sx) + ' ' + n1(sy - hw)); dn.push(n1(sx - 1) + ' ' + n1(sy + hw));
      }
      tail.setAttribute('d', 'M' + up.join(' L') + ' L' + dn.reverse().join(' L') + ' Z');
    }
    if (mane) {
      /* the roached mane: upright tufts along the crest, their tips blown back */
      const cub = (p0: number, p1: number, p2: number, p3: number, v: number) => { const w = 1 - v; return w * w * w * p0 + 3 * w * w * v * p1 + 3 * w * v * v * p2 + v * v * v * p3; };
      const crest = (v: number): [number, number] => v < 0.72
        ? [cub(6, 13, 19, 24, v / 0.72), cub(-4, -8, -16, -26, v / 0.72)]
        : [cub(24, 26, 30, 35, (v - 0.72) / 0.28 * 0.7), cub(-26, -31, -35, -37, (v - 0.72) / 0.28 * 0.7)];
      const K = 8, pts: string[] = [], back: string[] = [];
      for (let i = 0; i <= K; i++) {
        const v = 0.14 + (i / K) * 0.86, v2 = Math.min(1, v + 0.43 / K), a = crest(v), b = crest(Math.min(1, v + 0.01));
        const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, tx = (b[0] - a[0]) / l, ty = (b[1] - a[1]) / l, nx = ty, ny = -tx;
        pts.push(n1(a[0] + nx * 0.6) + ' ' + n1(a[1] + ny * 0.6));
        back.push(n1(a[0] - nx * 2) + ' ' + n1(a[1] - ny * 2));
        if (i < K) {
          const c2 = crest(v2), len = 5.4 + 1.5 * hash(i * 3.1) + 0.9 * Math.sin(t * 8.7 + i * 2.1), sweep = 1.6 + 1.9 * Math.sin(t * 12.4 + i * 1.3) * (0.5 + 0.5 * hash(i)) + 1.1 * Math.sin(t * 4.3);
          pts.push(n1(c2[0] + nx * len - tx * sweep) + ' ' + n1(c2[1] + ny * len - ty * sweep));
        }
      }
      mane.setAttribute('d', 'M' + pts.join(' L') + ' L' + back.reverse().join(' L') + ' Z');
    }
  }
  /* the gallop: horse and rider rise and rock together */
  function gallop(t: number) {
    const by = -1.2 * Math.sin(t * TAU * 2.15), rot = 1.3 * Math.sin(t * TAU * 2.15 + 1.1);
    const tr = 'translate(0px,' + by.toFixed(2) + 'px) rotate(' + rot.toFixed(2) + 'deg)';
    if (horse) horse.style.transform = tr;
    if (archer) archer.style.transform = tr;
    return by;
  }
  let lift = 0;
  hair(0);

  /* once a frame, whichever canvas paints first (the second call comes within the same few milliseconds): the clock, the men, the horse */
  function tick() {
    const wall = (performance.now() - T0) / 1000;
    if (wall - frame < 0.004) return;
    frame = wall;
    dt = Math.max(0, Math.min(0.05, wall - last)); last = wall;
    now = reduce ? 0 : wall;
    if (count++ % 40 === 0 || !geo.key) measure();
    enemies.forEach((e, i) => {
      const m = men[i], d = e.classList.contains('down');
      if (d && !m.down) { m.down = true; m.at = wall; if (shot && shot.i === i && !shot.end) shot.end = wall; }
      if (!d && m.down) m.down = false;
      m.f = m.down ? (reduce ? 99 : wall - m.at) : 0;
      /* the body is on the ground about two thirds of a second after the arrow */
      const goal = m.down ? smooth(seg(m.f, 0.2, 0.68)) : 0;
      m.lie = m.down ? Math.max(goal, reduce ? 1 : 0) : (reduce ? 0 : Math.max(0, m.lie - dt * 2.4));
    });
    if (shot && !shot.end && performance.now() - shot.t0 > 600) shot.end = wall; /* the page did not answer: let it go */
    if (shot && shot.end && wall - shot.end > 0.9) shot = null;
    if (!reduce) { hair(now); lift = gallop(now); }
  }

  /* ---- small tools ---- */
  const soft = (c: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number, a: number, rot = 0, rgb = '0,0,0') => {
    if (a <= 0.004 || !(rx > 0) || !(ry > 0)) return;
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(rx, ry);
    const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
    g.addColorStop(0, rgba(rgb, a)); g.addColorStop(0.55, rgba(rgb, a * 0.8)); g.addColorStop(1, rgba(rgb, 0));
    c.fillStyle = g; c.fillRect(-1, -1, 2, 2); c.restore();
  };
  const units = (c: CanvasRenderingContext2D) => { c.transform(geo.k, 0, 0, geo.k, geo.ox, geo.oy); c.lineJoin = 'round'; c.lineCap = 'round'; };
  /* the wind comes from the right in gusts that cross the plain */
  const gust = (x: number, y: number) => 0.55 + 0.45 * Math.sin(now * 1.25 + x * 0.021 + y * 0.05) + 0.25 * Math.sin(now * 2.9 + x * 0.06);

  /* a tuft of grass: dark blades, each with its lit edge toward the low sun */
  function blades(c: CanvasRenderingContext2D, list: { x: number; y: number; h: number; lean: number; w: number }[], dark: string, lit: string, litW: number) {
    c.beginPath();
    for (const b of list) {
      c.moveTo(b.x - b.w, b.y); c.quadraticCurveTo(b.x - b.w + b.lean * 0.25, b.y - b.h * 0.6, b.x + b.lean, b.y - b.h);
      c.quadraticCurveTo(b.x + b.w + b.lean * 0.4, b.y - b.h * 0.5, b.x + b.w, b.y);
    }
    c.fillStyle = dark; c.fill();
    c.beginPath();
    for (const b of list) { c.moveTo(b.x - b.w, b.y - b.h * 0.12); c.quadraticCurveTo(b.x - b.w + b.lean * 0.25, b.y - b.h * 0.6, b.x + b.lean, b.y - b.h); }
    c.strokeStyle = lit; c.lineWidth = litW; c.stroke();
  }
  /* feather grass: a bent stem and the pale plume it trails downwind */
  function plume(c: CanvasRenderingContext2D, x: number, y: number, h: number, lean: number, a: number, px: number) {
    const tx = x + lean, ty = y - h, ex = tx - h * 0.62 + lean * 0.3, ey = ty + h * 0.05;
    c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + lean * 0.2, y - h * 0.7, tx, ty);
    c.strokeStyle = rgba(mix(BRONZE, BONE, 0.3), a * 0.8); c.lineWidth = px * 0.9; c.stroke();
    /* the awns: three silk hairs off the tip, streaming */
    c.beginPath();
    for (let q = 0; q < 4; q++) { c.moveTo(tx, ty); c.quadraticCurveTo((tx + ex) / 2 + q * h * 0.03, ty - h * (0.2 - q * 0.06), ex + q * h * 0.1, ey + (q - 1) * h * 0.1 + q * q * h * 0.012); }
    c.strokeStyle = rgba(mix(BONE, BRONZE_HI, 0.35), a * 0.62); c.lineWidth = px * 0.75; c.stroke();
  }

  /* ---- what does not move: sky, horizon, the plain ---- */
  function still(c: CanvasRenderingContext2D, T: number, B: number, H: number) {
    let g = c.createLinearGradient(0, T, 0, H);
    g.addColorStop(0, 'rgb(8,11,13)'); g.addColorStop(0.42, 'rgb(15,25,27)'); g.addColorStop(0.78, 'rgb(34,44,40)'); g.addColorStop(0.93, 'rgb(86,74,46)'); g.addColorStop(1, 'rgb(150,108,52)');
    c.fillStyle = g; c.fillRect(-6, T - 2, 612, H - T + 4);
    /* the last light, low on the left under the cloud; the cold of the storm upper right */
    c.save(); c.translate(70, H); c.scale(1, 0.42); halo(c, 0, 0, 300, BRONZE_HI, 0.5); halo(c, 0, 0, 90, '255,226,160', 0.5); c.restore();
    halo(c, 600, T, 300, VERD, 0.1);
    /* shafts of that light fanning up under the cloud */
    c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 5; i++) {
      const mid = -0.12 - i * 0.17 - hash(i * 3.1) * 0.08, wd = 0.03 + hash(i * 1.7) * 0.035, L = 380;
      const sg = c.createRadialGradient(70, H, 10, 70, H, L); sg.addColorStop(0, rgba(BRONZE_HI, 0.035)); sg.addColorStop(1, rgba(BRONZE_HI, 0));
      c.fillStyle = sg;
      /* each shaft laid in four widths, so it has no edge */
      for (let q = 1; q <= 4; q++) { const hw = wd * q / 4; c.beginPath(); c.moveTo(70, H); c.lineTo(70 + Math.cos(mid - hw) * L, H + Math.sin(mid - hw) * L); c.lineTo(70 + Math.cos(mid + hw) * L, H + Math.sin(mid + hw) * L); c.closePath(); c.fill(); }
    }
    c.globalCompositeOperation = 'source-over';
    /* a high overcast in long bars, their undersides catching it */
    for (let i = 0; i < 6; i++) {
      const y = T + (H - T) * (0.06 + 0.5 * hash(i * 2.7 + 1)), x = hash(i * 4.3) * 640 - 20, rw = 50 + hash(i * 1.1) * 90, lit = clamp01(1 - x / 600) * clamp01((y - T) / (H - T) + 0.2);
      c.beginPath(); c.ellipse(x, y, rw, 1.4 + hash(i) * 1.4, 0, 0, TAU); c.fillStyle = 'rgba(12,17,19,.4)'; c.fill();
      c.beginPath(); c.ellipse(x - rw * 0.15, y + 1.3, rw * 0.7, 0.8, 0, 0, TAU); c.fillStyle = rgba(BRONZE_HI, 0.22 * lit); c.fill();
    }
    /* the far ridge, and the grave mounds on it */
    c.beginPath(); c.moveTo(-6, H + 2);
    for (let x = -6; x <= 606; x += 4) {
      let y = H - 1.2 - noise(x * 0.012 + 4) * 3.4;
      for (const [mx, mw, mh] of [[318, 20, 5.2], [352, 13, 3.2], [528, 24, 6], [196, 12, 2.6]]) { const d = (x - mx) / mw; if (Math.abs(d) < 1) y -= mh * Math.pow(Math.cos(d * Math.PI / 2), 1.6); }
      c.lineTo(x, y);
    }
    c.lineTo(606, H + 2); c.closePath(); c.fillStyle = 'rgb(26,27,22)'; c.fill();
    c.lineWidth = 0.5; c.strokeStyle = rgba(BRONZE_HI, 0.3); c.stroke();
    /* the plain: lit and dusty far off, dark at the reader's feet */
    g = c.createLinearGradient(0, H, 0, B);
    g.addColorStop(0, 'rgb(122,98,52)'); g.addColorStop(0.14, 'rgb(92,78,44)'); g.addColorStop(0.62, 'rgb(62,58,35)'); g.addColorStop(1, 'rgb(26,27,18)');
    c.fillStyle = g; c.fillRect(-6, H, 612, B - H + 2);
    g = c.createLinearGradient(0, 0, 600, 0); g.addColorStop(0, rgba(BRONZE_HI, 0.2)); g.addColorStop(0.5, rgba(BRONZE_HI, 0.04)); g.addColorStop(1, rgba('20,44,40', 0.3));
    c.fillStyle = g; c.fillRect(-6, H, 612, B - H + 2);
    /* the lie of the land, as an engraver rules it: closer together with distance */
    const D = B - H;
    for (let i = 0; i < 16; i++) {
      const v = Math.pow((i + 0.6) / 16, 1.9), y = H + 1.5 + v * D;
      c.beginPath();
      for (let x = -6 + hash(i * 5.3) * 30; x < 606; ) {
        const len = 14 + hash(x * 0.37 + i) * (30 + v * 60), y0 = y + (noise(x * 0.01 + i) - 0.5) * 2.2 * (0.4 + v), y1 = y + (noise((x + len) * 0.01 + i) - 0.5) * 2.2 * (0.4 + v);
        c.moveTo(x, y0); c.lineTo(x + len, y1);
        x += len + 5 + hash(x * 0.11 + i * 2) * (10 + v * 40);
      }
      c.strokeStyle = 'rgba(6,7,5,' + (0.2 + v * 0.2).toFixed(3) + ')'; c.lineWidth = 0.45 + v * 0.5; c.stroke();
      c.beginPath();
      for (let x = hash(i * 2.9) * 50; x < 606; x += 46 + hash(x * 0.3 + i) * 90) { const len = 8 + hash(x + i) * 22; c.moveTo(x, y + 0.9); c.lineTo(x + len, y + 0.9); }
      c.strokeStyle = rgba(BRONZE_HI, 0.1 + 0.1 * (1 - v)); c.lineWidth = 0.4 + v * 0.3; c.stroke();
    }
    /* stones and bare patches */
    for (let i = 0; i < 46; i++) {
      const v = Math.pow(hash(i * 1.9 + 2), 1.5), x = hash(i * 3.7) * 600, y = H + 3 + v * (D - 4), r = 0.5 + v * 1.4;
      c.beginPath(); c.ellipse(x, y, r * 1.8, r * 0.6, 0, 0, TAU); c.fillStyle = 'rgba(6,7,5,.4)'; c.fill();
      c.beginPath(); c.ellipse(x - r * 0.3, y - r * 0.35, r * 1.2, r * 0.4, 0, 0, TAU); c.fillStyle = rgba(DUST, 0.16 + 0.14 * (1 - v)); c.fill();
    }
  }

  /* ---- clouds: banks with flat bases, lit from under on the side of the light ---- */
  const BANKS = [
    { x: 60, y: 0.2, w: 150, h: 26, v: 2.2, d: 1, rain: false },
    { x: 250, y: 0.44, w: 120, h: 17, v: 1.3, d: 0.5, rain: false },
    { x: 440, y: 0.3, w: 190, h: 30, v: 1.8, d: 0.8, rain: true },
    { x: 610, y: 0.56, w: 110, h: 13, v: 1.0, d: 0.35, rain: false },
    { x: 760, y: 0.1, w: 170, h: 22, v: 2.6, d: 1.2, rain: false },
  ];
  function clouds(c: CanvasRenderingContext2D, T: number, H: number, par: number) {
    const span = 900, sky = H - T;
    /* sheet lightning, far inside the rain: two flickers now and then */
    const lt = (now + 5) % 11.3, flash = reduce ? 0 : Math.max(seg(lt, 0, 0.04) * (1 - seg(lt, 0.04, 0.16)), 0.7 * seg(lt, 0.24, 0.27) * (1 - seg(lt, 0.27, 0.5)));
    BANKS.forEach((b, bi) => {
      const x = ((((b.x - now * b.v - par * 26 * b.d) % span) + span) % span) - 150, y = T + sky * b.y + b.h * 0.5;
      const lit = clamp01(1 - x / 640);
      if (b.rain) {
        /* the rain: a veil under the bank, slanting on the wind down to the horizon */
        const x0 = x - b.w * 0.36, x1 = x + b.w * 0.3, sl = -(H - y) * 0.34;
        let g = c.createLinearGradient(0, y, 0, H); g.addColorStop(0, 'rgba(120,138,132,.2)'); g.addColorStop(1, 'rgba(120,138,132,0)');
        c.beginPath(); c.moveTo(x0, y); c.lineTo(x1, y); c.lineTo(x1 + sl, H); c.lineTo(x0 + sl, H); c.closePath(); c.fillStyle = g; c.fill();
        g = c.createLinearGradient(0, y, 0, H); g.addColorStop(0, 'rgba(176,190,178,0)'); g.addColorStop(0.3, 'rgba(176,190,178,.34)'); g.addColorStop(1, 'rgba(176,190,178,.04)');
        c.save(); c.strokeStyle = g; c.lineWidth = 0.5;
        for (let q = 0; q < 3; q++) {
          c.beginPath();
          for (let i = q; i < 34; i += 3) { const xx = lerp(x0, x1, (i + hash(i * 2.3) * 0.9) / 34), v0 = hash(i * 5.1) * 0.25; c.moveTo(xx + sl * v0, lerp(y, H, v0)); c.lineTo(xx + sl, H); }
          c.setLineDash([16 + q * 9, 7 + q * 3, 30 - q * 6, 11]); c.lineDashOffset = -now * (38 + q * 13) - q * 17; c.globalAlpha = 0.55 + q * 0.2; c.stroke();
        }
        c.restore();
        if (flash > 0.01) { c.globalCompositeOperation = 'lighter'; halo(c, x - 10, y - b.h * 0.4, b.w * 0.7, mix(VERD_HI, BONE, 0.6), 0.5 * flash); c.globalCompositeOperation = 'source-over'; }
      }
      c.save();
      c.beginPath(); c.rect(x - b.w, T - 60, b.w * 2, y - T + 60); c.clip();
      c.beginPath();
      /* a heaped bank: big lumps along the base, smaller heads towering off them, a skirt of scud */
      for (let j = 0; j < 9; j++) {
        const u = j / 8, env = Math.pow(Math.sin(Math.PI * (0.06 + 0.88 * u)), 0.7), px = x + (u - 0.5) * b.w * 0.8 + (hash(bi * 7 + j) - 0.5) * 12;
        const rx = b.w * (0.1 + 0.08 * hash(bi * 3 + j * 1.7)), ry = b.h * env * (0.45 + 0.6 * hash(bi + j * 2.9));
        c.moveTo(px + rx, y); c.ellipse(px, y, rx, ry, 0, 0, TAU);
        if (j % 2) { const hx = px + (hash(bi * 5 + j) - 0.3) * rx, hy = y - ry * 0.75, hr = rx * (0.5 + 0.3 * hash(bi * 9 + j)); c.moveTo(hx + hr, hy); c.ellipse(hx, hy, hr, hr * (0.7 + 0.3 * env), 0, 0, TAU); }
      }
      c.moveTo(x + b.w * 0.62, y); c.ellipse(x - b.w * 0.04, y, b.w * 0.62, b.h * 0.14, 0, 0, TAU);
      c.fillStyle = 'rgb(16,21,23)'; c.fill();
      /* light on the underside, strongest toward the sun; a cold edge on top */
      let g = c.createLinearGradient(0, y, 0, y - b.h * 0.5); g.addColorStop(0, rgba(mix(BRONZE_HI, '150,110,70', 0.45), 0.1 + 0.46 * lit)); g.addColorStop(0.35, rgba(BRONZE, 0.05 + 0.16 * lit)); g.addColorStop(1, rgba(BRONZE, 0));
      c.fillStyle = g; c.fill();
      g = c.createLinearGradient(x - b.w * 0.5, y - b.h * 1.2, x + b.w * 0.2, y - b.h * 0.2); g.addColorStop(0, rgba(VERD, 0)); g.addColorStop(0.5, rgba(mix(VERD, BONE, 0.2), 0.13)); g.addColorStop(1, rgba(VERD, 0));
      c.fillStyle = g; c.fill();
      if (b.rain && flash > 0.01) { c.fillStyle = rgba(mix(VERD_HI, BONE, 0.5), 0.4 * flash); c.fill(); }
      c.restore();
      /* the flat base, in the dark */
      c.beginPath(); c.ellipse(x, y + 0.6, b.w * 0.56, 1.3, 0, 0, TAU); c.fillStyle = 'rgba(9,12,13,.75)'; c.fill();
    });
  }

  /* ---- the under canvas ---- */
  function paintUnder(c: CanvasRenderingContext2D, f: Frame) {
    tick();
    const T = geo.T, B = geo.B, E0 = geo.en[0], R = geo.rider, s = E0.s;
    const feet = E0.y + 20 * s, H = feet - 42 * s, D = B - H, par = f.par;
    c.save(); units(c);
    cache(c, 'law-still', geo.key, [-6, T - 1, 612, B - T + 3], (c2) => { c2.lineJoin = 'round'; c2.lineCap = 'round'; still(c2, T, B, H); });
    clouds(c, T, H, par);

    /* far grass: a nap on the plain near the horizon */
    c.beginPath();
    for (let i = 0; i < 110; i++) {
      const v = Math.pow(hash(i * 2.3 + 1), 1.4) * 0.36, x = wrapx(hash(i * 1.7 + 5) * W + par * 6), y = H + 2 + v * D, h = 1.4 + v * 9, w = gust(x, y);
      c.moveTo(x, y); c.lineTo(x - 0.5 - w * (0.6 + v * 2.4), y - h);
    }
    c.strokeStyle = rgba(mix(BRONZE, '40,40,22', 0.45), 0.7); c.lineWidth = 0.6; c.stroke();

    /* middle grass: tufts behind the figures, each row sliding more than the one behind */
    const mid: { x: number; y: number; h: number; lean: number; w: number }[] = [], heads: number[][] = [];
    for (let i = 0; i < 44; i++) {
      const v = 0.3 + (i / 44) * 0.58, y = H + v * D, sc = (0.35 + v * 0.9) * s, x0 = wrapx(hash(i * 3.1 + 7) * W + par * (9 + v * 12));
      const w = gust(x0, y), nb = 4 + (i % 3);
      for (let j = 0; j < nb; j++) {
        const hgt = (6 + hash(i * 5 + j) * 9) * sc, x = x0 + (j - nb / 2) * 2.3 * sc;
        mid.push({ x, y, h: hgt, lean: (-2 - w * 4.2 + (j - nb / 2) * 0.9) * sc, w: 0.85 * sc });
      }
      if (i % 4 === 1) heads.push([x0 + 2 * sc, y, 17 * sc, (-2 - w * 5) * sc, 0.55 + v * 0.3]);
    }
    blades(c, mid, 'rgb(20,24,15)', rgba(mix(BRONZE_HI, '70,70,40', 0.35), 0.62), 0.55);
    for (const h of heads) plume(c, h[0], h[1], h[2], h[3], h[4], 0.8);

    /* shadows: the sun is low on the left, so they run long to the right */
    const ry = R.y + 54 * R.s, up = clamp01(0.5 - lift / 2.4);
    soft(c, R.x + 16 * R.s, ry, (62 - up * 6) * R.s, (4.6 - up * 0.8) * R.s, 0.62 - up * 0.1, 0.02);
    soft(c, R.x + 2 * R.s, ry, 30 * R.s, 2.6 * R.s, 0.4);
    geo.en.forEach((E, i) => {
      const m = men[i], fy = E.y + 21 * E.s, l = m.lie, fx = lerp(1, getFx(), l);
      /* standing: a long thin shadow from his feet. Down: it gathers under the body and goes on spreading a while */
      soft(c, E.x + 36 * E.s, fy + 2.5 * E.s, 46 * E.s, 3.1 * E.s, 0.55 * (1 - l), 0.05);
      soft(c, E.x, fy, 15 * E.s, 2.2 * E.s, 0.5 * (1 - l));
      if (l > 0.01) {
        const grow = reduce ? 1 : 0.8 + 0.2 * smooth(seg(m.f, 0.6, 3.2));
        soft(c, E.x + 50 * E.s * fx, fy + 7 * E.s, (64 * fx * grow * l + 8) * E.s, (10.5 * grow * l + 1) * E.s, 0.66 * l, 0.03);
        soft(c, E.x + 46 * E.s * fx, fy + 9 * E.s, 40 * fx * l * E.s, 5 * l * E.s, 0.5 * l);
      }
    });
    /* the arrow's shadow crossing the ground under it */
    if (shot && !shot.end) {
      const u = clamp01((performance.now() - shot.t0) / 330), p = arcAt(shot, u);
      soft(c, p[0] - 16 * shot.s + (lerp(shot.g0, shot.g1, u) - p[1]) * 0.22, lerp(shot.g0, shot.g1, u), 17 * shot.s, 1.5 * shot.s, 0.5 + 0.2 * u);
    }
    /* the dark closes in at the corners */
    const g = c.createRadialGradient(300, (T + B) / 2, 190, 300, (T + B) / 2, 400); g.addColorStop(0, 'rgba(6,7,6,0)'); g.addColorStop(1, 'rgba(6,7,6,.5)');
    c.fillStyle = g; c.fillRect(-6, T - 2, 612, B - T + 4);
    c.restore();
  }
  /* how far a fallen man is turned away (set for the phone in LawGround.astro) */
  let fxSeen = '', fxVal = 1;
  function getFx() {
    if (fxSeen !== geo.key) { fxSeen = geo.key; const v = parseFloat(getComputedStyle(wrap!).getPropertyValue('--law-fx')); fxVal = v > 0 ? v : 1; }
    return fxVal;
  }

  /* ---- the over canvas ---- */
  function arrow(c: CanvasRenderingContext2D, x: number, y: number, ang: number, s: number) {
    c.save(); c.translate(x, y); c.rotate(ang); c.scale(s, s);
    c.beginPath(); c.moveTo(-46, 0); c.lineTo(-8, 0); c.strokeStyle = 'rgba(6,7,5,.55)'; c.lineWidth = 4.4; c.stroke();
    c.strokeStyle = rgba(BRONZE_HI, 1); c.lineWidth = 2.6; c.stroke();
    c.beginPath(); c.moveTo(0, 0); c.lineTo(-11, -5); c.lineTo(-9, 0); c.lineTo(-11, 5); c.closePath(); c.fillStyle = rgba(VERD, 1); c.fill(); c.strokeStyle = 'rgba(6,7,5,.7)'; c.lineWidth = 0.7; c.stroke();
    c.beginPath(); for (const o of [0, 5]) { c.moveTo(-46 + o, 0); c.lineTo(-53 + o, -4); c.moveTo(-46 + o, 0); c.lineTo(-53 + o, 4); }
    c.strokeStyle = rgba(BONE, 1); c.lineWidth = 1.1; c.stroke();
    c.restore();
  }
  function paintOver(c: CanvasRenderingContext2D, f: Frame) {
    tick();
    const B = geo.B, E0 = geo.en[0], R = geo.rider, s = E0.s, par = f.par;
    const wall = (performance.now() - T0) / 1000;
    c.save(); units(c);

    /* dust at the hooves: thrown up behind each stride and carried back on the wind */
    const gy = R.y + 51 * R.s;
    for (let i = 0; i < 16; i++) {
      const rear = i % 3 !== 2, hx = R.x + (rear ? -44 : 40) * R.s, u = (now * (0.5 + hash(i * 1.3) * 0.45) + hash(i * 7.7)) % 1;
      const x = hx - u * (24 + hash(i * 2.1) * 30) * R.s, y = gy - (1.5 + u * (5 + hash(i * 3.3) * 12)) * R.s, r = (3.4 + u * (8 + hash(i) * 6)) * R.s * (rear ? 1 : 0.7);
      const a = (rear ? 0.62 : 0.4) * Math.pow(1 - u, 1.2) * Math.min(1, u * 9);
      soft(c, x, y + r * 0.3, r, r * 0.8, a * 0.5, 0, '24,21,13'); soft(c, x - r * 0.2, y - r * 0.15, r * 0.85, r * 0.7, a, 0, DUST);
    }
    /* clods off the hind hooves */
    c.fillStyle = 'rgba(14,13,9,.85)';
    for (let i = 0; i < 6; i++) {
      const u = (now * 1.9 + hash(i * 4.1)) % 1, x = R.x + (-46 - u * (8 + hash(i) * 16)) * R.s, y = gy - Math.sin(Math.PI * u) * (3 + hash(i * 2.7) * 8) * R.s;
      c.beginPath(); c.arc(x, y, rpos((0.5 + hash(i * 9.1) * 0.6) * R.s), 0, TAU); c.fill();
    }

    /* dust where a man lands: it bursts along his length, rises, and thins */
    geo.en.forEach((E, i) => {
      const m = men[i];
      if (!m.down || reduce) return;
      const u = seg(m.f, 0.6, 2.3);
      if (u <= 0 || u >= 1) return;
      const fx = getFx(), fy = E.y + 24 * E.s;
      for (let j = 0; j < 11; j++) {
        const along = (j / 10) * 108 * fx, x = E.x + (along + (hash(j * 3.3 + i) - 0.5) * 12 + (hash(j + i * 5) - 0.6) * 26 * u) * E.s;
        const y = fy + ((hash(j * 2.1 + i) - 0.3) * 9 - u * (6 + hash(j * 5.7) * 16)) * E.s, r = (3 + Math.sqrt(u) * (8 + hash(j * 1.9) * 8)) * E.s;
        const a = 0.44 * Math.pow(1 - u, 1.6) * Math.min(1, u * 9);
        soft(c, x, y + r * 0.25, r, r * 0.8, a * 0.5, 0, '24,21,13'); soft(c, x - r * 0.2, y - r * 0.15, r * 0.85, r * 0.7, a, 0, DUST);
      }
    });

    /* the arrow on its arc, and the line of its flight fading behind it */
    if (shot) {
      const u = shot.end ? 1 : clamp01((performance.now() - shot.t0) / 330), fade = shot.end ? clamp01(1 - (wall - shot.end) / 0.8) : 1;
      const u0 = shot.end ? 0 : Math.max(0, u - 0.6);
      if (fade > 0.01 && u > 0.02) {
        c.beginPath();
        for (let k = 0; k <= 24; k++) { const p = arcAt(shot, lerp(u0, u * 0.97, k / 24)); if (k) c.lineTo(p[0], p[1]); else c.moveTo(p[0], p[1]); }
        c.setLineDash([7 * shot.s, 5 * shot.s]);
        c.strokeStyle = rgba(BONE, 0.5 * fade * fade); c.lineWidth = 0.9 * shot.s; c.stroke();
        c.setLineDash([]);
      }
      if (!shot.end) { const p = arcAt(shot, u); arrow(c, p[0], p[1], p[2], shot.s); }
    }

    /* near grass, nearest the reader: it slides the most, and stands dark against the plain */
    const g = c.createLinearGradient(0, B - 9 * s, 0, B); g.addColorStop(0, 'rgba(8,10,7,0)'); g.addColorStop(1, 'rgba(8,10,7,.85)');
    c.fillStyle = g; c.fillRect(-6, B - 9 * s, 612, 9 * s + 2);
    const near: { x: number; y: number; h: number; lean: number; w: number }[] = [], heads: number[][] = [];
    for (let i = 0; i < 80; i++) {
      const x0 = hash(i * 1.3 + 9) * W, x = wrapx(x0 + par * 40), w = gust(x, B);
      /* low where the men will lie, taller in the gaps and at the edges */
      const rise = 0.45 + 0.55 * smooth(noise(x0 * 0.016 + 2.2)), hgt = (5 + hash(i + 3) * 11) * rise * s;
      near.push({ x, y: B + 1.5, h: hgt, lean: (-1.5 - w * 5.5 + (hash(i * 6.1) - 0.5) * 4) * s, w: (1 + hash(i * 2.9) * 0.7) * s });
      if (i % 5 === 2) heads.push([x + 3 * s, B + 1.5, (16 + hash(i * 8.3) * 10) * s, (-3 - w * 7) * s, 0.92]);
    }
    blades(c, near, 'rgb(8,10,7)', rgba(BRONZE_HI, 0.5), 0.6);
    for (const h of heads) plume(c, h[0], h[1], h[2], h[3], h[4], 1);
    c.restore();
  }

  wrap.classList.add('painted');
  measure();
  live(cvUnder, paintUnder, { margin: '20% 0px 20% 0px' });
  live(cvOver, paintOver, { margin: '20% 0px 20% 0px' });
}
export {};

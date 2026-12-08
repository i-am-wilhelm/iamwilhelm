/**
 * Everyone, Searchable: the crowd in the dither.
 *
 * One low-resolution canvas fixed behind the page. Ten people stand in it in
 * three staggered rows: five small and full-length at the back, three cut at
 * the knee in front of them, two close enough to show from the chest up.
 * Each is shaded as a body lit from the upper left (a head with a face, a
 * neck, shoulders, arms, a torso, legs; half of them in a long coat) and
 * then put through an ordered dither, so they are made of the same red dots
 * as the static around them.
 *
 * Nothing here moves on its own. When the page changes step (the inline
 * script fires `es:step`), the crowd re-forms for about three seconds: some
 * tear sideways and dissolve, others form, one after another, and then the
 * canvas holds still until the next step. More of them stand as the reader
 * gets further down the page. Under reduced motion each change is one cut.
 */

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const CELL = 3;

/* x, head y, head radius (of the height), phase, hair (0 cropped, 1 short, 2 long), shoulder half-width, brightness, coat */
const PEOPLE: number[][] = [
  [0.520, 0.33, 0.027, 0.3, 1, 2.5, 0.50, 0],
  [0.630, 0.30, 0.029, 1.9, 2, 2.3, 0.52, 1],
  [0.745, 0.34, 0.026, 3.3, 0, 2.7, 0.50, 0],
  [0.860, 0.31, 0.028, 4.6, 1, 2.6, 0.52, 1],
  [0.965, 0.33, 0.027, 5.8, 2, 2.3, 0.50, 0],
  [0.575, 0.30, 0.043, 0.9, 0, 2.7, 0.74, 1],
  [0.800, 0.27, 0.046, 2.6, 2, 2.4, 0.76, 0],
  [0.925, 0.32, 0.041, 4.1, 1, 2.6, 0.72, 0],
  [0.685, 0.36, 0.082, 1.4, 1, 2.7, 1.00, 0],
  [0.900, 0.44, 0.074, 3.7, 2, 2.4, 1.00, 1],
];

/** Light on a round limb, from the upper left; `nx` runs -1..1 across it. */
function round(nx: number) {
  if (nx <= -1 || nx >= 1) return 0;
  const l = -0.5 * nx + 0.72 * Math.sqrt(1 - nx * nx);
  return l > 0 ? l : 0;
}

function hash(v: number) {
  let k = v | 0;
  k = Math.imul(k ^ (k >>> 15), 2246822519);
  k = Math.imul(k ^ (k >>> 13), 3266489917);
  return ((k ^ (k >>> 16)) >>> 0) / 4294967296;
}

export function mountCrowd() {
  const cv = document.createElement('canvas');
  cv.className = 'ix-crowd';
  cv.setAttribute('aria-hidden', 'true');
  document.body.appendChild(cv);
  const ctx = cv.getContext('2d');
  if (!ctx) return;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const N = PEOPLE.length;
  const A = new Array<number>(N).fill(0), T = new Array<number>(N).fill(0), D = new Array<number>(N).fill(0);
  let w = 0, h = 0, tick = 0, tt = 0;
  let img: ImageData, buf: Float32Array, seed: Float32Array;

  const size = () => {
    w = Math.max(8, Math.ceil(window.innerWidth / CELL));
    h = Math.max(8, Math.ceil(window.innerHeight / CELL));
    cv.width = w; cv.height = h;
    img = ctx.createImageData(w, h);
    buf = new Float32Array(w * h);
    seed = new Float32Array(w);
    for (let i = 0; i < w; i++) { const s = Math.sin(i * 12.9898) * 43758.5453; seed[i] = s - Math.floor(s); }
  };

  const person = (k: number, wide: boolean) => {
    const d = PEOPLE[k], a = A[k];
    const R = d[2] * h * (wide ? 1 : 0.6);
    const fx = wide ? d[0] : 0.08 + (d[0] - 0.52) * 1.9;
    const px = fx * w + Math.sin(tt * 0.5 + d[3]) * R * 0.1;
    const py = d[1] * h + Math.sin(tt * 1.1 + d[3]) * R * 0.04;
    const turn = 0.22 * Math.sin(tt * 0.4 + d[3] * 1.7);
    const hair = d[4], sw = d[5], br = d[6], coat = d[7], tear = 4 * a * (1 - a) * 0.6;
    const chest = sw * 0.7, waist = sw * 0.54, hip = sw * 0.66, sc = sw / 2.6;
    const x0 = Math.max(0, Math.floor(px - R * (sw + 1.3))), x1 = Math.min(w - 1, Math.ceil(px + R * (sw + 1.3)));
    const y0 = Math.max(0, Math.floor(py - R * 1.9)), y1 = Math.min(h - 1, Math.ceil(py + R * 19.5));
    for (let yy = y0; yy <= y1; yy++) {
      const v = (yy - py) / R;
      const off = tear * Math.sin(yy * 1.9 + tt * 7 + d[3]);
      const vn = v / 1.32, tp = vn > 0 ? vn : 0, taper = 1 - 0.3 * tp * tp;
      /* this row of the body: torso, arm, leg and coat half-widths */
      let hwT = 0, ax = 0, ahw = 0, lx = 0, lhw = 0, hwC = 0;
      if (v > 1.5 && v < 8.7) {
        if (v < 2.4) { const s0 = (v - 1.5) / 0.9; hwT = 0.5 + (sw - 0.5) * s0 * (2 - s0); }
        else if (v < 6.2) hwT = chest + (waist - chest) * (v - 2.4) / 3.8;
        else if (v < 7.6) hwT = waist + (hip - waist) * (v - 6.2) / 1.4;
        else hwT = hip;
      }
      if (v > 2.0 && v < 9.9) {
        ax = sw * 0.86 + 0.03 * (v - 2);
        ahw = (v < 5.8 ? 0.42 - 0.08 * (v - 2) / 3.8 : (v < 8.6 ? 0.34 - 0.08 * (v - 5.8) / 2.8 : 0.3)) * sc;
      }
      if (v > 7.6 && v < 19.3) {
        lx = sw * 0.33 + 0.004 * (v - 7.6);
        if (v < 13) lhw = 0.66 - 0.22 * (v - 7.6) / 5.4;
        else if (v < 15) lhw = 0.44 + 0.02 * (v - 13) / 2;
        else if (v < 18.4) lhw = 0.46 - 0.19 * (v - 15) / 3.4;
        else { lhw = 0.5; lx += 0.2; }
        lhw *= sc;
      }
      if (coat && v > 2.4 && v < 12.5) hwC = sw * (0.72 + 0.08 * (v - 2.4) / 10.1);
      for (let xx = x0; xx <= x1; xx++) {
        const u = (xx - px) / R + off, hu = u < 0 ? -u : u;
        let tone = 0;
        if (v < 1.95) {
          const ue = u / taper, rr = ue * ue + vn * vn;
          if (rr < 1) {
            /* the head as a lit ball, then the face taken out of it in shadow */
            const nz = Math.sqrt(1 - rr);
            const lit = -0.5 * ue - 0.55 * vn + 0.67 * nz;
            tone = 0.2 + 0.8 * (lit > 0 ? lit : 0);
            const fu = u - turn * nz, afu = fu < 0 ? -fu : fu;
            const ex = afu - 0.4, ey = v + 0.08;
            tone -= 0.44 * Math.exp(-(ex * ex * 18 + ey * ey * 40));
            if (afu < 0.78) tone -= 0.12 * Math.exp(-(ey + 0.1) * (ey + 0.1) * 70);
            if (v > -0.05 && v < 0.5) {
              tone += 0.16 * Math.exp(-(fu + 0.05) * (fu + 0.05) * 90);
              tone -= 0.2 * Math.exp(-(fu - 0.13) * (fu - 0.13) * 70) * (v + 0.05) / 0.55;
            }
            const ny = v - 0.52; tone -= 0.2 * Math.exp(-(fu * fu * 30 + ny * ny * 120));
            const my = v - 0.78; tone -= 0.3 * Math.exp(-(fu * fu * 7 + my * my * 260));
            const jy = v - 0.96; tone -= 0.1 * Math.exp(-(fu * fu * 8 + jy * jy * 80));
            const hl = hair === 0 ? -0.98 + 0.2 * fu * fu : (hair === 1 ? -0.62 + 0.3 * fu * fu : -0.58 + 0.95 * fu * fu);
            if (v < hl) tone = tone * 0.32 + 0.07 + 0.05 * Math.sin(fu * 22 + v * 3);
            if (tone < 0.05) tone = 0.05;
          } else if (hair === 2) {
            const a1 = u / 1.24, b1 = (v + 0.12) / 1.42;
            if ((v < 0.3 && a1 * a1 + b1 * b1 < 1) || (v >= 0.3 && hu < 1.2 && hu > 0.5)) tone = 0.14 + 0.07 * Math.sin(u * 20 + v * 2) + (u < 0 ? 0.06 : 0);
          } else if (hair === 1 && v < -0.3) {
            const a2 = u / 1.09, b2 = (v + 0.1) / 1.38;
            if (a2 * a2 + b2 * b2 < 1) tone = 0.13 + 0.05 * Math.sin(u * 24);
          }
          if (tone === 0 && v > 0.9 && hu < 0.5) tone = (0.1 + 0.45 * round(u / 0.5)) * Math.min(1, 0.35 + (v - 1.0) * 1.3);
        }
        if (hwT > 0 && hu < hwT) {
          let t2 = 0.1 + 0.6 * round(u / hwT);
          if (v < 2.9) { const cl = hu - (v - 1.62) * 0.55; t2 -= 0.16 * Math.exp(-cl * cl * 50); }
          if (v > 7.3 && v < 7.55) t2 *= 0.5; else if (v >= 7.55) t2 *= 0.8;
          if (v > 8.0 && hu < (v - 8.0) * 0.3) t2 = 0;
          if (t2 > tone) tone = t2;
        }
        if (ahw > 0) {
          const du = hu - ax;
          if (du < ahw && du > -ahw) {
            const t3 = 0.09 + 0.55 * round((u < 0 ? -du : du) / ahw) + (v > 8.6 ? 0.08 : 0);
            if (t3 > tone) tone = t3;
          }
        }
        if (lhw > 0) {
          const dl = hu - lx;
          if (dl < lhw && dl > -lhw) {
            const t4 = (0.08 + 0.5 * round((u < 0 ? -dl : dl) / lhw)) * 0.82;
            if (t4 > tone) tone = t4;
          }
        }
        if (hwC > 0 && hu < hwC) {
          let t5 = 0.1 + 0.5 * round(u / hwC);
          if (hu < 0.07 && v > 3) t5 *= 0.4;
          if (t5 > tone) tone = t5;
        }
        if (tone > 0) {
          if (tone < 0.05) tone = 0.05;
          const idx = yy * w + xx;
          /* nearer people are painted later and cover the ones behind them */
          buf[idx] = buf[idx] * (1 - a) + tone * br * a;
        }
      }
    }
  };

  const progress = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    return max > 0 ? Math.min(1, window.scrollY / max) : 0;
  };

  const draw = () => {
    const d = img.data, p = progress();
    /* over the water the crowd is drawn in the dark, on the black field in the red */
    const flood = document.body.classList.contains('flood');
    const r = flood ? 16 : 255, g = flood ? 0 : 42, b = flood ? 4 : 60;
    const wide = window.innerWidth >= 900;
    buf.fill(0);
    for (let k = 0; k < N; k++) if (A[k] > 0.02) person(k, wide);
    let i = 0, j = 0;
    for (let yy = 0; yy < h; yy++) {
      const row = (yy & 3) * 4;
      for (let xx = 0; xx < w; xx++, i += 4, j++) {
        let n = (Math.imul(xx, 374761393) + Math.imul(yy, 668265263) + Math.imul(tick, 1274126177)) | 0;
        n = Math.imul(n ^ (n >>> 13), 1274126177);
        const rnd = ((n ^ (n >>> 16)) >>> 0) / 4294967296;
        const tone = buf[j];
        let on: boolean;
        if (tone > 0.001) {
          on = tone * (0.9 + 0.2 * rnd) > (BAYER[row + (xx & 3)] + 0.5) / 16;
        } else {
          /* the static between them: sparse grain, and streaks falling on the exhibit side */
          let ph = yy / h * 1.4 - tt * (0.04 + 0.1 * seed[xx]) + seed[xx];
          ph -= Math.floor(ph);
          const kx = wide ? Math.min(1, Math.max(0, (xx / w - 0.46) / 0.16)) : 0.5;
          on = rnd < 0.004 + (0.006 + (ph > 0.93 ? 0.09 + 0.12 * p : 0)) * kx;
        }
        d[i] = r; d[i + 1] = g; d[i + 2] = b; d[i + 3] = on ? 255 : 0;
      }
    }
    ctx.putImageData(img, 0, 0);
  };

  let stepN = 0, burstStart = 0, burstEnd = 0, running = false, lastF = 0;
  /* who stands after this step: three at the top of the page, all ten by the end, a different set each time */
  const retarget = () => {
    stepN++;
    const want = Math.min(N, 3 + Math.round(progress() * 7));
    const order: [number, number][] = [];
    for (let k = 0; k < N; k++) order.push([hash(k * 7919 + stepN * 104729), k]);
    order.sort((m, n) => m[0] - n[0]);
    order.forEach(([, k], i) => { T[k] = i < want ? 1 : 0; D[k] = i * 0.14; });
  };
  const settle = () => { for (let k = 0; k < N; k++) A[k] = T[k]; draw(); };
  const loop = (now: number) => {
    if (now >= burstEnd) { running = false; settle(); return; }
    requestAnimationFrame(loop);
    if (now - lastF < 70) return;
    const dt = Math.min(0.2, (now - lastF) / 1000);
    lastF = now; tt += dt; tick = (tick + 1) | 0;
    const el = (now - burstStart) / 1000;
    for (let k = 0; k < N; k++) {
      if (el < D[k]) continue;
      if (A[k] < T[k]) A[k] = Math.min(T[k], A[k] + dt / 0.9);
      else if (A[k] > T[k]) A[k] = Math.max(T[k], A[k] - dt / 0.9);
    }
    draw();
  };
  const kick = () => {
    retarget();
    if (still) { settle(); return; }
    burstStart = performance.now(); burstEnd = burstStart + 2800;
    if (!running) { running = true; lastF = burstStart; requestAnimationFrame(loop); }
  };

  size();
  kick();
  document.addEventListener('es:step', kick);
  addEventListener('resize', () => { size(); if (!running) draw(); });
  new MutationObserver(() => { if (!running) draw(); }).observe(document.body, { attributes: true, attributeFilter: ['class'] });
}

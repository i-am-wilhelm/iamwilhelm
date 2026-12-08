/* The Loud Sky: what its bumpers draw. Plain script, set into the page by
   src/lib/seen.ts (FIXES) after the page's own script; the source file
   ships as delivered.

   Every drawing is a function of the bumper's p alone (0 to 1, from the
   scroll kit's `iw:bumper`), so it reads the same forwards and backwards
   and at any speed, and nothing runs on a clock: there is no loop to stop
   under reduced motion. Each is finished by p = 0.8, where a big bumper's
   rest point holds the page, and stays finished to p = 1.

   The marks are the page's own: its coral and cerulean wave field (the
   same pixel field, crest and trough), its white source dot, its teal
   observer, its dashed sight lines, the tide's globe, the ring wave's
   spiral, the redshift's grid, the ruler's coral dots, and the page's
   drifting accent for a trace. The canvases are clear over the page's
   ground, so the drift from blue to red runs through them untouched. */
(() => {
  'use strict';
  const bumpers = [].slice.call(document.querySelectorAll('.lsb[data-bumper-name]'));
  if (!bumpers.length) return;
  const root = document.documentElement;
  const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
  const lerp = (a, b, t) => a + (b - a) * t;
  const ramp = (p, a, b) => clamp((p - a) / (b - a));
  const smooth = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
  const TAU = Math.PI * 2;
  const CORAL = [255, 107, 87], CER = [58, 160, 255];
  const P2 = (c) => (3 * c * c - 1) / 2;

  /* The page's pixel field: crest coral, trough cerulean, strength as alpha. */
  function field(it, w, h) {
    const cell = clamp(Math.sqrt((w * h) / 60000), 2.5, 4.5);
    const bw = Math.max(8, Math.round(w / cell)), bh = Math.max(8, Math.round(h / cell));
    if (!it.F || it.F.bw !== bw || it.F.bh !== bh) {
      const c = document.createElement('canvas');
      c.width = bw; c.height = bh;
      const x = c.getContext('2d'), img = x.createImageData(bw, bh);
      it.F = { c, x, img, d: img.data, bw, bh };
    }
    return it.F;
  }
  function put(d, i, v) {
    const a = v < 0 ? -v : v, s = a > 1 ? 1 : a, col = v > 0 ? CORAL : CER;
    d[i] = col[0]; d[i + 1] = col[1]; d[i + 2] = col[2]; d[i + 3] = (Math.pow(s, 0.8) * 255) | 0;
  }
  function blit(ctx, F, w, h) {
    F.x.putImageData(F.img, 0, 0);
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(F.c, 0, 0, w, h);
  }
  function sourceDot(ctx, x, y, a) {
    if (a <= 0) return;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.beginPath(); ctx.arc(x, y, 7, 0, TAU); ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 1.4; ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y, 3.4, 0, TAU); ctx.fillStyle = '#fff'; ctx.fill();
    ctx.restore();
  }

  const ART = {
    /* Sound to space. The street's source sinks away below, its rings thin
       out with the air and stop; in the quiet above, a world comes up and
       is pulled into two bulges, the tide that follows. */
    'leave-the-air'(it, ctx, w, h, p) {
      const F = field(it, w, h), d = F.d, bw = F.bw, bh = F.bh, cell = w / bw;
      const S = Math.min(w, h) / 2, rise = smooth(ramp(p, 0.04, 0.56));
      const sx = w / 2, sy = h * (0.8 + 1.5 * rise), top = sy - 1.3 * h, band = 0.4 * h;
      const k = TAU / (S * 0.36), ph = TAU * 6 * p;
      let i = 0;
      for (let y = 0; y < bh; y++) {
        const py = (y + 0.5) * cell, air = smooth((py - top) / band), dy = py - sy;
        for (let x = 0; x < bw; x++, i += 4) {
          if (air <= 0) { d[i + 3] = 0; continue; }
          const dx = (x + 0.5) * cell - sx, r = Math.sqrt(dx * dx + dy * dy);
          put(d, i, (0.85 * air * Math.cos(k * r - ph)) / Math.pow(0.6 + r / S, 0.38));
        }
      }
      blit(ctx, F, w, h);
      sourceDot(ctx, sx, sy, 1);

      const g = smooth(ramp(p, 0.36, 0.6)), b = smooth(ramp(p, 0.5, 0.78));
      if (g <= 0) return;
      const cx = w / 2, cy = h * (0.5 + 0.1 * (1 - g)), Rm = S * 0.5, B = Rm * 0.24 * b, Re = Rm * 0.8, th0 = lerp(-0.5, 0.45, smooth(ramp(p, 0.4, 0.8))), N = 160;
      const pt = (r, th) => [cx + r * Math.cos(th), cy - r * Math.sin(th)];
      ctx.save();
      ctx.globalAlpha = g;
      ctx.beginPath();
      for (let q = 0; q <= N; q++) { const th = (q / N) * TAU, c = pt(Rm + B * P2(Math.cos(th - th0)), th); q ? ctx.lineTo(c[0], c[1]) : ctx.moveTo(c[0], c[1]); }
      ctx.closePath(); ctx.fillStyle = 'rgba(58,160,255,.55)'; ctx.fill();
      ctx.beginPath();
      for (let q = 0; q <= N; q++) { const th = (q / N) * TAU, c = pt(Rm + B * Math.max(0, P2(Math.cos(th - th0))), th); q ? ctx.lineTo(c[0], c[1]) : ctx.moveTo(c[0], c[1]); }
      ctx.closePath(); ctx.moveTo(cx + Rm, cy); ctx.arc(cx, cy, Rm, 0, TAU); ctx.fillStyle = 'rgba(255,107,87,.9)'; ctx.fill('evenodd');
      ctx.setLineDash([2, 4]); ctx.strokeStyle = 'rgba(255,255,255,.4)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(cx, cy, Rm, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
      const gr = ctx.createRadialGradient(cx - Re * 0.3, cy - Re * 0.3, Re * 0.1, cx, cy, Re);
      gr.addColorStop(0, '#1c3a5c'); gr.addColorStop(1, '#0a1626');
      ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(cx, cy, Re, 0, TAU); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 1; ctx.stroke();
      ctx.restore();
    },

    /* Farther out. The ringed planet and its spiral wave fall away to a
       point; what crosses the dark from it to the observer is a wave and
       nothing else. */
    'the-wave-alone'(it, ctx, w, h, p) {
      const F = field(it, w, h), d = F.d, bw = F.bw, bh = F.bh, cell = w / bw;
      const edge = Math.max(30, w * 0.12), xs = edge, xo = w - edge, cy = h / 2;
      const away = smooth(ramp(p, 0.03, 0.5));
      const cx = lerp(w / 2, xs, away), R = lerp(Math.min(w, h) * 0.47, 2.5, away), ph = TAU * 3 * p;
      const fade = 1 - smooth(ramp(p, 0.38, 0.5)), wound = smooth((R - 36) / 150);
      const front = ramp(p, 0.46, 0.78), L = xo - xs, xf = lerp(xs, xo, front), rf = front * L;
      const lam = Math.max(26, L / 13), tph = TAU * 7 * Math.min(p, 0.8), kk = TAU / lam;
      let i = 0;
      for (let y = 0; y < bh; y++) {
        const dy = (y + 0.5) * cell - cy;
        for (let x = 0; x < bw; x++, i += 4) {
          const dx = (x + 0.5) * cell - cx, r = Math.sqrt(dx * dx + dy * dy) / R;
          if (fade <= 0 || r < 0.33 || r > 1) {
            /* Past the planet: the rings its wave makes on the way out, as far as the wave has got. */
            const rr = Math.sqrt(dx * dx + dy * dy + (cx - xs) * (2 * dx + cx - xs));
            if (front > 0 && rr < rf) put(d, i, (0.5 * smooth(rr / 34) * smooth((rf - rr) / 46) * Math.sin(kk * rr - tph)) / (1 + (1.7 * rr) / L));
            else d[i + 3] = 0;
            continue;
          }
          let a = 0, col = CORAL, base = 0.2;
          if (r < 0.43) base = r < 0.41 ? 0.09 : 0.2;
          else {
            const u = (r - 0.43) / 0.57, env = wound * Math.min(1, u / 0.16) * Math.exp(-u * u * 1.9);
            const v = env * Math.cos(2 * Math.atan2(-dy, dx) + 26 * u * u - ph);
            a = v < 0 ? -v : v; if (v < 0) col = CER;
          }
          d[i] = col[0] * a + 214 * (1 - a); d[i + 1] = col[1] * a + 220 * (1 - a); d[i + 2] = col[2] * a + 236 * (1 - a);
          d[i + 3] = (255 * fade * smooth((1 - r) / 0.07) * smooth((r - 0.33) / 0.04) * Math.max(base, Math.pow(a, 0.8) * 0.96)) | 0;
        }
      }
      blit(ctx, F, w, h);
      if (fade > 0) {
        const rp = R * 0.27, gr = ctx.createRadialGradient(cx - rp * 0.35, cy - rp * 0.35, rp * 0.1, cx, cy, rp);
        gr.addColorStop(0, '#efe3c2'); gr.addColorStop(0.6, '#b9a273'); gr.addColorStop(1, '#5f4f31');
        ctx.save(); ctx.globalAlpha = fade; ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(cx, cy, rp, 0, TAU); ctx.fill(); ctx.restore();
      }
      const lit = smooth(ramp(p, 0.36, 0.52));
      if (lit > 0) {
        ctx.save(); ctx.globalAlpha = lit; ctx.setLineDash([2, 5]); ctx.strokeStyle = 'rgba(255,255,255,.3)'; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(xs, cy); ctx.lineTo(xo, cy); ctx.stroke(); ctx.restore();
      }
      if (front > 0) {
        const A = Math.min(h * 0.13, 48);
        ctx.strokeStyle = it.acc; ctx.lineWidth = 2.2; ctx.lineJoin = 'round'; ctx.beginPath();
        for (let x = xs; x <= xf; x += 1.5) {
          const env = smooth((x - xs) / 34) * smooth((xf - x) / 46);
          const y = cy - A * env * Math.sin((TAU * (x - xs)) / lam - tph);
          x > xs ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
        }
        ctx.stroke();
      }
      sourceDot(ctx, xs, cy, lit);
      const I = smooth(ramp(p, 0.74, 0.8));
      ctx.save(); ctx.globalAlpha = lit;
      if (I > 0.02) { ctx.beginPath(); ctx.arc(xo, cy, 8 + 16 * I, 0, TAU); ctx.fillStyle = 'rgba(70,224,181,' + (0.35 * I).toFixed(3) + ')'; ctx.fill(); }
      ctx.beginPath(); ctx.arc(xo, cy, 4 + 3 * I, 0, TAU); ctx.fillStyle = '#46e0b5'; ctx.fill();
      ctx.restore();
    },

    /* No source. The merged hole's last rings leave and the place they
       came from goes quiet and is gone; then space itself comes up as a
       grid, carrying a wave with no centre, and stretches. */
    'no-source'(it, ctx, w, h, p) {
      const F = field(it, w, h), d = F.d, bw = F.bw, bh = F.bh, cell = w / bw;
      const S = Math.min(w, h) / 2, cx = w / 2, cy = h / 2, diag = Math.hypot(w, h) / 2;
      const quiet = lerp(-0.5 * S, diag + 0.6 * S, smooth(ramp(p, 0.05, 0.5)));
      const k = TAU / (S * 0.34), ph = TAU * 4 * p;
      const G = smooth(ramp(p, 0.4, 0.76)), a = lerp(1, 1.6, smooth(ramp(p, 0.4, 0.8)));
      const kp = TAU / (S * 0.46 * a), pph = TAU * 1.5 * Math.min(p, 0.8);
      let i = 0;
      for (let y = 0; y < bh; y++) {
        const dy = (y + 0.5) * cell - cy;
        for (let x = 0; x < bw; x++, i += 4) {
          const dx = (x + 0.5) * cell - cx, r = Math.sqrt(dx * dx + dy * dy);
          let v = 0;
          const ring = smooth((r - quiet) / (0.5 * S));
          if (ring > 0) v = (0.85 * ring * Math.cos(k * r - ph)) / Math.pow(0.6 + r / S, 0.38);
          if (G > 0) v += 0.5 * G * Math.cos(kp * dx - pph);
          put(d, i, v);
        }
      }
      blit(ctx, F, w, h);
      if (G > 0) {
        const step = S * 0.3 * a;
        ctx.strokeStyle = 'rgba(255,255,255,' + (0.3 * G).toFixed(3) + ')'; ctx.lineWidth = 1; ctx.beginPath();
        for (let n = -40; n <= 40; n++) {
          const gx = cx + n * step, gy = cy + n * step;
          if (gx >= 0 && gx <= w) { ctx.moveTo(gx, 0); ctx.lineTo(gx, h); }
          if (gy >= 0 && gy <= h) { ctx.moveTo(0, gy); ctx.lineTo(w, gy); }
        }
        ctx.stroke();
      }
      const hole = 1 - smooth(ramp(p, 0.04, 0.2));
      if (hole > 0) {
        ctx.save(); ctx.globalAlpha = hole;
        ctx.beginPath(); ctx.arc(cx, cy, 6, 0, TAU); ctx.fillStyle = '#000'; ctx.fill();
        ctx.lineWidth = 1.3; ctx.strokeStyle = 'rgba(255,255,255,.92)'; ctx.stroke();
        ctx.restore();
      }
    },

    /* One ruler. Eight waves, shortest to longest, each gathers itself
       into one coral dot on its own line: the ruler the next section
       prints, drawn to the same measure. */
    'one-ruler'(it, ctx, w, h, p) {
      const left = Math.max(16, (w - 1100) / 2 + 16), tw = Math.min(704, w - 32);
      const rs = parseFloat((document.getElementById('nRS') || {}).textContent) || 479;
      const M = [5.4e-7, 343 / 220, 1.4e4, 4.1e6, 2e7, 2.133e8, 4.009e8, rs * 9.4607e21];
      const CYC = [46, 29, 18, 11.5, 7.5, 4.8, 3, 1.4];
      const rowH = h / (M.length + 1), A = rowH * 0.36;
      for (let n = 0; n < M.length; n++) {
        const y0 = rowH * (n + 1), xd = left + (tw * (Math.log10(M[n]) + 7)) / 32;
        const show = smooth(ramp(p, 0.02 + n * 0.02, 0.14 + n * 0.02));
        const fold = smooth(ramp(p, 0.3 + n * 0.02, 0.56 + n * 0.02));
        const dot = smooth(ramp(p, 0.46 + n * 0.02, 0.62 + n * 0.02));
        if (show <= 0) continue;
        ctx.save();
        ctx.globalAlpha = show;
        ctx.strokeStyle = 'rgba(255,255,255,' + (0.16 * fold).toFixed(3) + ')'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(left, y0); ctx.lineTo(left + tw, y0); ctx.stroke();
        if (fold < 1) {
          const sig = lerp(tw * 1.2, 5, fold), kx = (TAU * CYC[n]) / tw, ph = TAU * (2 + n * 0.35) * p, amp = A * (1 - fold * fold);
          const trace = () => {
            ctx.beginPath();
            const x0 = Math.max(left, xd - 2.6 * sig), x1 = Math.min(left + tw, xd + 2.6 * sig);
            for (let x = x0; x <= x1; x += 1) {
              const e = (x - xd) / sig, y = y0 - amp * Math.exp(-e * e) * Math.sin(kx * (x - left) - ph);
              x > x0 ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
            }
          };
          ctx.lineWidth = 2; ctx.lineJoin = 'round';
          ctx.save(); ctx.beginPath(); ctx.rect(0, y0 - rowH, w, rowH); ctx.clip(); ctx.strokeStyle = '#ff6b57'; trace(); ctx.stroke(); ctx.restore();
          ctx.save(); ctx.beginPath(); ctx.rect(0, y0, w, rowH); ctx.clip(); ctx.strokeStyle = '#3aa0ff'; trace(); ctx.stroke(); ctx.restore();
        }
        if (dot > 0) { ctx.beginPath(); ctx.arc(xd, y0, 5 * dot, 0, TAU); ctx.fillStyle = '#ff6b57'; ctx.fill(); }
        ctx.restore();
      }
    },
  };

  /* The small bumpers: one trace, the last movement's, settles into the
     next movement's. Each shape is the wave its movement draws. */
  const SHAPE = {
    tide: (u) => { const dd = 3 * u, v = P2(Math.cos(TAU * dd - (TAU * dd) / 29.53)) + 0.46 * P2(Math.cos(TAU * dd)); return ((v + 0.73) / 2.19) * 2 - 1; },
    sun: (u) => Math.sin(TAU * 15 * u) * (0.5 + 0.5 * Math.cos(TAU * 1.5 * u)),
    rings: (u) => Math.min(1, u / 0.12) * Math.exp(-u * u * 0.9) * Math.cos(TAU * (1.5 * u + 9 * u * u)),
    pulsar: (u) => { let s = 0; for (let c = 0.07; c < 1; c += 0.143) { const e = (u - c) / 0.011; s += Math.exp(-e * e); } return -0.45 + 1.4 * s; },
    chirp: (u) => { const m = 0.84; if (u < m) { const t = m - u; return Math.min(1, 0.36 * Math.pow(t + 0.004, -0.25)) * Math.cos(64 * Math.pow(t, 0.625)); } return Math.exp(-(u - m) / 0.018) * Math.cos(210 * (u - m)); },
    redshift: (u) => 0.8 * Math.sin((TAU * 11 * Math.log(1 + u)) / Math.LN2),
    firstsound: (u) => { const c = (u - 0.5) / 0.03, s = (Math.abs(u - 0.5) - 0.3) / 0.035; return -0.35 + 1.25 * Math.exp(-c * c) + 0.8 * Math.exp(-s * s); },
  };
  function handOver(from, to) {
    return (it, ctx, w, h, p) => {
      const left = Math.max(16, (w - 1100) / 2 + 16), right = w - left, y0 = h / 2, A = Math.min(h * 0.34, 64), m = smooth(ramp(p, 0.08, 0.8));
      ctx.strokeStyle = 'rgba(255,255,255,.2)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(left, y0); ctx.lineTo(right, y0); ctx.stroke();
      ctx.strokeStyle = it.acc; ctx.lineWidth = 2; ctx.lineJoin = 'round'; ctx.beginPath();
      for (let x = left; x <= right; x += 1) {
        const u = (x - left) / (right - left), y = y0 - A * lerp(SHAPE[from](u), SHAPE[to](u), m);
        x > left ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      }
      ctx.stroke();
    };
  }
  ART['tide-to-sun'] = handOver('tide', 'sun');
  ART['sun-to-rings'] = handOver('sun', 'rings');
  ART['pulsar-to-chirp'] = handOver('pulsar', 'chirp');
  ART['redshift-to-first-sound'] = handOver('redshift', 'firstsound');

  const items = [];
  for (const el of bumpers) {
    const cv = el.querySelector('canvas'), draw = ART[el.getAttribute('data-bumper-name')];
    if (cv && draw) items.push({ el, cv, ctx: cv.getContext('2d'), draw, p: parseFloat(el.style.getPropertyValue('--p')) || 0, w: 0, h: 0, d: 1, due: false, F: null, acc: '#58aaff' });
  }
  function size(it) {
    const r = it.cv.getBoundingClientRect(), d = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.max(1, Math.round(r.width)), h = Math.max(1, Math.round(r.height));
    if (w === it.w && h === it.h && d === it.d) return;
    it.w = w; it.h = h; it.d = d; it.cv.width = Math.round(w * d); it.cv.height = Math.round(h * d);
  }
  const accent = () => getComputedStyle(root).getPropertyValue('--acc').trim() || '#58aaff';
  function paint(it) {
    it.due = false;
    size(it);
    it.acc = accent();
    const c = it.ctx;
    c.setTransform(it.d, 0, 0, it.d, 0, 0);
    c.clearRect(0, 0, it.w, it.h);
    try { it.draw(it, c, it.w, it.h, it.p); } catch (e) { console.error(e); }
  }
  function ask(it) { if (!it.due) { it.due = true; requestAnimationFrame(() => paint(it)); } }
  document.addEventListener('iw:bumper', (e) => {
    for (const it of items) if (it.el === e.target) { it.p = e.detail.p; ask(it); }
  });
  addEventListener('resize', () => items.forEach(ask));
  /* The page's accent goes on drifting under a bumper that is on screen,
     and the page sets it in its own frame, which may come after this
     script's: so after every scroll, one frame later, a bumper on screen
     whose trace is not in the accent as it stands is drawn again. */
  let look = 0;
  addEventListener('scroll', () => {
    if (look) return;
    look = requestAnimationFrame(() => requestAnimationFrame(() => {
      look = 0;
      const a = accent();
      for (const it of items) { if (it.acc === a) continue; const r = it.el.getBoundingClientRect(); if (r.bottom > 0 && r.top < innerHeight) ask(it); }
    }));
  }, { passive: true });
  if ('ResizeObserver' in window) for (const it of items) new ResizeObserver(() => ask(it)).observe(it.cv);
  items.forEach(ask);
})();

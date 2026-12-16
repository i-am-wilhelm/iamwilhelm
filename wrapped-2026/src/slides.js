// The ten slides. Each builds its type once and returns draw(t): a pure function of the time.
import { W, H, TAU, clamp01, lerp, seg, easeOut, smooth, hash, osc, count, T, appear, stamp, fit, img, pad4, night, NIGHT, embers, curtain, dome, domeInfo, scrim, rr } from '/w/src/kit.js';

const GILT = '220,187,118', INK = '243,234,216';
const LIT = { mythmaking: '#4fd0c0', futurist: '#ff6a55', original: '#e89a6c', money: '#6fd68f', seen: '#ecd292', poems: '#b894f5', machines: '#7fc8e8' };
const accent = (hex) => document.documentElement.style.setProperty('--accent', hex);
const dim = (c, a) => { if (a > 0) { c.fillStyle = `rgba(8,10,15,${a.toFixed(3)})`; c.fillRect(0, 0, W, H); } };
const teaser = (s) => T('c teaser', s);
const pulse = (t, t0, amp = 0.16, rate = 7) => (t < t0 ? 0 : amp * Math.exp(-(t - t0) * rate));

/* 01 · Cover ------------------------------------------------------------ */
async function s1({ art, cfg, tl }) {
  const a = T('c label ink', `MY ${cfg.YEAR},`, 'top:816px;font-size:122px');
  const b = T('c label gold', 'WRAPPED.', 'top:928px;font-size:196px;font-stretch:92%'); fit(b);
  const sub = T('c sub', 'Devoted to something. Here’s what.', 'top:1104px;font-style:italic');
  const small = T('c tiny', 'Please touch the exhibits.', 'top:1162px');
  return async (t) => {
    const mark = smooth(seg(t, 1.6, 2.3)), refl = easeOut(seg(t, 2.0, 3.3));
    const m = await dome(art, t, { mark, refl, dark: lerp(0.66, 0, smooth(seg(t, 1.0, 3.6))) });
    // the letter takes the light: one swell of it, a half sine
    const fl = Math.sin(Math.PI * seg(t, 1.6, 3.0)) * 0.5;
    if (fl > 0.01) { art.save(); art.globalCompositeOperation = 'lighter'; const g = art.createRadialGradient(m.cx, m.wl - m.mh / 2, 0, m.cx, m.wl - m.mh / 2, m.R0 * 1.5); g.addColorStop(0, `rgba(243,234,216,${fl.toFixed(3)})`); g.addColorStop(1, 'rgba(243,234,216,0)'); art.fillStyle = g; art.fillRect(0, 0, W, H); art.restore(); }
    scrim(art, 720, 1020, 0.55 + 0.38 * smooth(seg(t, 3.0, 3.8)));
    embers(art, t + 20, { n: 60, amount: 1, y0: 200, y1: H + 40 });
    stamp(a, t, tl.pay); stamp(b, t, tl.pay + 0.14, { from: 1.25 }); appear(sub, t, 4.3); appear(small, t, 4.9);
  };
}

/* 02 · Top locations ---------------------------------------------------- */
async function s2({ art, cfg, tl }) {
  accent(LIT.mythmaking);
  const map = await (await fetch('/w/assets/us-map.json')).json();
  const MX = 90, MY = 262, nation = new Path2D(map.nation), borders = new Path2D(map.borders);
  const stops = cfg.ROUTE.map((s) => (map.states[s] ? { s, x: map.states[s].c[0], y: map.states[s].c[1] } : { s, x: 870, y: 500, off: true }));
  const legs = []; for (let i = 0; i < stops.length - 1; i++) { const A = stops[i], B = stops[i + 1], mx = (A.x + B.x) / 2, my = (A.y + B.y) / 2, dx = B.x - A.x, dy = B.y - A.y, L = Math.hypot(dx, dy) || 1, k = 0.2 * (i % 2 ? -1 : 1); legs.push({ A, B, cx: mx - (dy / L) * L * k, cy: my + (dx / L) * L * k - L * 0.08 }); }
  const T0 = 0.4, STEP = 0.7875, arrive = (i) => T0 + STEP * i;      // stop i is reached at arrive(i)
  const q = (l, u) => [(1 - u) * (1 - u) * l.A.x + 2 * (1 - u) * u * l.cx + u * u * l.B.x, (1 - u) * (1 - u) * l.A.y + 2 * (1 - u) * u * l.cy + u * u * l.B.y];
  teaser('You got around this year.');
  const chips = T('c label', cfg.ROUTE.map((s, i) => `<span data-i="${i}" style="display:inline-block;color:rgb(${INK})">${s}</span>` + (i < cfg.ROUTE.length - 1 ? `<span data-a="${i}" style="display:inline-block;margin:0 14px;color:var(--accent)">&gt;</span>` : '')).join(''), 'top:178px;font-size:50px;font-stretch:90%;filter:drop-shadow(0 2px 10px rgba(0,0,0,.8))');
  const num = T('c num gold', String(cfg.MOVES), 'top:440px;font-size:600px');
  const lab = T('c label ink', cfg.MOVES === 1 ? 'MOVE.' : 'MOVES.', 'top:906px;font-size:152px');
  const sub = T('c sub', 'First time in Texas. Home is a moving target.<br>I aim well.', 'top:1068px');
  return async (t) => {
    night(art, t);
    art.save(); art.translate(MX, MY);
    // states lit as they are reached
    stops.forEach((s, i) => { if (s.off || t < arrive(i)) return; art.fillStyle = `rgba(79,208,192,${(0.16 + pulse(t, arrive(i), 0.5, 3)).toFixed(3)})`; art.fill(new Path2D(map.states[s.s].d)); });
    art.strokeStyle = `rgba(${INK},0.13)`; art.lineWidth = 1.2; art.stroke(borders);
    art.strokeStyle = `rgba(${GILT},0.7)`; art.lineWidth = 2.4; art.stroke(nation);
    // the line draws itself, leg by leg
    art.lineCap = 'round'; art.lineJoin = 'round';
    legs.forEach((l, i) => {
      const u = easeOut(seg(t, arrive(i), arrive(i + 1))); if (u <= 0) return;
      for (const [wd, col] of [[16, 'rgba(79,208,192,0.16)'], [5.5, '#4fd0c0'], [2, '#eafffb']]) {
        art.beginPath(); for (let k = 0; k <= 40; k++) { const [x, y] = q(l, (u * k) / 40); k ? art.lineTo(x, y) : art.moveTo(x, y); }
        art.setLineDash(l.B.off ? [3, 15] : []); art.globalAlpha = l.B.off ? 0.75 : 1; art.strokeStyle = col; art.lineWidth = wd; art.stroke();
      }
      art.setLineDash([]); art.globalAlpha = 1;
      if (u < 1) { const [x, y] = q(l, u); art.beginPath(); art.arc(x, y, 9 + osc(t, 2.5, 3), 0, TAU); art.fillStyle = '#eafffb'; art.fill(); }
    });
    // each stop stamps in: a pin and a ring that opens on a sine
    stops.forEach((s, i) => {
      if (s.off || t < arrive(i)) return; const a = t - arrive(i), ring = seg(a, 0, 0.7);
      art.beginPath(); art.arc(s.x, s.y, 12 + ring * 46, 0, TAU); art.strokeStyle = `rgba(234,255,251,${(1 - ring).toFixed(3)})`; art.lineWidth = 4; art.stroke();
      art.beginPath(); art.arc(s.x, s.y, 12 + osc(t, 1.4, 0.9, i), 0, TAU); art.fillStyle = `rgb(${GILT})`; art.fill(); art.lineWidth = 3.5; art.strokeStyle = '#0c1016'; art.stroke();
    });
    art.restore();
    dim(art, 0.62 * smooth(seg(t, tl.pay - 0.25, tl.pay + 0.3)));
    chips.querySelectorAll('[data-i]').forEach((e) => stamp(e, t, arrive(+e.dataset.i)));
    chips.querySelectorAll('[data-a]').forEach((e) => { e.style.opacity = seg(t, arrive(+e.dataset.a) + 0.15, arrive(+e.dataset.a) + 0.4).toFixed(3); });
    stamp(num, t, tl.pay, { from: 1.5, dur: 0.34 }); stamp(lab, t, tl.pay + 0.16); appear(sub, t, 4.6);
  };
}

/* 03 · Companies -------------------------------------------------------- */
async function s3({ art, cfg, tl }) {
  accent(LIT.money);
  const N = cfg.COMPANIES, ticks = [0, 1.0, 1.4, 2.45, 2.7, 2.95, 3.2];          // when the count reaches 1, 2, 3 ... then on to N
  const at = (k) => (k < ticks.length - 1 ? ticks[k] : k >= N - 1 ? tl.pay : lerp(2.45, tl.pay, (k - 3) / Math.max(1, N - 4)));
  teaser('They said pick a lane.');
  const num = T('c num gold', '1', 'top:176px;font-size:560px');
  const lab = T('c label ink', `${N === 1 ? 'COMPANY' : 'COMPANIES'} REGISTERED.`, 'top:626px;font-size:100px'); fit(lab);
  const row = (n, word, top) => T('c', `<span class="num acc" style="font-size:108px;display:inline-block;vertical-align:baseline">${n}</span><span class="label ink" style="font-size:86px;display:inline-block;margin-left:22px">${word}</span>`, `top:${top}px;line-height:1;white-space:nowrap`);
  const br = row(cfg.BRANDS, 'BRANDS.', 734), mk = row(cfg.MARKETS, 'MARKETS ENTERED.', 838);
  for (const r of [br, mk]) { const w = r.firstElementChild.getBoundingClientRect().width + r.lastElementChild.getBoundingClientRect().width + 22; if (w > 900) { r.style.transformOrigin = '50% 50%'; r.dataset.k = (900 / w).toFixed(4); } }
  const stampRow = (e, t, t0) => { stamp(e, t, t0); if (e.dataset.k) e.style.transform += ` scale(${e.dataset.k})`; };
  const took = T('c sub', 'I took all of them.', 'top:948px;font-style:italic;font-size:44px');
  const sub = T('c sub', 'All positioned for 2027.', 'top:1010px;font-size:38px;color:var(--soft)');
  const items = 'Supplements · Beauty · Pets · Politics · Law · Polling · Media · Publishing · Stationery · Astrology · Music · Games · and two we’ll call niche · ';
  const tick = T('', `<div style="white-space:nowrap;display:inline-block"><span>${items}</span><span>${items}</span></div>`, 'left:90px;width:900px;top:1118px;height:44px;overflow:hidden;font-size:29px;font-weight:800;font-stretch:88%;letter-spacing:.03em;color:var(--accent);-webkit-mask-image:linear-gradient(90deg,transparent,#000 8%,#000 92%,transparent);mask-image:linear-gradient(90deg,transparent,#000 8%,#000 92%,transparent)');
  const run = tick.firstElementChild, one = run.firstElementChild.getBoundingClientRect().width;
  const order = Array.from({ length: N }, (_, i) => i).sort((a, b) => Math.abs(a - (N - 1) / 2) - Math.abs(b - (N - 1) / 2) || a - b);
  const VX = 540, VY = 150, BY = 1420, X0 = -260, X1 = 1340;
  return async (t) => {
    let n = 1; for (let k = 1; k < N; k++) if (t >= at(k)) n = k + 1;
    night(art, t, '30,60,48');
    // the road: N lanes from one vanishing point, each lit as it is taken
    for (let k = 0; k < N; k++) {
      const a = X0 + ((X1 - X0) * k) / N, b = X0 + ((X1 - X0) * (k + 1)) / N, rank = order.indexOf(k), on = rank < n ? easeOut(seg(t, at(rank), at(rank) + 0.3)) : 0;
      art.beginPath(); art.moveTo(VX, VY); art.lineTo(a, BY); art.lineTo(b, BY); art.closePath();
      const g = art.createLinearGradient(0, VY, 0, BY); const al = 0.05 + on * (0.26 + osc(t, 0.05, 0.5, k));
      g.addColorStop(0, 'rgba(111,214,143,0)'); g.addColorStop(1, `rgba(111,214,143,${al.toFixed(3)})`); art.fillStyle = g; art.fill();
    }
    for (let k = 0; k <= N; k++) {
      const bx = X0 + ((X1 - X0) * k) / N;
      for (let j = 0; j < 9; j++) {
        const p = Math.pow((j / 9 + t * 0.09) % 1, 2.2), p2 = Math.min(1, p + 0.035 + p * 0.06);
        art.beginPath(); art.moveTo(lerp(VX, bx, p), lerp(VY, BY, p)); art.lineTo(lerp(VX, bx, p2), lerp(VY, BY, p2));
        art.strokeStyle = `rgba(${GILT},${(0.2 + p * 0.6).toFixed(3)})`; art.lineWidth = 1 + p * 7; art.stroke();
      }
    }
    dim(art, 0.5 * smooth(seg(t, tl.pay, tl.pay + 0.5)));
    num.textContent = String(n);
    let last = 0; for (let k = 1; k < N; k++) if (t >= at(k)) last = at(k);
    num.style.transform = `scale(${(1 + pulse(t, last, n === N ? 0.3 : 0.14)).toFixed(4)})`;
    stamp(lab, t, tl.pay + 0.1); stampRow(br, t, 4.0); stampRow(mk, t, 4.8); appear(took, t, 5.1); appear(sub, t, 5.4);
    run.style.transform = `translateX(${(-((t * 85) % one)).toFixed(2)}px)`;
    tick.style.opacity = (0.55 + 0.45 * smooth(seg(t, 4.8, 5.4))).toFixed(3);
  };
}

/* 04 · Top company ------------------------------------------------------ */
async function s4({ art, tl }) {
  const logo = await img('/w/assets/backgold/favicon.svg');
  teaser('Your most-played venture.');
  const word = T('c label', '<span class="ink" style="display:inline-block">BACK</span><span class="gold" style="display:inline-block">GOLD</span>', 'top:668px;font-size:196px;font-stretch:96%'); fit(word);
  const l1 = T('c sub', 'First client August 10. Launched August 13.', 'top:868px');
  const l2 = T('sub', 'Software of choice for the 2028 El Paso Convention, chosen by the Convention Oversight Committee.', 'left:110px;width:860px;text-align:center;top:940px;font-size:34px;font-weight:700;color:var(--soft)');
  const CX = 540, CY = 470, slots = [[CX, CY], ...Array.from({ length: 6 }, (_, i) => [CX + Math.cos((i / 6) * TAU - Math.PI / 2) * 250, CY + Math.sin((i / 6) * TAU - Math.PI / 2) * 250])];
  // six shuffles: each a rotation of the ring by a step and a swap with the middle
  const STEPS = 6, S0 = 0.4, SD = 0.43, perms = [Array.from({ length: 7 }, (_, i) => i)];
  for (let s = 0; s < STEPS; s++) { const p = perms[s].slice(), sw = 1 + Math.floor(hash(s * 5.7 + 2) * 6), rot = 1 + Math.floor(hash(s * 3.1 + 9) * 2); const r = p.map((slot) => (slot === 0 ? 0 : 1 + ((slot - 1 + rot) % 6))), q = r.map((slot) => (slot === 0 ? sw : slot === sw ? 0 : slot)); perms.push(q); }
  const CHOSEN = 3;
  return async (t) => {
    night(art, t, '34,44,84');
    const s = Math.min(STEPS - 1e-6, Math.max(0, (t - S0) / SD)), si = Math.floor(s), k = t < S0 ? 0 : smooth(seg(s - si, 0.05, 0.95));
    const win = smooth(seg(t, 3.0, tl.pay));
    for (let pass = 0; pass < 2; pass++) for (let i = 0; i < 7; i++) {
      if ((i === CHOSEN) !== (pass === 1)) continue;
      const A = slots[perms[si][i]], B = slots[perms[Math.min(STEPS, si + (t < S0 ? 0 : 1))][i]];
      let x = lerp(A[0], B[0], k) + Math.sin(Math.PI * k) * 46 * (i % 2 ? 1 : -1), y = lerp(A[1], B[1], k) - Math.sin(Math.PI * k) * 34 + osc(t, 5, 0.5, i * 1.3);
      let size = 150, a = 1;
      if (i === CHOSEN) { x = lerp(x, CX, win); y = lerp(y, CY, win); size = lerp(150, 300, easeOut(win)) * (1 + pulse(t, tl.pay, 0.12)); }
      else { a = 1 - win; size = lerp(150, 112, win); x = lerp(x, CX + (x - CX) * 1.5, win); y = lerp(y, CY + (y - CY) * 1.22, win); }
      art.save(); art.globalAlpha = a; art.translate(x, y); art.rotate(osc(t, 0.03, 0.4, i));
      if (i === CHOSEN && win > 0) { art.save(); art.globalCompositeOperation = 'lighter'; const g = art.createRadialGradient(0, 0, size * 0.3, 0, 0, size * 1.5); g.addColorStop(0, `rgba(240,190,76,${(0.5 * win).toFixed(3)})`); g.addColorStop(1, 'rgba(240,190,76,0)'); art.fillStyle = g; art.fillRect(-size * 1.5, -size * 1.5, size * 3, size * 3); art.restore(); }
      rr(art, -size / 2, -size / 2, size, size, size * 0.2);
      const g = art.createLinearGradient(0, -size / 2, 0, size / 2); g.addColorStop(0, '#222b3c'); g.addColorStop(1, '#131924'); art.fillStyle = g; art.fill();
      art.strokeStyle = `rgba(${GILT},0.6)`; art.lineWidth = 3; art.stroke();
      if (i === CHOSEN && win > 0) { art.globalAlpha = smooth(seg(win, 0.25, 0.8)); const w = size * 1.02, h = w * (326 / 326); art.drawImage(logo, -w / 2, -h / 2, w, h); }
      art.restore();
    }
    stamp(word, t, tl.pay + 0.05); appear(l1, t, 4.3); appear(l2, t, 4.8);
  };
}

/* 05 · Sites ------------------------------------------------------------ */
async function s5({ art, cfg, tl, SITES }) {
  accent(LIT.futurist);
  const shots = (await Promise.all(SITES.map((s) => img(`/w/assets/sites/${s.slug}.jpg`).catch(() => null)))).filter(Boolean);
  teaser('You shipped a few websites.');
  const num = T('c num gold', '0', 'top:300px;font-size:640px;transform-origin:50% 50%');
  const lab = T('c label ink', `${cfg.SITES === 1 ? 'SITE' : 'SITES'} LAUNCHED.`, 'top:812px;font-size:128px'); fit(lab);
  const sub = T('sub', 'Candidates, parties, a studio, a museum, and a few niche dropshipping ventures.', 'left:110px;width:860px;text-align:center;top:950px');
  const CW = 318, CH = 226, BAR = 26, n = shots.length, decoy = cfg.SITES + 4;
  const cards = shots.map((im, i) => ({ im, x: 90 + (i % 3) * 291 + (hash(i * 3.3) - 0.5) * 26, y: 196 + Math.floor(i / 3) * 76 + (hash(i * 7.7) - 0.5) * 16, r: (hash(i * 1.9 + 4) - 0.5) * 0.13, t0: -0.45 + i * (3.45 / Math.max(1, n - 1)) }));
  return async (t) => {
    night(art, t, '70,36,34');
    for (const [i, c] of cards.entries()) {
      const k = easeOut(seg(t, c.t0, c.t0 + 0.55)); if (k <= 0) continue;
      const x = lerp(540 - CW / 2, c.x, k), y = lerp(H + 60, c.y, k) + osc(t, 2.5, 0.3, i), r = lerp(0.7 * (i % 2 ? 1 : -1), c.r, k);
      art.save(); art.translate(x + CW / 2, y + CH / 2); art.rotate(r); art.translate(-CW / 2, -CH / 2);
      art.shadowColor = 'rgba(0,0,0,0.6)'; art.shadowBlur = 26; art.shadowOffsetY = 10;
      rr(art, 0, 0, CW, CH, 10); art.fillStyle = '#1b2230'; art.fill(); art.shadowColor = 'transparent';
      art.save(); rr(art, 0, 0, CW, CH, 10); art.clip(); art.drawImage(c.im, 0, BAR, CW, CH - BAR);
      art.fillStyle = '#232c3d'; art.fillRect(0, 0, CW, BAR);
      for (let d = 0; d < 3; d++) { art.beginPath(); art.arc(16 + d * 15, BAR / 2, 4.5, 0, TAU); art.fillStyle = ['#ff6a55', '#ecd292', '#6fd68f'][d]; art.fill(); }
      art.restore(); rr(art, 0, 0, CW, CH, 10); art.strokeStyle = `rgba(${GILT},0.5)`; art.lineWidth = 2; art.stroke(); art.restore();
    }
    const grow = smooth(seg(t, 3.3, tl.pay + 0.15));
    dim(art, 0.56 * grow);
    // the counter runs past the mark to a decoy, then settles
    const up = seg(t, 0.2, 3.2), v = t < 3.2 ? Math.round(decoy * (1 - Math.pow(1 - up, 1.6))) : count(t, 3.2, tl.pay, decoy, cfg.SITES);
    num.textContent = String(v);
    const sc = lerp(0.3, 1, grow) * (1 + pulse(t, tl.pay, 0.16)), blur = t < 3.2 ? 2.2 * (1 - up) + 0.8 : 0;
    num.style.transform = `translateY(${(lerp(470, 0, grow) + (t < 3.2 ? osc(t, 5, 9) : 0)).toFixed(2)}px) scale(${sc.toFixed(4)})`;
    num.style.filter = `blur(${blur.toFixed(2)}px) drop-shadow(0 4px 22px rgba(0,0,0,.8))`;
    stamp(lab, t, tl.pay + 0.15); appear(sub, t, 4.5);
  };
}

/* 06 · Apps ------------------------------------------------------------- */
async function s6({ art, cfg, tl, MACHINES }) {
  accent(LIT.machines);
  const tz = teaser('Then you got bored and built machines.'); tz.style.whiteSpace = 'nowrap'; fit(tz);
  const num = T('c num gold', String(cfg.APPS), 'top:338px;font-size:560px');
  const lab = T('c label ink', `${cfg.APPS === 1 ? 'APP' : 'APPS'} BUILT.`, 'top:796px;font-size:136px'); fit(lab);
  const sub = T('sub', 'A chart engine. An ancient computer. A snowflake machine. A DJ pit. A luxury journal. A chiptune machine. A classic game engine.', 'left:100px;width:880px;text-align:center;top:944px;font-size:33px;line-height:1.2');
  const tiny = T('c tiny', 'Nobody asked for the ancient computer. You’re welcome.', 'top:1098px;font-size:29px');
  // where in each loop's 640x336 frame the instrument sits: [centre x, centre y, half side]
  const CROP = { horoskopos: [320, 168, 160], 'the-antikythera-machine': [320, 168, 165], 'the-snowflake-machine': [320, 160, 150], 'the-pit': [330, 170, 160] };
  const lens = [...MACHINES.map((id) => ({ id })), { glyph: 'journal' }, { glyph: 'chip' }, { glyph: 'game' }];
  const P0 = [[185, 420], [422, 420], [658, 420], [895, 420], [303, 668], [540, 668], [777, 668]], R0 = 104, R1 = 56, BEAT = 0.42, at = (k) => 0.5 + k * BEAT;
  const glyph = (c, g, r, t) => {
    c.strokeStyle = '#ecd292'; c.fillStyle = '#ecd292'; c.lineWidth = r * 0.085; c.lineCap = 'round'; c.lineJoin = 'round';
    if (g === 'journal') { rr(c, -r * 0.42, -r * 0.55, r * 0.84, r * 1.1, r * 0.07); c.stroke(); c.beginPath(); c.moveTo(-r * 0.24, -r * 0.55); c.lineTo(-r * 0.24, r * 0.55); c.stroke(); c.beginPath(); c.moveTo(r * 0.12, -r * 0.55); c.lineTo(r * 0.12, -r * 0.08); c.lineTo(r * 0.22, -r * 0.2); c.lineTo(r * 0.32, -r * 0.08); c.lineTo(r * 0.32, -r * 0.55); c.fill(); for (const y of [0.12, 0.3]) { c.beginPath(); c.moveTo(-r * 0.08, r * y); c.lineTo(r * 0.28, r * y); c.stroke(); } }
    if (g === 'chip') { c.beginPath(); const y0 = r * 0.2; let x = -r * 0.6; c.moveTo(x, y0); for (const [dx, up] of [[0.18, 1], [0.24, 0], [0.14, 1], [0.3, 0], [0.16, 1], [0.18, 0]]) { const y = up ? y0 - r * 0.5 : y0; c.lineTo(x, y); x += r * dx; c.lineTo(x, y); } c.lineTo(x, y0); c.stroke(); for (let i = 0; i < 4; i++) { const h = r * (0.1 + 0.09 * (1 + Math.sin(TAU * 1.2 * t + i * 1.4))); c.fillRect(-r * 0.45 + i * r * 0.26, r * 0.62 - h, r * 0.14, h); } }
    if (g === 'game') { const a = r * 0.16; c.fillRect(-r * 0.56, -a / 2, a * 3, a); c.fillRect(-r * 0.56 + a, -a * 1.5, a, a * 3); c.beginPath(); c.arc(r * 0.28, r * 0.12, r * 0.12, 0, TAU); c.fill(); c.beginPath(); c.arc(r * 0.52, -r * 0.14, r * 0.12, 0, TAU); c.fill(); rr(c, -r * 0.74, -r * 0.44, r * 1.48, r * 0.88, r * 0.2); c.stroke(); }
  };
  return async (t) => {
    night(art, t, '32,62,82');
    const f = Math.floor(t * 30) % 159, frames = await Promise.all(MACHINES.map((id) => img(`/plates/loop-${id}/${pad4(f)}.jpg`)));
    const go = smooth(seg(t, 3.15, tl.pay + 0.1)), beat = 0.5 + 0.5 * Math.sin(TAU * (t - 0.5) / BEAT + Math.PI / 2);   // peaks on each beat
    lens.forEach((L, k) => {
      const on = easeOut(seg(t, at(k), at(k) + 0.22)), x = lerp(P0[k][0], 120 + 140 * k, go), y = lerp(P0[k][1], 262, go) + osc(t, 4 * (1 - go), 0.45, k * 0.9);
      const r = lerp(R0, R1, go) * (1 + pulse(t, at(k), 0.2, 6) + on * 0.025 * beat * (1 - go));
      art.save(); art.translate(x, y);
      if (on > 0) { art.save(); art.globalCompositeOperation = 'lighter'; const g = art.createRadialGradient(0, 0, r * 0.8, 0, 0, r * 1.7); g.addColorStop(0, `rgba(127,200,232,${(0.32 * on * (0.6 + 0.4 * beat)).toFixed(3)})`); g.addColorStop(1, 'rgba(127,200,232,0)'); art.fillStyle = g; art.fillRect(-r * 2, -r * 2, r * 4, r * 4); art.restore(); }
      art.beginPath(); art.arc(0, 0, r, 0, TAU); art.fillStyle = '#10151d'; art.fill();
      art.save(); art.beginPath(); art.arc(0, 0, r, 0, TAU); art.clip(); art.globalAlpha = 0.1 + 0.9 * on;
      if (L.id) { const [cx, cy, hs] = CROP[L.id]; art.drawImage(frames[k], cx - hs, cy - hs, hs * 2, hs * 2, -r, -r, r * 2, r * 2); } else glyph(art, L.glyph, r, t);
      art.restore();
      art.beginPath(); art.arc(0, 0, r, 0, TAU); art.lineWidth = lerp(4, 6, on); art.strokeStyle = on > 0 ? `rgba(${GILT},${(0.5 + 0.5 * on).toFixed(3)})` : `rgba(${GILT},0.3)`; art.stroke();
      art.restore();
    });
    stamp(num, t, tl.pay, { from: 1.5, dur: 0.34 }); stamp(lab, t, tl.pay + 0.16); appear(sub, t, 4.3); appear(tiny, t, 4.9);
  };
}

/* 07 · The big one ------------------------------------------------------ */
async function s7({ art, cfg, tl }) {
  accent(LIT.original);
  const ids = (await (await fetch('/plates/pieces.json')).json()).slice(0, Math.max(1, cfg.PIECES));
  const pics = await Promise.all(ids.map((id) => img(`/public/og/${id}.jpg`)));
  teaser('And the museum?');
  const num = T('c num gold', '0', 'top:296px;font-size:650px');
  const lab = T('c label ink', cfg.PIECES === 1 ? 'PIECE.' : 'PIECES.', 'top:822px;font-size:158px');
  const plenty = T('c sub', 'That would have been plenty.', 'top:846px;font-style:italic;font-size:48px');
  const sub = T('sub', `Hung at ${cfg.HANDLE}. I learned design a little over a year ago.`, 'left:110px;width:860px;text-align:center;top:1010px');
  const TW = 348, TH = 183, GAP = 12, rows = Math.ceil(pics.length / 3), wall = rows * (TH + GAP), STALL = 30;
  return async (t) => {
    art.fillStyle = '#0c1016'; art.fillRect(0, 0, W, H);
    const run = 1 - easeOut(seg(t, 0, tl.pay));                                    // the wall runs fast, then settles into a grid
    for (let col = 0; col < 3; col++) {
      const off = run * [2600, -3200, 3900][col];
      for (let r = 0; r < rows; r++) {
        const i = r * 3 + col; if (i >= pics.length) continue;
        let y = 6 + r * (TH + GAP) + off; y = ((y % wall) + wall) % wall; if (y > H) y -= wall; if (y < -TH || y > H) continue;
        art.drawImage(pics[i], GAP / 2 + col * (TW + GAP), y, TW, TH);
        art.strokeStyle = `rgba(${GILT},0.35)`; art.lineWidth = 1.5; art.strokeRect(GAP / 2 + col * (TW + GAP), y, TW, TH);
      }
    }
    dim(art, lerp(0.42, 0.8, smooth(seg(t, tl.pay - 0.5, tl.pay + 0.3)))); { const g = art.createLinearGradient(0, 0, 0, 260); g.addColorStop(0, 'rgba(8,10,15,.9)'); g.addColorStop(1, 'rgba(8,10,15,0)'); art.fillStyle = g; art.fillRect(0, 0, W, 260); scrim(art, 1120, 1260, 0.92); }
    // the drumroll: to thirty, a stall, then on
    const a = seg(t, 0.4, 1.6), b = seg(t, 3.2, tl.pay), stall = Math.min(STALL, cfg.PIECES);
    const v = t < 3.2 ? Math.round(stall * easeOut(a)) : count(t, 3.2, tl.pay, stall, cfg.PIECES);
    const moving = t < 1.6 ? 1 - easeOut(a) : t >= 3.2 && t < tl.pay ? 1 - easeOut(b) : 0;
    num.textContent = String(v);
    num.style.transform = `translateY(${(moving * osc(t, 9, 12)).toFixed(2)}px) scale(${(1 + pulse(t, tl.pay, 0.2) + pulse(t, 1.6, 0.06)).toFixed(4)})`;
    num.style.filter = `blur(${(moving * 9).toFixed(2)}px) drop-shadow(0 4px 26px rgba(0,0,0,.85))`;
    plenty.style.opacity = (smooth(seg(t, 1.6, 1.85)) * (1 - smooth(seg(t, 3.0, 3.2)))).toFixed(3);
    stamp(lab, t, tl.pay + 0.14); appear(sub, t, 5.0);
  };
}

/* 08 · The breakdown ---------------------------------------------------- */
async function s8({ art, cfg, tl }) {
  accent(LIT.poems);
  teaser('Let’s itemize.');
  const rows = [['POEMS ANIMATED', cfg.POEMS], ['ESSAYS ANIMATED', cfg.ESSAYS], ['MACHINES BUILT', cfg.MACHINES], ['BOOKS REFERENCED', cfg.BOOKS], ['SERIES', cfg.SERIES], ['CONCLUSIONS DRAWN', cfg.CONCLUSIONS], ['HOURS SPENT ON ASTROLOGY AND SYNASTRY RESEARCH', null]];
  const at = (i) => 0.5 + i * 0.55;
  const els = rows.map(([label, v], i) => {
    const e = T('', `<i style="position:absolute;left:26px;top:50%;width:22px;height:22px;margin-top:-11px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fbeec4,#b08a43 70%);box-shadow:0 2px 6px rgba(0,0,0,.6)"></i><span class="l" style="position:absolute;left:72px;right:${v === null ? 250 : 200}px;top:50%;transform-origin:0 50%;font-weight:800;font-stretch:80%;font-size:${v === null ? 27 : 35}px;line-height:1.08;letter-spacing:.05em;color:rgb(${INK})">${label}</span><span class="v num gold" style="position:absolute;right:30px;top:50%;font-size:64px;line-height:1;margin-top:-32px;filter:none"></span>`,
      `left:90px;width:900px;top:${186 + i * 108}px;height:92px;border-radius:10px;border:2px solid rgba(${GILT},.5);background:linear-gradient(180deg,#1d2430,#121720);box-shadow:0 10px 26px rgba(0,0,0,.55), inset 0 1px 0 rgba(255,255,255,.07)`);
    return { e, l: e.querySelector('.l'), v: e.querySelector('.v'), val: v };
  });
  for (const r of els) r.l.style.marginTop = -r.l.getBoundingClientRect().height / 2 + 'px';
  const note = T('c tiny', '*The stars have asked me not to say.', 'top:946px;font-weight:800;font-size:31px;color:var(--accent)');
  const series = [['Mythmaking', LIT.mythmaking], ['Futurist', LIT.futurist], ['In the Original', LIT.original], ['Money', LIT.money], ['Seen', LIT.seen], ['Poetry', LIT.poems], ['Machines', LIT.machines]];
  const strip = T('c', series.map(([n, c]) => `<span style="color:${c}">${n}</span>`).join('<span style="color:rgba(243,234,216,.5);margin:0 9px">·</span>'), 'top:1004px;font-size:27px;font-weight:800;font-stretch:84%;letter-spacing:.03em;white-space:nowrap;filter:drop-shadow(0 2px 8px rgba(0,0,0,.8))'); fit(strip);
  const range = T('c label gold', 'Range.', 'top:1056px;font-size:136px;text-transform:none;font-stretch:100%');
  return async (t) => {
    night(art, t, '52,40,84');
    els.forEach((r, i) => {
      const k = easeOut(seg(t, at(i), at(i) + 0.4));                                  // the drawer slides open
      r.e.style.opacity = lerp(0.38, 1, seg(t, at(i), at(i) + 0.12)).toFixed(3); r.e.style.transform = `translateX(${((1 - k) * -46).toFixed(2)}px)`;
      const s = easeOut(seg(t, at(i) + 0.14, at(i) + 0.36)); r.l.style.opacity = seg(t, at(i) + 0.14, at(i) + 0.2).toFixed(3); r.l.style.transform = `scale(${lerp(1.25, 1, s).toFixed(4)})`;
      r.v.style.opacity = seg(t, at(i) + 0.14, at(i) + 0.24).toFixed(3);
      if (r.val !== null) r.v.textContent = String(count(t, at(i) + 0.14, at(i) + 0.75, 0, r.val));
      else { const f = Math.round(t * 30), d = (j) => Math.floor(hash(f * 13.7 + j * 91.3) * 10); r.v.innerHTML = `<span class="gold" style="display:inline-block;filter:blur(6px);transform:translateY(${osc(t, 3, 8).toFixed(2)}px)">${d(1)}${d(2)}${d(3)}${d(4)}</span>*`; }
    });
    appear(note, t, 4.4); appear(strip, t, 4.8); stamp(range, t, tl.pay);
  };
}

/* 09 · Personality ------------------------------------------------------ */
async function s9({ art, fx, tl }) {
  accent(LIT.mythmaking);
  let ring = ''; try { ring = (await (await fetch('/index.html')).text()).match(/<svg class="ring__svg[\s\S]*?<\/svg>/)?.[0] || ''; } catch {}
  const wheel = T('', ring, 'left:-110px;top:25px;width:1300px;height:1300px;color:#dcbb76;opacity:.42');
  if (wheel.firstElementChild) { wheel.firstElementChild.setAttribute('width', '1300'); wheel.firstElementChild.setAttribute('height', '1300'); wheel.firstElementChild.style.cssText = 'width:1300px;height:1300px;display:block'; }
  teaser('Your 2026 personality is...');
  const words = ['FOUNDER', 'WRITER', 'CEO', 'DESIGNER', 'DEVELOPER', 'PUBLISHER', 'POLLSTER', 'SHOPKEEPER', 'MOVER', 'CLASSICIST', 'FUTURIST', 'POET', 'MYTHOGRAPHER'];
  const flick = T('c label ink', '', 'top:560px;font-size:128px;opacity:.9');
  const the = T('c label ink', 'THE', 'top:470px;font-size:92px;letter-spacing:.12em');
  const name = T('c label gold', 'SCROLLYTELLER', 'top:560px;font-size:170px;font-stretch:84%'); fit(name);
  const roles = T('c', ['Classicist', 'Futurist', 'Poet', 'Mythographer'].join('<span style="color:var(--accent);margin:0 12px">·</span>'), 'top:726px;font-size:39px;font-weight:800;font-stretch:92%;letter-spacing:.04em;filter:drop-shadow(0 2px 10px rgba(0,0,0,.8))');
  const tiny = ['Top 0.01% of people who coined a word for their own job.', 'Irreverent. Fully aware of the consequences. Did it anyway.', 'Listens mostly in 7/8.'].map((s, i) => T('c tiny', s, `top:${842 + i * 56}px;font-size:31px`));
  const idx = (t) => { let a = 0; for (let x = 0.3; x < Math.min(t, 3.4); x += 1 / 240) a += lerp(20, 1.5, smooth(seg(x, 0.3, 3.3))) / 240; return Math.floor(a); };
  const SWAP = 3.42;
  return async (t) => {
    night(art, t, '30,64,70');
    wheel.style.transform = `rotate(${(t * 2.2 + osc(t, 1.4, 0.12)).toFixed(3)}deg)`;
    const i = idx(t); flick.textContent = words[i % words.length]; flick.style.fontSize = '128px'; fit(flick);
    flick.style.opacity = (0.92 * (1 - smooth(seg(t, 2.95, 3.35)))).toFixed(3);
    const open = t < SWAP ? 1 - smooth(seg(t, 2.5, 3.3)) : smooth(seg(t, 3.5, 4.4));
    curtain(fx, t, open, { y0: 430, y1: 760, dense: 1.5 });
    the.style.opacity = name.style.opacity = smooth(seg(t, 3.45, 3.85)).toFixed(3);
    name.style.transform = `scale(${(1 + pulse(t, tl.pay, 0.1, 5)).toFixed(4)})`;
    appear(roles, t, 4.4); tiny.forEach((e, k) => appear(e, t, 4.8 + k * 0.3));
  };
}

/* 10 · Closer ----------------------------------------------------------- */
async function s10({ art, fx, cfg, tl }) {
  const coin = await img('/w/assets/janus-coin.png'), m = await domeInfo();
  const l1 = T('c label ink', `ONE FACE ON ${cfg.YEAR}.`, 'top:852px;font-size:104px'); fit(l1);
  const l2 = T('c label gold', `ONE ALREADY ON ${cfg.YEAR + 1}.`, 'top:952px;font-size:104px'); fit(l2);
  const sub = T('c sub', 'Three dimensions built. Next year they move.', 'top:1058px;font-style:italic;font-size:38px');
  const handle = T('c num gold', cfg.HANDLE, 'top:1118px;font-size:78px;line-height:1;letter-spacing:-.01em'); fit(handle, 860);
  const nums = [cfg.MOVES, cfg.COMPANIES, cfg.BRANDS, cfg.MARKETS, cfg.SITES, cfg.APPS, cfg.PIECES];
  return async (t) => {
    const zoom = 1 + 0.1 * Math.sin((Math.PI / 2) * seg(t, 0, tl.dur));
    await dome(art, t, { zoom });
    // Janus resolves in the eye, out of the embers
    const k = smooth(seg(t, 2.7, tl.pay)), R = m.R0 * 0.94 * zoom;
    if (k > 0) {
      art.save(); art.beginPath(); art.arc(m.cx, m.cy, R, 0, TAU); art.clip(); art.globalAlpha = k;
      const s = R * 2 * 1.06 * lerp(1.2, 1, easeOut(k)); art.drawImage(coin, m.cx - s / 2, m.cy - s / 2, s, s); art.restore();
      art.save(); art.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 64; i++) { const a = hash(i * 3.7) * TAU + t * 0.4, u = seg(t, 2.7 + hash(i) * 0.5, 4.3 + hash(i + 2) * 0.6), r = R * (0.15 + u * 1.5), al = Math.sin(Math.PI * u) * 0.9; if (al <= 0.01) continue; const x = m.cx + Math.cos(a) * r + osc(t, 8, 0.6, i), y = m.cy + Math.sin(a) * r - u * 60, col = NIGHT[i % 5]; const g = art.createRadialGradient(x, y, 0, x, y, 16); g.addColorStop(0, `rgba(${col},${al.toFixed(3)})`); g.addColorStop(1, `rgba(${col},0)`); art.fillStyle = g; art.fillRect(x - 16, y - 16, 32, 32); }
      art.restore();
    }
    scrim(art, 760, 1000, 0.5 + 0.42 * smooth(seg(t, 3.3, 4.2)));
    embers(art, t + 9, { n: 50, y0: 300, y1: H + 40 });
    // the year's numbers, each on its own sine orbit, falling into the eye
    fx.textAlign = 'center'; fx.textBaseline = 'middle';
    nums.forEach((n, i) => {
      const fall = 1.1 + i * 0.28, u = easeOut(seg(t, fall, fall + 0.85)); if (u >= 1) return;
      const ang = (i / nums.length) * TAU + TAU * 0.11 * t * (i % 2 ? 1 : -1) + u * 2.4, rad = lerp(250 + 150 * hash(i + 4), 0, u);
      const x = m.cx + Math.cos(ang) * rad * 1.05 + osc(t, 14, 0.5, i * 1.9), y = m.cy + 150 * (1 - u) + Math.sin(ang) * rad * 0.9 + osc(t, 18, 0.37, i * 2.6);
      const size = lerp(132, 10, u) * (0.8 + 0.25 * hash(i * 9 + 1));
      fx.save(); fx.globalAlpha = (1 - smooth(seg(u, 0.75, 1))) * smooth(seg(t, 0, 0.01) + 1); fx.font = `900 ${size.toFixed(1)}px Archivo`; fx.shadowColor = 'rgba(0,0,0,.8)'; fx.shadowBlur = 18;
      const g = fx.createLinearGradient(0, y - size / 2, 0, y + size / 2); g.addColorStop(0, '#fbeec4'); g.addColorStop(1, '#b08a43'); fx.fillStyle = g; fx.fillText(String(n), x, y); fx.restore();
    });
    stamp(l1, t, tl.pay); stamp(l2, t, 4.6); appear(sub, t, 5.1); appear(handle, t, 5.4);
  };
}

export const SLIDES = { 1: s1, 2: s2, 3: s3, 4: s4, 5: s5, 6: s6, 7: s7, 8: s8, 9: s9, 10: s10 };

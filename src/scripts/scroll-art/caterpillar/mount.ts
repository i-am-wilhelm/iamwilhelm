// @ts-nocheck
/**
 * The Caterpillar Builds Its Own Unbecoming: the loop. Ported from the
 * review page's own (its layout, beatOf, the 40% crossfade, the card fades,
 * tap to drop), with the site's pager in place of its buttons and glide
 * (src/scroll-kit/ moves the page; this only reads where it is).
 *
 * Each movement is a section; its beat b is the stop index plus the
 * fraction scrolled toward the next stop, so a bumper between two stops
 * stretches the beat across it. In The Spin's bumper the clock runs at 15%.
 * Under reduced motion the clock runs at 35% and every scene draws its
 * timed events at their end.
 */
import { cv, ctx, S, P, RM, clamp, ss, readMode, clock } from './core';
import { FL, makeFlows, sceneHero, sceneAct, sceneGray, sceneOught, sceneSkin, sceneWall, sceneSignal, sceneQuestion } from './acts12';
import { sceneSpin } from './spin';
import { sceneBroth } from './broth';
import { sceneBreath } from './breath';
import { sceneDiscs } from './discs';
import { sceneMemory } from './memory';
import { sceneEmergence } from './emergence';
import { frame } from './core';

if (cv) {
  const sections = [...document.querySelectorAll('main.cbu-main section[data-scene]')].map((el) => ({
    el, name: el.dataset.scene, mv: el.dataset.mv || '', stops: [], bumps: [], top: 0, bottom: 0, label: '',
  }));
  const stops = [];
  sections.forEach((s) => {
    s.el.querySelectorAll('[data-stop]').forEach((el) => { const o = { el, card: el.querySelector('.card'), center: el.classList.contains('center'), top: 0 }; s.stops.push(o); stops.push(o); });
    s.el.querySelectorAll('[data-bumper]').forEach((el) => s.bumps.push({ el, top: 0, bottom: 0 }));
    if (s.mv) s.label = s.mv;
    else if (/^act\d$/.test(s.name)) {
      const n = s.el.querySelector('.num'), h = s.el.querySelector('h2');
      s.label = n && h ? 'Act ' + n.textContent.replace(/^ACT\s*/i, '') + ' · ' + h.textContent.replace(/ /g, ' ') : '';
    }
  });
  const rail = [...document.querySelectorAll('#rail li[data-k]')], where = document.getElementById('cbu-where');

  function measure() {
    S.DPR = Math.min(2, window.devicePixelRatio || 1); S.W = window.innerWidth; S.H = window.innerHeight; S.mobile = S.W < 860;
    const tag = document.querySelector('.cbu-tag'); S.TOP = S.mobile && tag ? tag.getBoundingClientRect().bottom + 10 : 0;
    cv.width = Math.round(S.W * S.DPR); cv.height = Math.round(S.H * S.DPR);
    const sy = window.scrollY;
    sections.forEach((s) => {
      const r = s.el.getBoundingClientRect(); s.top = r.top + sy; s.bottom = r.bottom + sy;
      s.bumps.forEach((q) => { const rb = q.el.getBoundingClientRect(); q.top = rb.top + sy; q.bottom = rb.bottom + sy; });
    });
    stops.forEach((o) => { o.top = o.el.getBoundingClientRect().top + sy; });
  }
  function beatOf(s, sy) {
    const st = s.stops; if (!st.length) return 0;
    if (sy <= st[0].top) return clamp((sy - st[0].top) / S.H, -0.5, 0);
    for (let i = 0; i < st.length - 1; i++) if (sy < st[i + 1].top) return i + (sy - st[i].top) / (st[i + 1].top - st[i].top);
    return st.length - 1 + clamp((sy - st[st.length - 1].top) / S.H, 0, 0.5);
  }
  function fadeCards() {
    for (const o of stops) {
      if (!o.card) continue;
      const r = o.card.getBoundingClientRect(); if (r.bottom < -S.H || r.top > 2 * S.H) continue;
      let v;
      if (S.mobile && !o.center) { const top = r.top / S.H; v = ss(0.36, 0.5, top) * (1 - ss(0.94, 1.08, top)); }
      else { const d = Math.abs(r.top + r.height / 2 - S.H / 2) / S.H; v = 1 - ss(0.24, 0.55, d); }
      o.card.style.opacity = v.toFixed(3);
    }
  }

  let last = performance.now(), tt = 0, lastName = '', freeze = null, lastMobile = null;
  function tick(now) {
    readMode();
    clock.frame++;
    const sy = window.scrollY, c = sy + S.H / 2;
    let s = sections[0]; for (const x of sections) if (c >= x.top) s = x;
    // the clock: 35% under reduced motion; 15% while The Spin's bumper is on screen
    let rate = RM ? 0.35 : 1;
    if (s.name === 'spin' && s.bumps.some((q) => c >= q.top && c <= q.bottom)) rate *= 0.15;
    let dt = Math.min(0.05, (now - last) / 1000) * rate; last = now;
    if (freeze != null) { tt = freeze; dt = 0; } else tt += dt;

    ctx.setTransform(S.DPR, 0, 0, S.DPR, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.shadowBlur = 0;
    ctx.fillStyle = P.BG; ctx.fillRect(0, 0, S.W, S.H);
    const z = S.H * 0.4;
    S.GA = clamp(Math.min(s === sections[0] ? 1 : (c - s.top) / z, s === sections[sections.length - 1] ? 1 : (s.bottom - c) / z), 0, 1);
    const b = beatOf(s, sy); FL.last = null;
    ctx.lineCap = 'butt'; ctx.lineJoin = 'miter'; ctx.setLineDash([]);
    switch (s.name) {
      case 'hero': sceneHero(b, tt); break;
      case 'act1': sceneAct(1, tt); break;
      case 'act2': sceneAct(2, tt); break;
      case 'act3': sceneAct(3, tt); break;
      case 'act4': sceneAct(4, tt); break;
      case 'gray': sceneGray(b, tt, dt, frame()); break;
      case 'ought': sceneOught(b, tt, dt, frame()); break;
      case 'skin': sceneSkin(b, tt, dt, frame()); break;
      case 'wall': sceneWall(b, tt, dt, frame()); break;
      case 'signal': sceneSignal(b, tt, dt, frame()); break;
      case 'question': sceneQuestion(b, tt, dt, frame()); break;
      case 'spin': sceneSpin(b, tt, dt, frame()); break;
      case 'broth': sceneBroth(b, tt, dt, frame()); break;
      case 'breath': sceneBreath(b, tt, dt, frame()); break;
      case 'discs': sceneDiscs(b, tt, dt, frame()); break;
      case 'memory': sceneMemory(b, tt, dt, frame()); break;
      case 'emergence': sceneEmergence(b, tt, dt, frame()); break;
    }
    if (s.name !== lastName) {
      lastName = s.name;
      rail.forEach((li) => li.classList.toggle('on', li.dataset.k === s.name));
      if (where) where.textContent = s.label;
    }
    fadeCards();
    requestAnimationFrame(tick);
  }

  // tap the field to drop a thought (Grayscale, The Question)
  cv.addEventListener('click', (e) => {
    const L = FL.last; if (!L) return;
    const x = (e.clientX - L.cx) / L.S, y = (e.clientY - L.cy) / L.S;
    if (x * x + y * y < 1.7) L.flow.drop(x, y);
  });

  let rz;
  const remeasure = () => { measure(); if (lastMobile !== S.mobile) { lastMobile = S.mobile; makeFlows(); } };
  window.addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(remeasure, 120); });
  window.addEventListener('load', remeasure);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(remeasure);
  if ('ResizeObserver' in window) { let ro; new ResizeObserver(() => { clearTimeout(ro); ro = setTimeout(measure, 80); }).observe(document.querySelector('main.cbu-main')); }

  /**
   * The share image (npm run og:scrollies): The Discs at beat 7.3, gold
   * flooding the pale wings, the clock frozen at t = 2.0, the title at left.
   */
  window.__cbuOG = () => new Promise((done) => {
    // the card is the night stage: gold flooding the pale wings on black
    document.documentElement.classList.add('cbu-og');
    document.documentElement.setAttribute('data-cbu', 'night');
    measure();
    const s = sections.find((x) => x.name === 'discs');
    const a = s.stops[7].top, b2 = s.stops[8].top;
    window.scrollTo(0, a + 0.3 * (b2 - a));
    freeze = 2.0;
    requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(() => done(true))));
  });

  readMode();
  remeasure();
  requestAnimationFrame(tick);
}

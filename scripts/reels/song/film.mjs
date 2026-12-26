// Films a reel from the built page, frame by frame, and keeps what the page sent its sound engine.
//   out/<slug>/frames/00000.jpg ...   one finished frame per 1/30 s, captions and all
//   out/<slug>/sound.json             every message to the worklet, shot by shot, on the reel's clock
//   out/<slug>-cover.png              the frame at half a second, or at the reel's `cover`
// --stills 3,12.5 writes only those moments to out/<slug>/stills/, to look before a full run.
import { rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { OUT, dir } from './paths.mjs';
import { studio } from './open.mjs';
import { FPS, REELS, find } from './reels.mjs';

const clamp = (x) => Math.max(0, Math.min(1, x)), ease = (x) => { const q = clamp(x); return q * q * (3 - 2 * q); };
/** The layer over the page at reel time t. The first caption is there from the first frame; the rest are up in a quarter second and gone in a fifth. */
function layer(reel, words, shot, t, ring) {
  const i = reel.say.findIndex((s) => t >= s.t && t < s.to), s = reel.say[i], tag = reel.tag;
  return {
    say: s && !shot.end ? words[i] : '', sayAt: s ? (s.t ? ease((t - s.t) / 0.25) : 1) * ease((s.to - t) / 0.2) : 0,
    tag: tag?.text, tagAt: tag && t < tag.to ? ease((tag.to - t) / 0.3) : 0,
    ring, end: shot.end ? ease((t - shot.at) / 0.35) : 0,
  };
}

/** The thumb: real pointer events on the page's own handles, and the soft ring that shows where it is. */
function thumb(pg, touches) {
  const hands = touches.map((h) => { const go = h.tap === undefined ? h.dial ?? h.spiral : [[h.tap, 0]]; return { ...h, go, t0: go[0][0], t1: go.at(-1)[0] + (h.tap === undefined ? 0 : 0.12), state: 'up', at: null }; });
  /* Where the thing it is about to take hold of stands now. */
  const find = (h) => pg.evaluate(([tap, from, to]) => {
    const said = document.querySelector('#song-panel').textContent, s = document.querySelector('#song-stage').getBoundingClientRect(), g = document.querySelector('#song-grip').getBoundingClientRect();
    if (tap) { const [x, y] = said.match(/-?\d+\.\d+/g).map(Number), u = (0.45 * Math.min(s.width, s.height)) / 4; return { x: s.width / 2 + x * u, y: s.height * 0.54 - y * u }; }
    if (!g.width) return null;
    if (to === undefined) return { x: g.x + g.width / 2, y: g.y + g.height / 2, cx: s.width / 2, cy: s.height * 0.54 + 0.06 * 0.45 * Math.min(s.width, s.height) };
    const v = Number(said.match(/= ([\d.]+)/)?.[1]); if (Number.isNaN(v)) return null; const x0 = g.x + 24, w = g.width - 48; return { x: x0 + (w * (v - from)) / (to - from), y: g.y + g.height / 2, x0, w, v };
  }, [h.tap !== undefined, h.from, h.to]);
  const reading = (h, t) => { const i = Math.max(0, h.go.findLastIndex(([at]) => at <= t)), [a, u] = h.go[i], next = h.go[i + 1]; const v = u ?? h.at.v; return next ? v + (next[1] - v) * ease((t - a) / (next[0] - a)) : v; };
  const spot = (h, t) => {
    if (h.tap !== undefined) return h.at;
    const v = reading(h, t);
    if (h.dial) return { x: h.at.x0 + (h.at.w * (v - h.from)) / (h.to - h.from), y: h.at.y };
    const R = Math.hypot(h.at.x - h.at.cx, h.at.y - h.at.cy), a = (v * Math.PI) / 180; return { x: h.at.cx + R * Math.sin(a), y: h.at.cy - R * Math.cos(a) };
  };
  return {
    async move(t) {
      for (const h of hands) {
        if (t < h.t0 - 0.45 || h.state === 'done') continue;
        if (h.state === 'up') { const at = await find(h); if (at) h.at = at; if (t >= h.t0) { if (!at) throw new Error(`nothing to take hold of at ${t}`); const p = spot(h, t); await pg.mouse.move(p.x, p.y); await pg.mouse.down(); if (h.tap !== undefined) await pg.mouse.up(); h.state = 'down'; h.p = p; } else h.p = at && spot(h, h.t0); continue; }
        if (t >= h.t1) { if (h.tap === undefined) await pg.mouse.up(); h.state = 'done'; continue; }
        h.p = spot(h, t); if (h.tap === undefined) await pg.mouse.move(h.p.x, h.p.y);
      }
    },
    ring(t) {
      const h = hands.find((x) => x.p && t >= x.t0 - 0.45 && t < x.t1 + 0.45); if (!h) return null;
      const down = ease((t - h.t0 + 0.1) / 0.1) * ease((h.t1 + 0.15 - t) / 0.15);
      return { x: h.p.x, y: h.p.y, a: ease((t - h.t0 + 0.45) / 0.25) * ease((h.t1 + 0.45 - t) / 0.3), k: 1.12 - 0.22 * down };
    },
  };
}

export async function film(reel, { stills = null } = {}) {
  const st = await studio(), t0 = Date.now(), home = dir(reel.slug), sound = { shots: [] };
  const frames = join(home, 'frames');
  if (!stills) { rmSync(frames, { recursive: true, force: true }); dir(reel.slug, 'frames'); } else dir(reel.slug, 'stills');
  let words = null;
  const one = async (shot) => {
    const f0 = Math.round(shot.at * FPS), f1 = Math.round((shot.at + shot.len) * FPS), want = stills?.map((t) => Math.round(t * FPS)).filter((f) => f >= f0 && f < f1);
    if (want && !want.length) return;
    const { ctx, pg } = await st.open();
    const said = []; for (const s of reel.say) said.push(find(s, await pg.evaluate((s) => (s.prompt ? window.__reel.prompt() : window.__reel.read(s.card)), s)));
    words ??= said;
    if (shot.end) await pg.evaluate(() => document.body.classList.add('reel-end'));
    await pg.evaluate(() => document.querySelector('.song-toggle').click());
    await pg.waitForTimeout(250);
    /* Page time at the cut. The page's clock ticks 60 times a second, as a phone's screen does; every other tick is a frame. */
    const cut = await pg.evaluate((pre) => { window.__tick(16); window.__log.length = 0; window.__cut = performance.now() + pre * 1000; window.__want = scrollY; return window.__cut / 1000; }, shot.pre);
    /* Where the scroll is at shot time t: the last cue that has begun, from wherever the one before had got to. */
    const rests = await pg.evaluate(() => { const ids = [...document.querySelectorAll('[data-card]')].map((e) => e.dataset.card), r = window.__song.rests; return Object.fromEntries(ids.map((id, i) => [id, [r[i], r[i + 1]]])); });
    const y = (t) => {
      let at = 0;
      for (const c of shot.cues) {
        if (t < c.t) break;
        const [a, b] = rests[c.card], to = a + (b - a) * (c.past ?? 0), q = c.move ? ease((t - c.t) / c.move) : 1;
        at = at + (to - at) * q + (c.drift ? c.drift * Math.max(0, t - c.t - (c.move ?? 0)) : 0);
      }
      return at;
    };
    const step = async (t) => {
      await pg.evaluate(async ([t, y]) => {
        window.scrollTo(0, y); const to = window.__cut + t * 1000; if (to > performance.now()) window.__tick(to - performance.now());
        /* The forks and the rings are summed in a worker: the clock stands until it has answered. */
        for (let i = 0; window.__asked > 0 && i < 400; i++) await new Promise((r) => setTimeout(r, 5));
      }, [t, y(t)]);
    };
    const hand = thumb(pg, shot.touch ?? []);
    const n0 = -Math.round(shot.pre * FPS * 2);
    for (let k = n0; k < (f1 - f0) * 2; k++) {
      const t = k / (FPS * 2);
      await hand.move(t); await step(t);
      if (k < 0 || k % 2) continue;
      const f = f0 + k / 2, cover = f === Math.round((reel.cover ?? 0.5) * FPS);
      if (stills && !want.includes(f)) continue;
      const foot = await pg.evaluate((s) => { window.__reel.set(s); return window.__reel.foot(); }, layer(reel, said, shot, f / FPS, hand.ring(t)));
      if (foot > 750.5) throw new Error(`${reel.slug}: the caption at ${f / FPS} s runs to ${foot} px, under the apps' chrome (750).`);
      await pg.screenshot({ path: stills ? join(home, 'stills', `${(f / FPS).toFixed(2)}.jpg`) : join(frames, `${String(f).padStart(5, '0')}.jpg`), type: 'jpeg', quality: 95 });
      if (cover && !stills) await pg.screenshot({ path: join(OUT, `${reel.n}-${reel.slug}-cover.png`) });
    }
    const got = await pg.evaluate(() => ({ log: window.__log, worklet: window.__worklet, master: window.__master, comp: window.__comp }));
    Object.assign(sound, { worklet: got.worklet, master: got.master, comp: got.comp });
    sound.shots.push({ at: shot.at, len: shot.len, pre: shot.pre, end: !!shot.end, hold: shot.hold, log: got.log.map(([t, m]) => [t - cut, m.at === undefined ? m : { ...m, at: m.at - cut }]) });
    await ctx.close();
    console.log(`${reel.slug}: shot at ${shot.at} s done, ${((Date.now() - t0) / 1000).toFixed(0)} s in`);
  };
  /* Three shots at a time: each has its own page and its own clock. */
  const queue = [...reel.shots]; await Promise.all([1, 2, 3].map(async () => { while (queue.length) await one(queue.shift()); }));
  sound.shots.sort((a, b) => a.at - b.at);
  if (!stills) writeFileSync(join(home, 'sound.json'), JSON.stringify(sound));
  await st.close();
}

if (process.argv[1]?.endsWith('film.mjs')) {
  const [n, flag, at] = process.argv.slice(2), reel = REELS.find((r) => r.n === n);
  await film(reel, { stills: flag === '--stills' ? at.split(',').map(Number) : null });
}

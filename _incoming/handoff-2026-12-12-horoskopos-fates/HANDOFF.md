# Handoff: Horoskopos Fates layer (2026-12)

You are adding the Moirai (Fates) layer to Horoskopos. Mike approved it in the review build "Horoskopos refresh" on claude.ai (version labeled "Fates layer", Dec 12 2026).

This builds on the Horoskopos refresh, merged in PR #108 on Dec 10.

This handoff sits on branch `feat/horoskopos-fates`, in `_incoming/handoff-2026-12-12-horoskopos-fates/` (this file plus `fates.js`). Do the work on that branch.

When the work is done:

1. Remove the `_incoming` folder from the branch.
2. Open a PR into main with a deploy preview.
3. Send Mike the preview link. He merges.

The engine lives in `public/machines/natal/engine.js`, which holds the small-body table, core, library, drawing and page logic. It is credited in `public/machines/natal/README.md`.

## What the layer is

Four asteroids join the chart as a layer above the planetary gods:

- **Klotho** (97): the Spinner. Speaks in the present tense.
- **Lachesis** (120): the Allotter. Speaks in the past tense.
- **Atropos** (273): the Unturnable. Speaks in the future tense.
- **Moira** (638): the three speaking as one ("we").

Each sister speaks only when she aspects a point inside a tight orb:

- 2° for conjunction and opposition
- 1.5° for square and trine
- 1° for sextile

Her targets are the ten planets and Lilith (any aspect), plus the nodes, ASC, MC, Fortune and Spirit (conjunction only).

The layer has four parts:

1. **On the wheel:** each sister is a knot on the inner aspect ring, with a ring that turns like a spindle whorl. Her glyph sits on the quiet-points ring. Her aspects are drawn as spun threads in her color:
   - Klotho twists fast, with a bead traveling along the thread.
   - Lachesis carries measure ticks.
   - Atropos has a cut that opens and closes.
   - Moira braids three strands.
2. **Fates tab:** sits between Voices and Music. For each sister it shows:
   - her sign line;
   - up to three aspect lines, each built from an aspect opener plus a partner line, keeping the god's name at the front;
   - small print giving the reason for each line.

   The tab also has chorus boxes (all three on one point; the nodes; ASC; MC; the Lot of Fortune; the Lot of Spirit), an "In today's sky" section, and the lineage line at the bottom.
3. **Today's sky:** the sisters' aspects for the current moment. When a target planet stations within three days, the sister's station line replaces her usual line. A sister who is stationing herself also gets her own line.
4. **Fates toggle:** a button in the controls row, on by default. Turning it off hides the layer, the tab and the placement rows.

Copy source: the doc "Horoskopos: the Moirai voice lines". The strings below are already transcribed from it. The one Moira-to-god line (`FMOIRA`) was drafted for the build and is not in the doc yet.

## Positions

`fates.js` holds the table and module `self.NatalFates`, with `at(jdUT) → { klotho|lachesis|atropos|moira: { lon, spd, retro } }` or `null` outside 1440–2110.

How the table was made:

- Integrated offline with Astronomy Engine 2.1.19's GravitySimulator.
- Starting point: JPL Horizons heliocentric ecliptic J2000 osculating elements at JD 2461212.5 TDB.
- Saved as a heliocentric EQJ state every 3652.5 days, k0 = -56 to k = 11.
- Uses the same method as the existing Chiron/asteroid small-body table.
- Checked against Horizons to about 0.1°.

Fold it into `engine.js` beside the existing small-body table, in the same style. Alternatively, ship it as `public/machines/natal/fates.js`, loaded before the engine. Keep `self.NatalFates` working either way. Add a line to the README crediting the Fates' JPL Horizons origin, next to the Chiron line.

Sanity values (geocentric longitude):

| Moment | Klotho | Lachesis | Atropos | Moira |
| --- | --- | --- | --- | --- |
| 1991-03-01 17:00 UT (the house chart) | 245.19° | 32.23° | 79.81° | 43.92° |
| 1900-01-01 00:00 UT | 254.48° | 217.58° | 248.15° | 357.89° |

Horizons gives Atropos 248.02° and Lachesis 217.56° for the 1900 date.

## Changes to the page

The edits below are what changed in the single-file prototype. Map each one onto wherever that code lives in the repo now.

1. Load `fates.js` after Astronomy Engine.
2. **Intro list:** add, before the Seasons item: `<li><b>The Fates</b><span>Klotho, Lachesis, Atropos and Moira join as a layer above the gods. Their threads run to the points they touch, and each sister speaks in her own tense. The Fates button turns the layer off.</span></li>`
3. **CSS:** add after `.horai{…}`:
   ```css
   .sis .fg{grid-row:1/2;fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}
   .chorus{margin:0 0 12px;padding:12px 14px;border:1.5px solid var(--gold);border-radius:12px;background:var(--chip);cursor:pointer;font-size:16px;line-height:1.5}
   .chorus b{display:block;font:600 13px var(--mono);color:var(--gold);margin-bottom:4px}
   .chorus.on{box-shadow:inset 0 0 0 1.5px var(--gold)}
   #fates .says li>b{font-weight:650}
   ```
4. **Tabs:** add `<button type="button" role="tab" data-tab="fates" aria-selected="false">Fates</button>` before Music. Add `<section id="fates" class="sec" hidden></section>` after `#voices`.
5. **Controls:** add `<button id="b-fates" class="tog" type="button" aria-pressed="true">Fates</button>` before Mysteries.
6. **Footer:** add, before the "Dignities follow…" paragraph: `<p>The Fates layer adds 97 Klotho, 120 Lachesis, 273 Atropos and 638 Moira, integrated the same way from JPL Horizons elements (epoch JD 2461212.5) and saved as fates.js. They match Horizons to about 0.1°. Their orbs are tight: 2° for conjunctions and oppositions, 1.5° for squares and trines, 1° for sextiles.</p>`
7. **Glyphs:** add after `PG.sn = PG.nn;`:
   ```js
   PG.klotho = 'M12 2.5V21.5M6.5 16.5C6.5 14.8 17.5 14.8 17.5 16.5C17.5 18.2 6.5 18.2 6.5 16.5ZM9 5.5L15 7.5M9 8.5L15 10.5M9 11.5L15 13.5';
   PG.lachesis = 'M4.5 19.5L19.5 4.5M7.3 15.3L9.4 17.4M10.1 12.5L11.5 13.9M12.9 9.7L15 11.8M15.7 6.9L17.1 8.3M8.6 6A2.1 2.1 0 1 0 4.4 6A2.1 2.1 0 1 0 8.6 6';
   PG.atropos = 'M9.5 18.5A2.5 2.5 0 1 0 4.5 18.5A2.5 2.5 0 1 0 9.5 18.5M19.5 18.5A2.5 2.5 0 1 0 14.5 18.5A2.5 2.5 0 1 0 19.5 18.5M8.7 16.6L16.5 3.5M15.3 16.6L7.5 3.5';
   PG.moira = 'M14 4.5A2 2 0 1 0 10 4.5A2 2 0 1 0 14 4.5M10.6 6C9.5 11 6.5 13.5 6.5 21M12 6.5V21M13.4 6C14.5 11 17.5 13.5 17.5 21';
   ```
8. **PT entries:** add before `asc:`:
   ```js
   klotho: { n: 'Klotho', g: 'Κλωθώ', c: '#f3dfa6', d: '#7d6114' },
   lachesis: { n: 'Lachesis', g: 'Λάχεσις', c: '#b4c6ec', d: '#34548c' },
   atropos: { n: 'Atropos', g: 'Ἄτροπος', c: '#ff7f91', d: '#a3263d' },
   moira: { n: 'Moira', g: 'Μοῖρα', c: '#ffd9a0', d: '#8a4f10' },
   ```
9. **Fates block:** add "Block A" (below) just before the `/* ---------------- state ---------------- */` section. It has to come before the state code, because `S.nowCh` calls `addFates` at load.
10. **State:**
    - Add `fates: true, fLinks: []` to `S`.
    - `S.nowCh = addFates(C.cast({…now…}))`.
    - In `castSpec`: `const ch = addFates(C.cast(spec));` and `S.fLinks = fateLinks(ch);` beside `S.links`.
11. **drawWheel:**
    - `quiet` adds `.concat(QUIET, V.fLinks && S.fates && ch.fatesOk ? FATES : [])`.
    - `isNew` includes `FATES.includes(p.id)`.
    - After the `involved` line, add `if (foc && V.fLinks) for (const Lk of V.fLinks) if (Lk.f === foc || Lk.b === foc) { involved.add(Lk.f); involved.add(Lk.b); }`.
    - Insert the thread pass before the "transit chosen in the Time pane" block:
      ```js
      if (V.fLinks && S.fates && ch.fatesOk && V.quietA > 0) {
        const fa = V.quietA, fo = {};
        for (const id of FATES) { const l = V.lon(id); if (l != null) fo[id] = at(ra, l, rot); }
        for (const Lk of V.fLinks) {
          const a = fo[Lk.f], tl = V.lon(Lk.b); if (!a || tl == null) continue;
          const b = opos[Lk.b] || at(ra, tl, rot), on = S.hotLink === Lk.key, lit = foc ? Lk.f === foc || Lk.b === foc : true;
          thread(Lk, a, b, t, mul * fa * (S.hotLink ? (on ? 1 : 0.12) : lit ? 0.9 : 0.12) * (V.live && S.transit ? 0.14 : 1), P);
        }
        for (const id of FATES) { const o = fo[id]; if (!o) continue; knot(o, id, t, mul * fa * (foc && foc !== id && !involved.has(id) ? 0.45 : 1), foc === id); if (live) hits.push({ id, x: o.x, y: o.y, r: 12 }); }
      }
      ```
12. **drawCast `V`:** add `fLinks: S.fates ? S.fLinks : null`. In `drawStart`, pass none, so the start screen stays clean.
13. **pointsOf:** after the QUIET loop, add `if (S.fates && ch.fatesOk) for (const id of FATES) out.push({ id, lon: ch.bodies[id].lon, kind: 'quiet', house: ch.bodies[id].house, retro: ch.bodies[id].retro });`. The retrograde chip condition becomes `p.retro && (MINOR.includes(p.id) || FATES.includes(p.id))`.
14. **renderPanel:** `renderVoices(); renderFates(); renderMusic();`
15. **tipHtml:** after the condition lines, add `if (FATES.includes(id)) { h += '<p>' + esc(FSIGN[id][Math.floor(norm(lon) / 30)]) + '</p>'; const fn = S.fLinks.filter((x) => x.f === id).length; h += '<p>' + (fn ? fn + (fn === 1 ? ' thread' : ' threads') + ' reaching the wheel, lit in her color.' : 'No thread reaches a god inside her orbs.') + '</p>'; }`
16. **Toggle:** after the Mysteries/Hold-still toggles, add `$('#b-fates').addEventListener('click', () => { S.fates = !S.fates; $('#b-fates').setAttribute('aria-pressed', String(S.fates)); if (!S.fates && S.tab === 'fates') S.tab = 'chart'; S.hotLink = null; if (S.ch) renderPanel(); S.dirty = true; });`
17. **syncPanes:** add `$('#fates').hidden = !has || t !== 'fates';` and `const fb = document.querySelector('#tabs button[data-tab=fates]'); if (fb) fb.hidden = !S.fates;`
18. **Tab code:** add "Block B" (below) just before `function markVoice()`. It renders the tab and wires its hover and tap.

## Test before the PR

1. Cast the house chart. Klotho should read 5°11′ Sagittarius in the 7th, trine Jupiter at 0°20′.
2. Mary Shelley (a night chart) should render threads on the night palette.
3. Cast a date-only chart.
4. Cast "The sky right now".
5. Toggle Fates off and on.
6. Check that hovering a Fate line lights its thread and dims the rest.
7. Look in both light and dark.
8. Confirm the console has no errors.
9. Check a phone width.

## Block A: Fates data, positions and drawing

```js
/* ---------------- the Fates: a layer above the gods ---------------- */
const FATES = ['klotho', 'lachesis', 'atropos', 'moira'];
const FORB = { conjunction: 2, opposition: 2, square: 1.5, trine: 1.5, sextile: 1 };
const FASP = [[0, 'conjunction', 'fuse'], [180, 'opposition', 'grind'], [120, 'trine', 'flow'], [90, 'square', 'grind'], [60, 'sextile', 'flow']];
function addFates(ch) {
  const fm = self.NatalFates ? self.NatalFates.at(ch.jd) : null;
  ch.fatesOk = !!fm;
  if (fm) for (const id of FATES) { ch.bodies[id] = { lon: fm[id].lon, lat: 0, spd: fm[id].spd, retro: fm[id].retro, fate: true }; if (ch.cusps) ch.bodies[id].house = C.houseOf(fm[id].lon, ch.cusps); }
  return ch;
}
/* A sister's thread reaches a point only inside her tight orb: 2° conjunction and opposition, 1.5° square and trine, 1° sextile.
   The nodes, the angles and the lots take conjunctions only. */
function fateLinks(ch) {
  if (!ch || !ch.fatesOk) return [];
  const out = [], tg = PLAN.map((id) => [id, 'all']).concat([['lilith', 'all'], ['nn', 'conj'], ['sn', 'conj']], ch.timeKnown ? [['asc', 'conj'], ['mc', 'conj'], ['fortune', 'conj'], ['spirit', 'conj']] : []);
  for (const f of FATES) {
    const fl = ch.bodies[f].lon;
    for (const [b, mode] of tg) {
      const bl = lonIn(ch, b); if (bl == null) continue;
      const s = C.sep(fl, bl);
      for (const [ang, kind, tone] of FASP) {
        if (mode === 'conj' && ang !== 0) continue;
        const off = Math.abs(s - ang), orb = FORB[kind];
        if (off <= orb) { out.push({ f, b, kind, tone, off, orb, w: 1 - off / orb, key: 'f-' + f + '-' + b, seed: (hash(f + b) % 1000) / 160 }); break; }
      }
    }
  }
  return out.sort((x, y) => x.off - y.off);
}
/* a thread: two strands spun together; Lachesis adds her measure marks, Atropos leaves a cut, Moira braids three */
function thread(Lk, a, b, t, al, pal) {
  if (al <= 0.005) return;
  const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy); if (len < 6 * K) return;
  const ux = dx / len, uy = dy / len, nx = -uy, ny = ux, c = col(Lk.f, pal), w = Lk.w;
  const strands = Lk.f === 'moira' ? 3 : 2, tw = Math.max(3, len / (13 * K)), amp = (1.6 + 1.2 * w) * K, spd = Lk.f === 'klotho' ? 3.2 : 1.4;
  const cut = Lk.f === 'atropos' ? [0.6, 0.65 + 0.035 * (0.5 + 0.5 * Math.sin(t * 1.6 + Lk.seed))] : null;
  ctx.save(); ctx.globalCompositeOperation = pal.comp; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.lineWidth = 6 * K; ctx.strokeStyle = hexA(c, al * 0.1); ctx.stroke();
  const N = Math.max(24, Math.floor(len / (3 * K)));
  for (let s = 0; s < strands; s++) {
    const ph = (s * TAU) / strands; let pen = false; ctx.beginPath();
    for (let i = 0; i <= N; i++) {
      const f = i / N; if (cut && f > cut[0] && f < cut[1]) { pen = false; continue; }
      const off = amp * Math.sin(f * tw * TAU - t * spd + ph) * Math.min(1, f * 8, (1 - f) * 8), x = a.x + dx * f + nx * off, y = a.y + dy * f + ny * off;
      if (pen) ctx.lineTo(x, y); else { ctx.moveTo(x, y); pen = true; }
    }
    ctx.lineWidth = (1.1 + 0.6 * w) * K; ctx.strokeStyle = hexA(c, al * (s ? 0.6 : 0.95)); ctx.stroke();
  }
  if (Lk.f === 'lachesis') {
    ctx.beginPath(); const n = Math.max(3, Math.floor(len / (22 * K)));
    for (let i = 1; i < n; i++) { const f = i / n, x = a.x + dx * f, y = a.y + dy * f, h = (i % 3 === 0 ? 5 : 3) * K; ctx.moveTo(x - nx * h, y - ny * h); ctx.lineTo(x + nx * h, y + ny * h); }
    ctx.lineWidth = 1.3 * K; ctx.strokeStyle = hexA(c, al * 0.75); ctx.stroke();
  }
  if (cut) for (const f of cut) { ctx.fillStyle = hexA(pal.name === 'day' ? c : '#fff4ea', al * 0.9); ctx.beginPath(); ctx.arc(a.x + dx * f, a.y + dy * f, 1.9 * K, 0, TAU); ctx.fill(); }
  if (Lk.f === 'klotho') { const f = (((t * 0.22 + Lk.seed * 0.1) % 1) + 1) % 1, x = a.x + dx * f, y = a.y + dy * f, g = ctx.createRadialGradient(x, y, 0, x, y, 6 * K); g.addColorStop(0, hexA(c, al)); g.addColorStop(1, hexA(c, 0)); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 6 * K, 0, TAU); ctx.fill(); }
  ctx.restore();
}
/* where a sister sits on the inner ring: a knot, with a ring that turns like a spindle whorl */
function knot(o, id, t, al, hot) {
  const c = col(id); ctx.save(); ctx.globalAlpha = al; ctx.globalCompositeOperation = P.comp;
  const g = ctx.createRadialGradient(o.x, o.y, 0, o.x, o.y, 12 * K); g.addColorStop(0, hexA(c, 0.45)); g.addColorStop(1, hexA(c, 0)); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(o.x, o.y, 12 * K, 0, TAU); ctx.fill();
  ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = c; ctx.beginPath(); ctx.arc(o.x, o.y, 3.2 * K, 0, TAU); ctx.fill();
  const sp = t * (id === 'klotho' ? 2.4 : id === 'atropos' ? 0 : 0.8), span = id === 'lachesis' ? TAU * 0.66 : id === 'atropos' ? TAU * 0.88 : TAU * 0.75;
  ctx.strokeStyle = hexA(c, 0.9); ctx.lineWidth = 1.5 * K; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(o.x, o.y, 6.4 * K, sp, sp + span); ctx.stroke();
  if (hot) { ctx.strokeStyle = P.hot; ctx.lineWidth = 2 * K; ctx.beginPath(); ctx.arc(o.x, o.y, 10 * K, 0, TAU); ctx.stroke(); }
  ctx.restore();
}
/* the voice lines, from "Horoskopos: the Moirai voice lines" */
const FWHO = { klotho: 'the Spinner · sings what is', lachesis: 'the Allotter · sings what was', atropos: 'the Unturnable · sings what will be', moira: 'Portion · the three as one' };
const FSIGN = {
  klotho: [
    'I spin you quick and hot. Your threads begin on impulse, the first pull of wool before any plan exists. Ares warms my hands here. Start, and let Lachesis worry about the length.',
    'I spin you slowly, a thick thread made to hold weight. You begin by touching the material first: soil, coin, cloth, skin. Aphrodite keeps my wool clean and heavy. What you start here, you start once.',
    'I keep two spindles turning for you. Your beginnings come in pairs, in conversations, in the second idea that arrives while you speak the first. Hermes carries the wool between them. Choose which thread to finish.',
    'I spin you from what is already in the house. Your threads begin at a table, with family, with a memory you forgot you kept. Selene times my turning. Start where you feel safe enough to be clumsy.',
    'I spin you in daylight, where people can watch. Your beginnings want a witness, and Helios gives them one. Spin when the room is empty too; the thread holds the same.',
    'I spin you fine and even. You begin by fixing something small, and the small fix becomes the life. Hermes counts the twists with me. Start before the method is perfect; I correct as I go.',
    'I spin you in company. Your threads begin with another hand on the wool: a partner, a contract, a promise across a table. Aphrodite balances the tension. Begin with someone you would still trust at the cut.',
    'I spin you in the dark, where few see the wool. Your beginnings come after an ending, from what was buried and returned. Ares guards this room. Start in secret if you must, and tell the thread the truth.',
    'I spin you on the road. Your threads begin with a question bigger than the day: a teacher, a far place, a book. Zeus feeds my wool. Take the first step; the map arrives as you walk.',
    'I spin you with the end already in view. You begin things built to outlast you, and you begin them once the ground is proven. Kronos holds the distaff here. The mountain counts every step.',
    'I spin you a thread nobody ordered. Your beginnings serve a crowd you have yet to meet: a cause, a system, a future. Kronos lends me his cold, clear hours. Start it for them and sign your name to it.',
    'I spin you from mist. Your threads begin in dreams, in music, in the feeling before the word. Zeus lets me dip the wool in the sea. Write down what arrives at night; that is the first twist.',
  ],
  lachesis: [
    'I measured you in sprints. Your portion comes in bursts, given fast and spent fast. Learn the length of your own fire: an hour of Ares, then rest.',
    'I measured you in harvests. Your share arrives by season and grows by keeping. Aphrodite said you would ask for more, so I gave you patience with it. Enough is full hands and a set table.',
    'I measured you in words. Your share is knowledge, arriving in twos and threes. Hermes keeps asking for a longer rod; I hand him a shorter one. Enough is the moment you can teach it back.',
    'I measured you by what you could carry home. Your portion is belonging, weighed in the people you feed. Selene showed me where your full mark sits. Feed yourself from the same pot.',
    'I measured you by the heart. Your share is the warmth you give off; the applause was always extra. Helios knows the difference. When the light lands on you, give it back to the room.',
    'I measured you twice, then a third time. You count everything, so I left your portion a margin. Hermes keeps checking my arithmetic, and it holds. Enough is the moment the work becomes useful.',
    'I measured you against another. Your portion is shared, and fairness is how you taste it. Aphrodite asked me for even halves. I gave you the scale and the right to adjust it.',
    'I measured you in depth. Your share looks small on the surface and runs bottomless below. Ares watched me drop the line. Enough, for you, is touching the floor and pushing back up.',
    'I measured you generously, and Zeus still asked for more. Your portion is meaning, and it grows when you share it. Enough is a horizon you can walk toward while loving where you stand.',
    'I measured you with a builder’s rod. Your share comes late and stays. Kronos and I agree: every year you keep adds a cubit. Enough is a foundation you can stand on.',
    'I measured you for the many. Your share spreads across a group, a network, a crowd still to come. Kronos taught me to measure in decades. Keep a portion for yourself; I marked it.',
    'I measured you in tides. Your portion rises and falls, and it was poured for sharing. Zeus let me measure it in water. Enough is the moment you stop fearing the ebb.',
  ],
  atropos: [
    'I will cut you quickly, and you will cut quickly too. Your endings come clean and sudden. Ares hands me the blade already sharp. Leave without burning the door; you may need it.',
    'I will cut you slowly, because you hold on. Your endings take seasons. Aphrodite pleads for one more year each time. When the field stops feeding you, let me work.',
    'I will cut one of your two threads. Your endings are choices between options you love equally. Hermes will argue both sides. Pick one, and I will make it clean.',
    'I will cut near the house. Your endings involve home, family, the shell you outgrow. Selene waits by the door. Take the photographs; leave the walls.',
    'I will cut you in public. Your endings are seen, and pride makes them heavy. Helios sets every evening all the same. Bow, leave the stage, and come back under a new light.',
    'I will cut the frayed ends you keep trimming. Your endings arrive when the refining is finished. Hermes knows when the work is done. Trust him, and stop editing.',
    'I will cut agreements. Your endings come through partners, contracts, a scale that will no longer balance. Aphrodite asks me to cut kindly, and I always do. Say the fair thing, then go.',
    'I will cut deep, and you will feel it to the root. Your endings change you; you come back as someone else. Ares holds the wound closed. What I cut here stays cut, and what grows in its place is yours.',
    'I will cut beliefs. Your endings arrive as lost certainties: a teacher outgrown, a creed set down. Zeus himself bows to me here. Keep the question; let the answer go.',
    'I will cut structures. Your endings are formal: a role resigned, a title retired, a ladder left standing. Kronos signs the paper with me. Close it properly and you keep your name.',
    'I will cut your ties to the group. Your endings set you apart from a tribe, a cause, an old picture of the future. Kronos approves a clean break. You will find your people again further down the thread.',
    'I will cut you softly, in your sleep. Your endings dissolve more than they snap. Zeus lets the sea carry the loose ends away. Grieve what goes, and keep the dream it taught you.',
  ],
  moira: [
    'Your share is courage. We gave it to you raw. Spend it where something needs starting.',
    'Your share is substance: land, body, money, things that hold their value. We gave it to you to tend.',
    'Your share is the message. We gave you many voices and asked you to carry them faithfully.',
    'Your share is a home, one you inherit or one you build. We placed it near water.',
    'Your share is a light of your own. We gave it to you to warm others.',
    'Your share is craft. We gave you hands that improve whatever they touch.',
    'Your share is the other person. We gave you a life lived in pairs.',
    'Your share is what others leave behind: their secrets, their debts, their power. We trust you with it.',
    'Your share is the far place. We gave you a road and a question.',
    'Your share is the long work. We gave you time and asked you to use all of it.',
    'Your share belongs to the many. We gave you a future to hand forward.',
    'Your share has no edges. We gave you the sea and asked you to swim.',
  ],
};
const FOPEN = {
  klotho: { conjunction: 'I sit beside you and spin with your hands.', opposition: 'I spin across from you, and the thread runs taut between us.', square: 'I twist against your grain, and the thread binds.', trine: 'The wool feeds easily between us.', sextile: 'Offer me your hand and I will start the thread.' },
  lachesis: { conjunction: 'My rod lay right against you, close enough to read.', opposition: 'I stood opposite and measured what you reach for.', square: 'My measure and your wanting disagreed. You work it out in the doing.', trine: 'Your portion and my measure agreed. Take it gladly.', sextile: 'The measure was set aside for you. Ask for it.' },
  atropos: { conjunction: 'My shears rest on your thread. Nothing has been cut yet.', opposition: 'I wait across the room. You can see the blade from where you stand.', square: 'My cut will cross your path. It will cost something, and it will be worth it.', trine: 'When I cut here, it will feel like relief.', sextile: 'The shears will be on the table. Use them when you’re ready.' },
};
const FGOD = {
  klotho: {
    sun: 'Helios, I spin the thread of this one’s self. Each morning you rise, I add a twist. They become who they are by beginning again and again.',
    moon: 'Selene, I spin to your rhythm. Their feelings start new threads every month. Let them begin small and grow full.',
    mercury: 'Hermes, every thread I spin for them starts as a sentence. Give them the word and I will give them the wool.',
    venus: 'Aphrodite, I spin their loves. Each one starts with a glance you planted. Let them follow the glance and watch the thread.',
    mars: 'Ares, I spin their courage into rope. Every fight they pick starts a thread. Let them choose fights worth the wool.',
    jupiter: 'Zeus, I spin what you would expand. Your gifts start here as small things. Let them grow at their own pace.',
    saturn: 'Kronos, you swallow beginnings and I keep spinning. Their threads start under pressure and last because of it.',
    uranus: 'Ouranos, your lightning strikes my spindle and the thread jumps in a new direction. They begin by breaking the pattern.',
    neptune: 'Poseidon, I spin in your waters: wet wool, soft edges. Their beginnings come as visions. Help them give the visions form.',
    pluto: 'Hades, I spin from the seeds you keep underground. Their new life starts at the bottom, after the descent.',
    nn: 'Anabibazon, rising road, I spin the thread forward along you. Their next chapter starts where they feel least practiced.',
    lilith: 'Lilith, I spin the thread you refused to hand over. Their wildness starts as a no to someone. Let the no begin something.',
  },
  lachesis: {
    sun: 'Helios, I measured how bright they may burn. They had light enough for one life, fully lived. Let them spend it on purpose.',
    moon: 'Selene, I measured their need for comfort. It was real and it had a size. Once it is filled, they stop searching every room for it.',
    mercury: 'Hermes, I measured their tongue. They got exactly the words they need, with a few to spare for jokes.',
    venus: 'Aphrodite, I measured their pleasure, and there was plenty. They taste it fully once they stop comparing portions.',
    mars: 'Ares, I measured their anger. It held heat enough to defend what they love and finish what they start. The rest is smoke.',
    jupiter: 'Zeus, I measured your generosity to this one, and I wrote the number down. Even plenty has a length.',
    saturn: 'Kronos, we keep the same ledger. I measured their labor; you collect the years. Both of us deal fairly.',
    uranus: 'Ouranos, your gifts keep no schedule. I measured them anyway: sudden, rare, enough.',
    neptune: 'Poseidon, I measured how far they can dissolve and still come back. Let them swim to that mark and return.',
    pluto: 'Hades, I measured their power over others and their power over themselves. The second portion was larger. Let them use it first.',
    nn: 'I measured the line between the descending road and the rising one. Everything behind them counts, and they can carry it forward without walking the old circle again.',
    sn: 'I measured the line between the descending road and the rising one. Everything behind them counts, and they can carry it forward without walking the old circle again.',
    lilith: 'Lilith, I measured what they hold back. It was always theirs, and exile took only part of it.',
  },
  atropos: {
    sun: 'Helios, you set every evening and trust the dawn. I will cut old versions of this self the same way, and they will rise under a new name.',
    moon: 'Selene, I will cut the cords of the old nest. They will grieve like your dark phase, and return a sliver at a time.',
    mercury: 'Hermes, I will cut the conversation that keeps circling. Carry the last message well; no reply will come.',
    venus: 'Aphrodite, I will cut the love that has finished teaching. You will weep, and you will be lovelier for it. So will they.',
    mars: 'Ares, I will cut the war that has run too long. Lay down the spear. The victory was the lesson.',
    jupiter: 'Zeus, father of gods, you know my shears, and you cannot command them. Help them let go with the grace you once had to learn.',
    saturn: 'Kronos, your sickle and my shears are cousins. Together we will close what has ripened, and the field will be ready for the next sowing.',
    uranus: 'Ouranos, I will cut in a flash at your side. Their endings will surprise them and free them in the same hour.',
    neptune: 'Poseidon, you will carry away what I cut. They will barely notice the moment, and they will notice the clear water after.',
    pluto: 'Hades, brother of the dark, my cuts lead straight to your gate. Every ending here is a descent, and every descent here has a road back.',
    sn: 'Katabibazon, descending road, I will cut the patterns already lived. Keep the skill; drop the loop.',
    lilith: 'Lilith, I will cut the leash. You know this cut; you made it first. They will walk out of the garden on their own feet.',
  },
};
/* Moira's line to a god: drafted for this build, not yet in the voice-lines doc */
const FMOIRA = '{God}, this one’s share was measured out beside you. Whatever you give them counts as part of it.';
const FSTAT = {
  klotho: ['{God} stands still and turns back. I keep spinning, slower. Whatever begins now begins as a revision.', '{God} stands still and turns forward. I hand you a fresh thread. Start it this week.'],
  lachesis: ['{God} paused at the end of my rod. Look at what you were given, and count it before you ask for more.', '{God} stopped, and the measure was taken. Go forward with exactly this much.'],
  atropos: ['{God} stands still in front of me. Power pauses here, and I keep working. Let go of what you were chasing for the wrong reasons.', '{God} wakes and moves forward. What I cut during the turn stays cut. Walk on without it.'],
  moira: ['When a god stands still, we keep working. The sky pauses and the thread runs on.', 'When a god stands still, we keep working. The sky pauses and the thread runs on.'],
};
const FSELF = { klotho: 'My spindle pauses. Notice which beginnings you keep circling back to.', lachesis: 'I am measuring again. Old allotments come up for review.', atropos: 'My shears are still. Endings already in motion finish quietly.' };
const FCHORUS = {
  three: 'All three of us stand on your {point}. I, Klotho, began this thread. I, Lachesis, measured it. I, Atropos, will close it. Your life turns hardest around this place. When you wonder what you came here for, look here first.',
  nodes: 'We stand on the Dragon’s road. Katabibazon carries what you have already lived, and Anabibazon climbs toward what you have yet to live. We gave you both directions. The walking is yours.',
  asc: 'We met you at the horizon, at your first breath. Your body is the spindle, and the way you meet the world is the thread. People feel us when they meet you.',
  mc: 'We stand at the top of your sky. Your vocation and your name in the world were spun with care. Fulfill them and the whole wheel feels it.',
  fortune: 'Your Lot fell near us. In the meadow of Er, Lachesis scattered the lots, and each soul took up the one at its feet. Fortune is the share you were dealt. What you build with it is your choice.',
  spirit: 'In the meadow of Er, Lachesis sent each soul’s chosen daimon along as its guardian, the keeper of the life it picked. Your Lot of Daimon falls beside us. Your spirit and your fate walk together here.',
  lineage: 'Ask whose daughters we are and the poets disagree. Hesiod first calls us children of Night, then daughters of Zeus and Themis. Plato seats us beside our mother Ananke, Necessity, singing over the turning spheres. Each answer holds: we come from darkness, from law, and from what must be.',
};
```

## Block B: the Fates tab

```js
/* ---------- the Fates: each sister's sign, her threads to the gods, the chorus, and today's sky ---------- */
const fName = (id) => (id === 'nn' ? 'Anabibazon' : id === 'sn' ? 'Katabibazon' : id === 'lilith' ? 'Lilith' : GODN(id));
const fglyph = (f, px) => '<svg class="fg" viewBox="0 0 24 24" width="' + px + '" height="' + px + '" aria-hidden="true" style="color:' + col(f) + '"><path d="' + PG[f] + '"/></svg>';
/* opener + partner line, with the god's name kept at the front: "Helios, I sit beside you … You set every evening …" */
function fLine(Lk) {
  if (Lk.f === 'moira') return PLAN.includes(Lk.b) || Lk.b === 'lilith' ? FMOIRA.replace(/\{God\}/g, fName(Lk.b)) : null;
  const g = FGOD[Lk.f] && FGOD[Lk.f][Lk.b]; if (!g) return null;
  const op = FOPEN[Lk.f][Lk.kind], voc = fName(Lk.b) + ', ';
  if (!g.startsWith(voc)) return op + ' ' + g;
  const rest = g.slice(voc.length), low = op.startsWith('I ') ? op : op.charAt(0).toLowerCase() + op.slice(1);
  return fName(Lk.b) + ', ' + low + ' ' + cap(rest);
}
function stationOf(id, jd) {
  if (!PLAN.includes(id) || id === 'sun' || id === 'moon') return null;
  const a = C.arc(geoLon(id, jd - 4), geoLon(id, jd - 2)), b = C.arc(geoLon(id, jd + 2), geoLon(id, jd + 4));
  return a > 0 && b < 0 ? 'R' : a < 0 && b > 0 ? 'D' : null;
}
function fateStation(f, jd) {
  const a = self.NatalFates.at(jd - 3), b = self.NatalFates.at(jd + 3); if (!a || !b) return null;
  return a[f].spd > 0 && b[f].spd < 0 ? 'R' : a[f].spd < 0 && b[f].spd > 0 ? 'D' : null;
}
const fWhy = (x) => PT[x.f].n + ' ' + ASY[x.kind] + ' ' + x.kind + ' ' + (PT[x.b] ? PT[x.b].n : x.b) + ', ' + fmtArc(x.off) + ' inside a ' + x.orb + '° orb';
function chorusOf(ch, ls) {
  const out = [], seen = {};
  for (const b of [...new Set(ls.map((x) => x.b))]) { const by = ls.filter((x) => x.b === b && x.f !== 'moira'); if (by.length === 3) out.push([FCHORUS.three.replace('{point}', PT[b] ? PT[b].n : b), by]); }
  for (const x of ls) {
    const k = x.b === 'nn' || x.b === 'sn' ? 'nodes' : ['asc', 'mc', 'fortune', 'spirit'].includes(x.b) ? x.b : null;
    if (k && !seen[k]) { seen[k] = 1; out.push([FCHORUS[k], ls.filter((y) => y.b === x.b || (k === 'nodes' && (y.b === 'nn' || y.b === 'sn')))]); }
  }
  return out;
}
function todayHtml() {
  const nc = S.nowCh; if (!nc || !nc.fatesOk) return '';
  const jd = nc.jd, items = [];
  for (const x of fateLinks(nc)) {
    const st = stationOf(x.b, jd), txt = st ? FSTAT[x.f][st === 'R' ? 0 : 1].replace(/\{God\}/g, fName(x.b)) : fLine(x);
    if (!txt) continue;
    items.push('<li style="--t:' + col(x.f) + '"><b>' + PT[x.f].n + '.</b> ' + esc(txt) + '<span class="because">' + esc(fWhy(x)) + (st ? ' · ' + esc(PT[x.b].n) + ' stations ' + (st === 'R' ? 'retrograde' : 'direct') + ' within three days' : '') + '</span></li>');
  }
  for (const f of ['klotho', 'lachesis', 'atropos']) { const ss = fateStation(f, jd); if (ss) items.push('<li style="--t:' + col(f) + '"><b>' + PT[f].n + '.</b> ' + esc(FSELF[f]) + '<span class="because">' + PT[f].n + ' stations ' + (ss === 'R' ? 'retrograde' : 'direct') + ' within three days</span></li>'); }
  return '<h3 class="sub">In today’s sky, ' + fmtD(jd) + '</h3><p class="lede">The sisters as they stand right now, speaking to the gods they touch. A god at its station gets the loudest line of the day. This is the Fate voice of the daily read.</p>' +
    (items.length ? '<ul class="says">' + items.join('') + '</ul>' : '<p class="because">No sister’s thread reaches a god today.</p>');
}
function renderFates() {
  const el = $('#fates'), ch = S.ch; if (!el || !ch) return;
  if (!ch.fatesOk) { el.innerHTML = '<p class="lede">The Fates’ tables run from 1440 to 2110, so they rest for this chart.</p>' + todayHtml(); return; }
  let h = '<p class="lede">The Moirai speak above the gods. A sister speaks only when her thread reaches a god, an angle, the nodes, Lilith or a Lot, inside a tight orb. Lachesis sings what was, Klotho what is, Atropos what will be. Hover or tap a line to light its thread.</p>';
  for (const [txt, by] of chorusOf(ch, S.fLinks)) h += '<div class="chorus" data-k="' + by[0].key + '"><b>The sisters together</b>' + esc(txt) + '<span class="because">' + by.map((x) => esc(fWhy(x))).join(' · ') + '</span></div>';
  for (const f of FATES) {
    const b = ch.bodies[f], s = Math.floor(norm(b.lon) / 30), mine = S.fLinks.filter((x) => x.f === f && fLine(x)).slice(0, 3);
    h += '<article class="god sis" id="fate-' + f + '" data-id="' + f + '">' + fglyph(f, 64) +
      '<div class="gh"><h4 style="color:' + col(f) + '">' + PT[f].n + ' <i lang="grc">' + PT[f].g + '</i></h4><p class="ep">' + esc(FWHO[f]) + ' · ' + esc(fmtPos(b.lon)) + (b.house ? ', house ' + b.house : '') + (b.retro ? ', retrograde' : '') + '</p></div>' +
      '<p class="rd">' + esc(FSIGN[f][s]) + '<span class="because">' + PT[f].n + ' in ' + SIGNS[s] + '</span></p>' +
      (mine.length ? '<ul class="says">' + mine.map((x) => '<li style="--t:' + col(f) + '" data-k="' + x.key + '">' + esc(fLine(x)) + '<span class="because">' + esc(fWhy(x)) + '</span></li>').join('') + '</ul>' : '<p class="because">' + (f === 'moira' ? 'Our thread reaches no god inside the orbs.' : 'Her thread reaches no god inside her orbs.') + '</p>') +
      '</article>';
  }
  h += todayHtml() + '<p class="fine2">' + esc(FCHORUS.lineage) + '</p>';
  el.innerHTML = h;
}
function markFate() { for (const li of document.querySelectorAll('#fates [data-k]')) li.classList.toggle('on', li.dataset.k === S.hotLink); }
$('#fates').addEventListener('pointerover', (e) => {
  if (e.pointerType === 'touch') return;
  const li = e.target.closest('[data-k]'); if (li) { if (S.hotLink !== li.dataset.k) { S.hotLink = li.dataset.k; S.hot = null; markFate(); S.dirty = true; } return; }
  const g = e.target.closest('[data-id]'); const id = g ? g.dataset.id : null;
  if (id !== S.hot || S.hotLink) { S.hot = id; S.hotLink = null; markFate(); S.dirty = true; }
});
$('#fates').addEventListener('pointerleave', () => { S.hot = null; S.hotLink = null; markFate(); S.dirty = true; });
$('#fates').addEventListener('click', (e) => {
  const li = e.target.closest('[data-k]'); if (!li) return;
  S.sel = null; S.hotLink = S.hotLink === li.dataset.k ? null : li.dataset.k; markFate(); S.dirty = true;
  if (innerWidth < 980) stage.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
});
```

## fates.js (also in this folder as a file)

```js
self.NatalFatesTable={"gap":3652.5,"k0":-56,"ids":["klotho","lachesis","atropos","moira"],"s":[[0.242301491,1.95100602,0.402336163,-0.0133091041,0.00244873209,0.000946708119,3.27537218,0.18345192,0.149705203,-0.000484415337,0.00792597227,0.00470459597,-2.23050628,-0.531274157,0.164120054,0.00436251291,-0.0106586966,-0.00111568452,-0.27005547,2.72954115,1.0550509,-0.00931206667,-0.00251591868,0.000272967915],[-2.85819749,-1.20020593,-0.15883699,0.0017391413,-0.00855859572,-0.00185577686,1.73895997,-2.26960111,-1.32584288,0.00833318128,0.00410259433,0.00254392084,-0.561746813,2.72156697,0.23612477,-0.00915886411,-0.00207191803,0.000683635854,-2.37889188,0.0870550719,0.342971428,0.000217262235,-0.010987145,-0.00413589077],[-0.0137152723,-3.16296656,-0.663764791,0.00840378677,0.00126072062,-0.0000171663336,-1.6577331,-2.10796409,-1.27338017,0.00824465371,-0.0052332388,-0.00300063449,2.29446162,0.560715874,-0.169439259,-0.000773570909,0.0111838792,0.000830047657,0.338231293,-2.26229931,-0.890357144,0.0114395925,0.000658312145,-0.00124682584],[2.11074861,0.419551201,0.0169939768,-0.00456196852,0.011685676,0.00260873197,-2.82970911,0.741149579,0.402302003,-0.00268754006,-0.00850945107,-0.00508971437,-1.22652148,-1.68946412,-0.00235716584,0.0108691942,-0.00630478149,-0.00142041372,2.94062151,-0.1680128,-0.448808414,0.00223786818,0.00874607101,0.00298699334],[-2.58433951,0.568534905,0.208857484,-0.00498028041,-0.00916997113,-0.00175847655,-0.254134503,2.67778469,1.585791,-0.00964708627,-0.00105908787,-0.000763461946,-1.6289072,2.16070507,0.297607536,-0.00715755429,-0.00652730046,0.000218289193,1.93595943,2.41216514,0.650808871,-0.00711741177,0.00461002609,0.00266437167],[-1.5256528,-2.93336266,-0.563303313,0.00719404248,-0.00358102408,-0.0010139743,2.75893785,1.47855773,0.917049903,-0.00509550685,0.00674233721,0.00392541893,1.83444092,1.81035433,-0.0469176203,-0.00603162118,0.00827398429,0.00112532911,-1.0851754,2.37538208,1.03484539,-0.00851307325,-0.0053924268,-0.000907456767],[2.00686253,-1.6937305,-0.429790711,0.00465843295,0.00931156307,0.00179148988,2.79931287,-1.37152252,-0.769094224,0.00494155281,0.00691716195,0.00417786125,0.333497785,-1.96600713,-0.165851633,0.0128861056,0.00224281198,-0.00105249048,-2.11986893,-0.917284822,-0.0661725662,0.0051096899,-0.0100902587,-0.0044637107],[-0.851016137,1.91442063,0.434592359,-0.0124935757,-0.00309795845,-0.000193850568,-0.28559995,-2.58806603,-1.53766338,0.0099496636,-0.0012542446,-0.000582120292,-2.29897567,1.10577773,0.291946144,-0.00307843413,-0.00986311527,-0.000388378023,1.29892117,-2.02244139,-0.932649036,0.0101398612,0.00429978078,0.000279315668],[-2.62564152,-1.85883097,-0.295146139,0.00383661614,-0.00740400536,-0.0017040939,-2.86602984,-0.527095225,-0.360364623,0.00236843618,-0.00866189014,-0.00509380358,0.857645972,2.59109611,0.0967547153,-0.00882646254,0.00374927211,0.00108951805,3.01110279,0.622995678,-0.162885983,-0.000684488516,0.00852542959,0.00330013364],[0.701843332,-2.9597205,-0.65232924,0.00808696186,0.00369589793,0.000470718029,-1.62315797,2.25186626,1.30606396,-0.00806647184,-0.00486551685,-0.00302275029,1.73857119,-1.15537879,-0.244487251,0.00804528815,0.00965929867,-0.000106227368,1.23299124,2.73725251,0.869929373,-0.00844253593,0.00238634712,0.00201789364],[1.53723826,1.29595848,0.213272863,-0.00955869712,0.00922363058,0.00232483975,1.68182029,2.37889285,1.43844278,-0.00818125794,0.00392527332,0.00218022223,-2.32873905,-0.253727714,0.207134272,0.00294575228,-0.0108793359,-0.00102897455,-1.81736266,1.73014097,0.894257669,-0.00646742903,-0.00819814476,-0.00223862794],[-2.85777489,-0.208080426,0.0689704782,-0.00177203713,-0.00942390524,-0.00192030203,3.28676464,-0.0310150177,0.040257916,0.000150616018,0.00793092652,0.00469867245,-0.315218269,2.76065228,0.221019617,-0.00932618288,-0.00105057856,0.00083319102,-1.49181125,-1.69144905,-0.441245518,0.00904708837,-0.00721427399,-0.00392514146],[-0.896955437,-3.15291191,-0.631020963,0.00796287647,-0.00158245483,-0.000654212469,1.48468062,-2.40346151,-1.39589147,0.00871660373,0.00345953961,0.00220938355,2.2864663,0.238031821,-0.206329212,0.000738588116,0.0114819193,0.000721322757,2.13812924,-1.48498654,-0.844843568,0.00757201094,0.00693341028,0.00161679893],[2.27426644,-0.868156075,-0.279123893,0.00151147023,0.0110966874,0.00228907057,-2.01371994,-1.88829327,-1.15656155,0.00734962083,-0.00607685834,-0.00345000861,-1.51826791,-1.48777863,0.0453931068,0.0096391126,-0.00772399535,-0.00147761597,2.80725358,1.40216932,0.156882686,-0.00338144578,0.00758851735,0.00332710165],[-1.78765216,1.46078658,0.384709855,-0.00954951922,-0.00703976102,-0.00108992334,-2.70169122,1.20465746,0.656455087,-0.00417960827,-0.00780548767,-0.00469461636,-1.42839775,2.3229224,0.300915973,-0.00774208757,-0.00566328617,0.0003685965,0.385421774,2.83687921,1.02420867,-0.00922721949,-0.000273935203,0.00112690738],[-2.21582177,-2.42075317,-0.41847428,0.00556310129,-0.00590608374,-0.00148777737,0.234172011,2.75353454,1.63165115,-0.00945251224,0.000291419661,-0.0000258248734,1.98170484,1.57828018,-0.0874897873,-0.00513535327,0.00907043253,0.00113401008,-2.2572399,0.894132906,0.640638116,-0.00326007317,-0.0102398193,-0.00345201661],[1.34654413,-2.54948883,-0.597954667,0.00716708396,0.00614685998,0.000996340376,2.9687243,1.21833554,0.78404794,-0.00401028401,0.00714036429,0.00413150246,-0.0262619265,-2.00453221,-0.13585854,0.0130103912,0.000234301969,-0.00128799462,-0.559833053,-2.15831465,-0.745393389,0.0113036861,-0.00296553271,-0.00264157269],[0.592020075,1.8513097,0.367458563,-0.0129564235,0.0042665778,0.00147644332,2.68538065,-1.54399787,-0.852323898,0.00559056174,0.0064998773,0.00396115868,-2.20266244,1.37040748,0.317845972,-0.00414440008,-0.00925367472,-0.000224772548,2.6839252,-0.775196214,-0.654512973,0.00464283841,0.00836347432,0.0025573514],[-2.86830937,-0.995178284,-0.0819260437,0.00102980163,-0.00890092652,-0.00193816216,-0.449944082,-2.5671015,-1.52508672,0.00984521621,-0.00182343952,-0.000857165248,1.09604446,2.4692871,0.0613269185,-0.00841476613,0.00481686999,0.0011890372,2.40267124,2.02262319,0.448636694,-0.00557934771,0.0061448789,0.00309041588],[-0.169660655,-3.19346042,-0.670630689,0.00834656976,0.000700105794,-0.000230246898,-2.90570506,-0.375916838,-0.28755957,0.00171189008,-0.00876253459,-0.00513346285,1.48436485,-1.40797634,-0.249288481,0.00955741303,0.00849202549,-0.000378064761,-0.468719986,2.6876094,1.08805851,-0.00913508127,-0.00312772429,0.000035526251],[2.22766173,0.078212577,-0.085658533,-0.00282765837,0.0118080612,0.00264190703,-1.45234142,2.35832708,1.35718717,-0.00845520694,-0.00426124228,-0.0027138651,-2.38670574,0.0425252258,0.246505882,0.00153247298,-0.0109469899,-0.000920079314,-2.38209478,-0.0819210491,0.289347398,0.00105454155,-0.0108945131,-0.00429896282],[-2.43426522,0.778694252,0.277963463,-0.00600709165,-0.00897500172,-0.00163301536,1.91987832,2.23936485,1.36598824,-0.00764920665,0.0047012686,0.00257959704,-0.063232951,2.77117766,0.199367581,-0.00940593778,-0.0000387402237,0.000965258441,0.521542089,-2.21828721,-0.917251978,0.0113814406,0.00147738598,-0.000967889311],[-1.65957178,-2.86325305,-0.530996068,0.00690220899,-0.00406553178,-0.00119706191,3.21689358,-0.366048891,-0.134576369,0.00144953359,0.00795950526,0.00472179064,2.23931809,-0.0937691267,-0.239576409,0.00234478914,0.0115416047,0.000560732153,2.95792257,0.0367568708,-0.386161649,0.00156942522,0.00881600827,0.00316217023],[1.89884651,-1.93204149,-0.503908337,0.00535332062,0.00853746952,0.00156045145,1.03746989,-2.49777377,-1.4438203,0.0094928163,0.00231663764,0.00160948354,-1.7864272,-1.24491323,0.0999532238,0.00816018398,-0.00889697449,-0.00148014936,1.76268888,2.52099139,0.726474013,-0.00745871283,0.00409132824,0.00257645963],[-0.517728172,1.96573277,0.444225375,-0.0130714372,-0.00161222023,0.000291826113,-2.26543455,-1.56981066,-0.983672998,0.00646430136,-0.00704675829,-0.00397665381,-1.19815669,2.47446561,0.300464885,-0.00826896426,-0.00465964888,0.000541684792,-1.25508436,2.28311516,1.0455118,-0.00813100125,-0.00591857924,-0.00116833776],[-2.68084211,-1.69582115,-0.22954824,0.00327776355,-0.00781453995,-0.00183292807,-2.5212044,1.43839746,0.778918012,-0.00505922679,-0.00747236223,-0.0045303635,2.10773824,1.3114136,-0.12990393,-0.00403775934,0.00984529811,0.00111994323,-2.04853551,-1.05614034,-0.127602939,0.00587387668,-0.00966157263,-0.00450259379],[0.541993542,-3.04502738,-0.679485394,0.00817497769,0.00304410428,0.000237437952,0.470716522,2.72135833,1.61314882,-0.00944581447,0.000888856574,0.000269084796,-0.384042178,-1.98177292,-0.0989499359,0.012804822,-0.00176448305,-0.00148019258,1.45538735,-1.91781681,-0.93438814,0.00980575698,0.00495399669,0.000569049827],[1.7765109,1.03384633,0.129899937,-0.00803843484,0.0102502879,0.00260377863,3.05398663,0.999300337,0.67171007,-0.00339642564,0.00744746367,0.00428689822,-2.07507527,1.60909949,0.33458874,-0.00509889656,-0.00860239671,-0.000059945074,2.97049001,0.820547655,-0.0885107411,-0.00131212245,0.00839573163,0.00340416517],[-2.77477153,0.022684509,0.147924029,-0.00273640312,-0.00954653512,-0.00190023409,2.42144778,-1.79850593,-0.986741906,0.00649579792,0.00598102751,0.00370014693,1.32688491,2.31021781,0.0195037844,-0.00790172233,0.00587730491,0.0012662264,1.03712906,2.79615866,0.935734142,-0.00861921319,0.00180526392,0.00187102222],[-1.04478347,-3.12291278,-0.614322,0.00778830175,-0.00209564548,-0.000853285026,-1.00218572,-2.41394895,-1.44506972,0.00947469015,-0.003286701,-0.0016488827,1.16231616,-1.64710466,-0.243073262,0.0109643339,0.00686964186,-0.000704995982,-1.94001079,1.59460655,0.879396291,-0.00588589125,-0.00856850639,-0.00249886967],[2.2319655,-1.16153467,-0.368784133,0.00261364393,0.0105100152,0.00211604627,-2.96796622,0.19545556,0.0257069075,-0.000258316536,-0.00878890106,-0.00516340198,-2.41354444,0.374900189,0.289842256,0.0000187297856,-0.0107899823,-0.000769971911,-1.36493997,-1.77755725,-0.499188699,0.0095877368,-0.00654904749,-0.00383471231],[-1.49970393,1.63211877,0.431586052,-0.0106565575,-0.00609558004,-0.000728687507,-0.991170522,2.59585663,1.49221977,-0.00893414631,-0.00295817356,-0.00200865425,0.208789933,2.7579685,0.173520931,-0.00935830075,0.00107542016,0.00109948783,2.25425163,-1.32534811,-0.819204768,0.00704557114,0.00738466627,0.00188744201],[-2.30847644,-2.30130476,-0.367629577,0.00516613416,-0.00633389901,-0.00164029979,2.21647671,2.0768989,1.28614209,-0.00692145075,0.00530116615,0.00289296722,2.14870922,-0.417108296,-0.265576562,0.00400997969,0.0113416454,0.000365878132,2.71101125,1.57264188,0.235804744,-0.00392050388,0.00730429633,0.00336312183],[1.17565595,-2.7121164,-0.648405445,0.00745500171,0.00534272746,0.000736867669,3.20314399,-0.572376338,-0.235572618,0.00209731728,0.00778349742,0.00462612991,-1.9941864,-0.987898923,0.150398775,0.00668083706,-0.00975139465,-0.0014308107,0.190594846,2.83857926,1.07209239,-0.00921463898,-0.000860066196,0.000932319539],[0.918457678,1.72192491,0.319385842,-0.0122148565,0.00594295614,0.00195695213,0.830232416,-2.57343389,-1.48179406,0.00961158532,0.001697562,0.00129786661,-0.955136013,2.5884292,0.290757387,-0.00871513572,-0.00364515181,0.000714297934,-2.31829375,0.747402015,0.608125281,-0.00256661877,-0.0103646113,-0.00366355021],[-2.85751657,-0.79191468,-0.00685929346,0.000270399744,-0.00919835626,-0.00199529721,-2.46443081,-1.38828358,-0.893481857,0.00562337541,-0.00745065772,-0.0041803159,2.20529671,0.991176445,-0.177189856,-0.00270804098,0.0105874975,0.00106232302,-0.405490634,-2.17785283,-0.788858599,0.0115169551,-0.00220935731,-0.00244362116],[-0.343935216,-3.21204493,-0.671763213,0.00826842579,0.0000734652393,-0.000459862429,-2.36646513,1.73099569,0.931863169,-0.00595128501,-0.0067153861,-0.00412467202,-0.785629665,-1.88970826,-0.0472433162,0.012139331,-0.00392938271,-0.0016526917,2.74141119,-0.598341773,-0.609995453,0.00406338764,0.00858468572,0.00277064047],[2.29269188,-0.215357086,-0.178803251,-0.00140315976,0.0116882887,0.0025983711,0.869593109,2.69600878,1.60458624,-0.00905118351,0.00203525716,0.000880663655,-1.90588437,1.85860116,0.349235945,-0.00603041924,-0.00777508072,0.000122772554,2.26537699,2.15966603,0.527538455,-0.00600737256,0.00573806014,0.00306103052],[-2.21628663,1.01223518,0.349940651,-0.00729007394,-0.00862259003,-0.00143158021,3.16964401,0.688582456,0.512514339,-0.00216363324,0.007780253,0.0044707205,1.54977668,2.1228685,-0.0236359402,-0.00721778672,0.00690932165,0.00131603972,-0.650614547,2.63829803,1.11695792,-0.00892582156,-0.00367053511,-0.000193725817],[-1.78397045,-2.78268075,-0.495376802,0.00661267757,-0.00453418483,-0.00137376841,2.17926525,-1.97321704,-1.07546696,0.00736687085,0.00532766246,0.00337100502,0.82214434,-1.82812259,-0.225297784,0.011986703,0.00501548894,-0.00101269031,-2.37646289,-0.229615811,0.239472026,0.00179779809,-0.0107487483,-0.00443468464],[1.76881995,-2.14603799,-0.570479781,0.00592564865,0.00779055341,0.00132391716,-1.20818413,-2.30357,-1.38732848,0.00922633692,-0.0040584852,-0.00204196733,-2.39683422,0.686343574,0.326157164,-0.00136919664,-0.0104682032,-0.000594122806,0.681677546,-2.16459875,-0.938065901,0.0112854977,0.00220597677,-0.000702136318],[-0.120192603,1.98173341,0.435494377,-0.0133979526,0.000275721314,0.000872489922,-2.93371632,0.366090011,0.109040741,-0.000950900261,-0.00880349557,-0.00517196524,0.492273623,2.70192746,0.138092898,-0.00921501957,0.00227707286,0.00123637913,2.95895916,0.227031747,-0.322809112,0.000946706643,0.00884000955,0.00332080933],[-2.72782076,-1.52800605,-0.163539581,0.00271930203,-0.0081805284,-0.00193770661,-0.801540591,2.63957462,1.51070246,-0.00919175198,-0.00242009935,-0.00174441633,1.98172268,-0.771957552,-0.287336862,0.00592706246,0.0108191566,0.0000944618777,1.59217208,2.61175328,0.798657946,-0.00774247324,0.00358893314,0.00247940197],[0.353129802,-3.12265043,-0.699552019,0.00821931538,0.00231870713,-0.0000148519996,2.38671073,1.89707209,1.19321358,-0.00642325351,0.00588650506,0.003195422,-2.17583602,-0.6714118,0.205487218,0.00500233677,-0.010414545,-0.00134210687,-1.40931705,2.18830542,1.05268818,-0.00773427351,-0.00637528563,-0.00141857277],[1.98374051,0.757859454,0.0383682599,-0.0063868896,0.0109247194,0.00277316814,3.0382239,-0.918601496,-0.420155564,0.00335681449,0.00762257532,0.00456712136,-0.685189997,2.68057303,0.27495701,-0.00905461759,-0.00255627641,0.000877431883,-1.97529428,-1.17633033,-0.185507023,0.00654940968,-0.00921834513,-0.00452171577],[-2.66921285,0.244800528,0.223206207,-0.00373871504,-0.00958074762,-0.00183927684,0.242775674,-2.59220839,-1.49813976,0.0100968722,0.000182042964,0.000494719204,2.26672424,0.652075336,-0.220949402,-0.00122275846,0.0111290532,0.000951273532,1.59509662,-1.80776437,-0.931021454,0.00945358854,0.00554576241,0.000853523148],[-1.21264936,-3.07554301,-0.591120155,0.00755057246,-0.00270113093,-0.00107411062,-2.7213954,-0.897011071,-0.627645311,0.00403898609,-0.00828896173,-0.00466426806,-1.15752845,-1.7422378,0.0114111445,0.0110598396,-0.00583481278,-0.0017442921,2.91685808,1.00814737,-0.0117282664,-0.00191211645,0.00822973763,0.00349352946],[2.17079083,-1.40735757,-0.447596221,0.00348730068,0.0099286116,0.00193287414,-2.05618534,2.02615618,1.09721669,-0.00689137328,-0.00593555498,-0.0037243154,-1.70473784,2.08850816,0.357343667,-0.00688844648,-0.00681800716,0.000328990094,0.840233713,2.84045687,0.99894544,-0.00875217865,0.00122908592,0.00170933369],[-1.15618819,1.77522809,0.46309119,-0.0117730024,-0.00483729285,-0.000270321246,1.13912678,2.62997271,1.57408685,-0.00880258047,0.00265168241,0.00119029898,1.76152099,1.88237523,-0.0740237935,-0.00632433434,0.00800335876,0.0013494832,-2.05220227,1.45496127,0.859780516,-0.00528443065,-0.00888736054,-0.00275460541],[-2.40482906,-2.1545163,-0.308788086,0.00470674052,-0.00680344583,-0.00179401202,3.22512489,0.490499747,0.414070871,-0.00157375474,0.00787880899,0.00451425256,0.425449649,-1.95057634,-0.194808331,0.0127165331,0.0028296997,-0.00132691781,-1.23247828,-1.85298121,-0.556635454,0.0100807263,-0.00585666376,-0.00371796618],[1.01240619,-2.8345065,-0.68551549,0.00767216252,0.00465307164,0.000499431309,1.9666401,-2.14140299,-1.16460631,0.00785709596,0.00476553522,0.00308601663,-2.33108947,1.00043015,0.355860153,-0.00269504423,-0.0100036998,-0.000407514635,2.35873779,-1.15912206,-0.787088537,0.0064875511,0.00779224728,0.00215938965],[1.30525094,1.50270079,0.238553494,-0.0108413349,0.00779650104,0.00244886222,-1.58821108,-2.14795341,-1.31305229,0.00851590011,-0.00499279687,-0.002544445,0.779388345,2.60600856,0.0958185124,-0.00894009166,0.00348678026,0.00134737316,2.60195843,1.73655009,0.318495047,-0.00444773297,0.00698166157,0.00338096467],[-2.83345511,-0.587928923,0.0670745744,-0.00050376182,-0.00944128494,-0.00202763926,-2.90446941,0.825167849,0.354236726,-0.00249935014,-0.00832314367,-0.00492704597,1.74746934,-1.12509257,-0.298056644,0.00785462574,0.00982645172,-0.000245105756,-0.0090225945,2.82648151,1.11694266,-0.00916337681,-0.00145320791,0.000716662172],[-0.530381037,-3.21507712,-0.665283467,0.00813910119,-0.000575102831,-0.000692669504,-0.350830728,2.78612627,1.59800497,-0.00927101089,-0.00108898691,-0.00102879009,-2.31934071,-0.319466918,0.263621182,0.0031962118,-0.010771625,-0.00119257942,-2.37101866,0.591472979,0.568140559,-0.00183446222,-0.0104508089,-0.00387397848],[2.33247195,-0.522347687,-0.277051082,-0.00000458024253,0.0113567616,0.0024825255,2.64279883,1.67570675,1.08542464,-0.00544739447,0.00645892834,0.0035025423,-0.388212469,2.74431014,0.251947069,-0.00928356144,-0.00132842442,0.00105497513,-0.24203721,-2.18704885,-0.831316948,0.0116845972,-0.00141650942,-0.00221059445],[-1.99890375,1.21031637,0.40687911,-0.00845083705,-0.00810830727,-0.00117784491,2.95859982,-1.10637925,-0.50992526,0.004099619,0.00732265617,0.00441825252,2.27505576,0.290245616,-0.261686622,0.000473270691,0.0114866058,0.000794977905,2.79035881,-0.411656846,-0.557087721,0.00343756345,0.00876887456,0.00298578364],[-1.9261259,-2.66293178,-0.444720762,0.0062355721,-0.00512380255,-0.00157423629,0.0836412285,-2.59483477,-1.49693346,0.0101137612,-0.000386420368,0.000223926566,-1.48513487,-1.53377161,0.071679937,0.00973780053,-0.00745396061,-0.00177017892,2.11235208,2.29118825,0.610561955,-0.00642826319,0.0052866626,0.00300773562],[1.64087951,-2.32508422,-0.628682984,0.00637937672,0.00709572298,0.00109245997,-2.78513348,-0.756200693,-0.561030464,0.00342017222,-0.00848752657,-0.00475552703,-1.47279246,2.28361074,0.354717199,-0.00763761313,-0.00581628902,0.000530579728,-0.837860889,2.57367544,1.14094111,-0.00867291879,-0.00422067661,-0.000445736244],[0.288709866,1.93015648,0.402626212,-0.0133585989,0.00233663355,0.00148748854,-1.90549506,2.15627491,1.16034093,-0.00739578265,-0.00540473932,-0.00345907023,1.95380142,1.58579992,-0.130127344,-0.00521270456,0.00907599038,0.00133721828,-2.35936924,-0.383322121,0.182330667,0.00257248301,-0.0105493675,-0.00455638406],[-2.76755279,-1.31971677,-0.087567728,0.00203494413,-0.00859404964,-0.00203729909,1.40449057,2.52483209,1.52219259,-0.00845421343,0.00350724036,0.00163034474,-0.0351614048,-2.0098279,-0.146047301,0.0129364243,0.000274462543,-0.00163142662,0.843570378,-2.0994635,-0.954755302,0.0111305054,0.00293940661,-0.000409709594],[0.176284678,-3.1750783,-0.712062438,0.00823056676,0.00168540525,-0.000244405576,3.22485135,0.137592621,0.230840069,-0.000279407556,0.00813070871,0.00467155989,-2.22026761,1.32877358,0.384022561,-0.00400822676,-0.00930671154,-0.000185608813,2.94728911,0.418378217,-0.253060225,0.000309240266,0.00881957364,0.00346954409],[2.16543293,0.421911673,-0.0708527985,-0.0045433021,0.0113388898,0.00283933655,1.5277069,-2.31251366,-1.25993428,0.00889422144,0.00371027536,0.00256062786,1.0633597,2.47245679,0.0495108531,-0.00847718619,0.00472578789,0.00144292043,1.41228237,2.6913638,0.871157246,-0.00799951498,0.00306384107,0.00236064168],[-2.54057876,0.481738011,0.298426293,-0.00481994649,-0.00950191034,-0.00172736826,-1.91876123,-1.85812977,-1.16251937,0.0077822769,-0.00613475044,-0.00315998305,1.46279102,-1.42488996,-0.295364993,0.00956597955,0.00845056643,-0.000596834434,-1.56059276,2.08241045,1.05418128,-0.00729957194,-0.00680963101,-0.00167857667],[-1.36888689,-3.01137037,-0.559936425,0.00729304843,-0.00326273933,-0.0012778712,-2.76724913,1.09769045,0.498095104,-0.00346649633,-0.00810667397,-0.00483450784,-2.3969701,0.0272060552,0.312877608,0.00150916679,-0.0108630468,-0.00101039927,-1.89378826,-1.29126631,-0.245720954,0.00720058532,-0.00873058595,-0.00451528826],[2.09125047,-1.66946319,-0.53252787,0.0043374839,0.00918744038,0.0016918589,-0.103605287,2.7927236,1.60184983,-0.00938110408,-0.000488164597,-0.000736047704,-0.0742424061,2.76052218,0.217537346,-0.00941376634,-0.0000364331595,0.00122853483,1.7278982,-1.68907229,-0.921969222,0.00905971327,0.00610748773,0.00114761177],[-0.815353695,1.8734255,0.477888315,-0.0126277303,-0.00340742866,0.000237015262,2.77927999,1.46706477,0.979986326,-0.00488720712,0.0068704909,0.00371386471,2.21417671,-0.127346496,-0.300752742,0.00250398314,0.0115887566,0.000549003378,2.84992406,1.18999698,0.0691395167,-0.00250095338,0.00802568013,0.00356755536],[-2.49465908,-1.97931538,-0.241166882,0.0041467869,-0.00731656466,-0.00194428081,2.74815325,-1.41046923,-0.6729765,0.00513005847,0.00693245163,0.00424240413,-1.80221349,-1.2464654,0.142717457,0.00802458918,-0.00886452926,-0.00173176066,0.640276128,2.87064737,1.05941095,-0.00884669444,0.000653460137,0.00153068192],[0.848320003,-2.93951957,-0.717588978,0.00785039525,0.00397374108,0.000258841991,-0.503323497,-2.52799203,-1.47542365,0.0100151518,-0.0019344056,-0.000597921088,-1.20756524,2.45896892,0.346653436,-0.00826194791,-0.00469172598,0.000734905082,-2.1543536,1.31161986,0.835053814,-0.0046667083,-0.00915609036,-0.00300405384]]};
/* The Fates: 97 Klotho, 120 Lachesis, 273 Atropos, 638 Moira. Integrated offline from
   JPL Horizons osculating elements (epoch JD 2461212.5 TDB) with Astronomy Engine's gravity
   simulator and saved as a state every ten years, 1440 to 2110; checked against Horizons
   to about 0.1 degree. The page integrates from the nearest saved state, as for Chiron. */
self.NatalFates = (function (A, T) {
  'use strict';
  const IDS = T ? T.ids : [], T0 = 2451545.0, cache = new Map();
  const norm = (x) => ((x % 360) + 360) % 360;
  const ttTime = (jdTT) => { const tt = jdTT - T0; let t = new A.AstroTime(tt); t = new A.AstroTime(t.ut - (t.tt - tt)); return new A.AstroTime(t.ut - (t.tt - tt)); };
  function lon(st, earth, time) { let x = st.x - earth.x, y = st.y - earth.y, z = st.z - earth.z; const lt = Math.hypot(x, y, z) / 173.1446327; x -= st.vx * lt; y -= st.vy * lt; z -= st.vz * lt; return norm(A.Ecliptic(new A.Vector(x, y, z, time)).elon); }
  function at(jdUT) {
    if (!T || !A) return null;
    const key = Math.round(jdUT * 1440); if (cache.has(key)) return cache.get(key);
    const target = new A.AstroTime(jdUT - T0), jdTT = target.tt + T0, k = Math.round((jdTT - T0) / T.gap), row = T.s[k - T.k0];
    if (!row) { cache.set(key, null); return null; }
    const start = T0 + k * T.gap, t0 = ttTime(start);
    const sim = new A.GravitySimulator(A.Body.Sun, t0, IDS.map((id, i) => new A.StateVector(row[i * 6], row[i * 6 + 1], row[i * 6 + 2], row[i * 6 + 3], row[i * 6 + 4], row[i * 6 + 5], t0)));
    const dir = jdTT >= start ? 1 : -1, end = jdTT - dir * 0.25; let jd = start;
    while (Math.abs(end - jd) > 1) { jd += dir; sim.Update(ttTime(jd)); }
    const sample = (j) => { const tm = ttTime(j), st = sim.Update(tm), e = sim.SolarSystemBodyState(A.Body.Earth); return IDS.map((id, i) => lon(st[i], e, tm)); };
    const a = sample(end), b = sample(jdTT), c = sample(jdTT + dir * 0.25), out = {};
    IDS.forEach((id, i) => { let d = norm(c[i] - a[i]); if (d > 180) d -= 360; const spd = (d / 0.5) * dir; out[id] = { lon: b[i], spd, retro: spd < 0 }; });
    cache.set(key, out); return out;
  }
  return { IDS, at };
})(self.Astronomy, self.NatalFatesTable);
```

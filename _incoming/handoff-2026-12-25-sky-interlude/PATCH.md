Run this on Opus (claude-opus-5-5, or the newer Opus if this project already defaults to it) and keep Opus as the project default for the iamwilhelm repo.

# Patch: an interlude for Those Who Heard the Sky ("Ratio, drawn")

Repo: i-am-wilhelm/iamwilhelm. Piece: Mythmaking No. 5, mounted from `_incoming/elsewhere/those-who-heard-the-sky.html` (see `src/config/seen.ts`, `src/lib/seen.ts`, `docs/scrolly-standards.md`).

Before coding, save this whole message as `_incoming/handoff-2026-12-25-sky-interlude/PATCH.md` so the repo keeps the copy and spec.

Branch: `scrolly/sky-interlude-ratio-drawn`. Open a PR with a preview link and screenshots of all three new steps at 390 px and 1280 px wide. Do not merge. Mike approves the preview first.

Scope: add one new pinned scene between movement II (`#s2`) and movement III (`#s3`). Change nothing else in the piece. The hero still says six movements; this is an interlude and carries no numeral.

## 1. Approved copy (use exactly as written)

Markup follows the page's existing card pattern (`.step > .card > .hd`, `.tg`, `.hear`).

**Card A** · label `Interlude · Ratio, drawn` · tag `Composed` (`tg c`) · `data-cue="star"`

> A ratio can be seen as well as heard. Take the fifth, 3 to 2. Set one tone turning one way and the other turning back against it, and let the pair hold a pen. They draw a star with five points. Three plus two.

Hear line: `composed: 330 over 220 hertz. Left speaker moves the pen sideways, right speaker moves it up and down.`

**Card B** · tag `Measured` (`tg m`) · `data-cue="venus"`

> Now two planets. Venus rounds the Sun 13 times while Earth rounds it 8, a match good to within a day. So Venus laps us five times every eight years. Rule a line from one planet to the other every four days and eight years of lines make a flower with five petals. Thirteen minus eight.

Hear line: `transposed: both years raised 33 octaves. Earth at 272 hertz, Venus at 442.`

**Card C** · tag `Composed` (`tg c`) · `data-cue="venus"` · no hear button

> Five, twice, by two rules. Tones turning against each other add their counts. Planets turning the same way subtract theirs. The pen and the ruled lines are this page's choice. The fives belong to the ratios.

**Sources ledger**, add one line after the Kepler entries:
`<a href="https://nssdc.gsfc.nasa.gov/planetary/factsheet/venusfact.html">NASA NSSDCA Venus Fact Sheet: sidereal years of Venus and Earth, 224.701 and 365.256 days</a>`

**Colophon**, append one sentence:
`In the interlude the two orbits are drawn as circles with their measured periods, and the star is the stereo signal itself, slowed 660 times.`

## 2. Structure

```html
<!-- Interlude · Ratio, drawn -->
<section class="scene" id="s2b">
  <div class="stage"><canvas aria-hidden="true"></canvas><div class="panel"></div></div>
  <div class="steps"> …three .step cards: A, B, C… </div>
</section>
```

Register it with the page's own plumbing: `scene('s2b', lines, 3, draw)`. With N = 3 the engine gives `k(0)` (stage entering), `k(1)` (card B), `k(2)` (card C). Night ground: `paper(ctx, w, h, 1)`. Reuse the page's helpers (`focus`, `dot`, `mono`, `tag`, `col`, `NT`, `ramp`, `ease`, `lerp`, `on`). No new fonts, no images, no libraries.

The stage holds two figures side by side: the star (left) and the flower (right).

## 3. Left figure: the star (two tones turning against each other)

One function is the single source of truth for both the drawing and the sound:

```js
const STAR_A = 0.4, STAR_B = 0.6;            // 0.4 × 330 = 0.6 × 220, so the points come out sharp
// θ = 2π · 110 · t_audio.  x is the left channel, y is the right channel.
const starXY = th => [ STAR_A * Math.cos(3 * th) + STAR_B * Math.cos(2 * th),
                       STAR_A * Math.sin(3 * th) - STAR_B * Math.sin(2 * th) ];
```

That is `z = 0.4·e^(i·3θ) + 0.6·e^(−i·2θ)`: a 330 Hz circle turning one way plus a 220 Hz circle turning the other. It closes after θ = 2π and has exactly five cusps, all on the unit circle, at θ = 2πk/5.

- Screen point: `(cx1 + R1·x, cy − R1·y)`.
- Reveal: draw the curve from θ = 0 to `2π · k(0)` (about 600 segments for the full curve), stroke `NT.gold`, lineWidth 1.6, round joins.
- Guide circle radius R1: `NT.ink` at alpha 0.12, lineWidth 1.
- Once `k(0) = 1`, a pen keeps tracing in time: `θ = 2π · ((t / 1000) % 6) / 6` (one full star every 6 seconds, true sine and cosine, no easing). Show it as two arms: arm one from the centre to `R1·0.4·(cos 3θ, sin 3θ)` in `NT.purple`, arm two from that tip to the pen point in `NT.green`, both lineWidth 1.2 at alpha 0.8, with a `dot()` at the pen point in `NT.gold`.
- Label under the figure (mono, centred): `330 Hz against 220 Hz · 3 + 2 = 5`, and on a second line at alpha 0.6: `drawn 660× slower than it sounds`.

## 4. Right figure: the flower (two planets turning the same way)

```js
const T_E = 365.256, T_V = 224.701;          // sidereal days, NASA fact sheet
const A_V = 0.7233;                          // Venus's orbit radius, Earth's = 1
const LINES = 730, YEARS = 8;                // one line every 4.003 days for 8 Earth years
const earthAt = y => 2 * Math.PI * y;                  // y in Earth years
const venusAt = y => 2 * Math.PI * y * T_E / T_V;      // 13.004 turns in 8 years
```

- Sun at `(cx2, cy)`: reuse movement II's Sun (the `#ffe2a3` dot and its soft radial glow).
- Orbit circles: Earth radius R2 in `NT.blue` alpha 0.35, Venus radius `0.7233·R2` in `NT.orange` alpha 0.35, lineWidth 1.
- Chords: for `j = 0 … floor(LINES · k(1))`, with `y = j · YEARS / LINES`, draw a line from Earth's position to Venus's position. Stroke `rgba(230,232,255,0.16)`, lineWidth 0.6. Scroll position is the calendar: the reader scrolls through eight years.
- Cache the chord layer in an offscreen canvas and redraw it only when the line count or the canvas size changes.
- Planet dots: Earth `NT.blue` r 4, Venus `NT.orange` r 3.6. While `k(1) < 1` they sit at `y = 8 · k(1)`. When `k(1)` first reaches 1, store that timestamp and let them keep orbiting from the same spot: `y = ((t − tDone) / 1000 / 3) % 8` (one Earth year every 3 seconds). Reset `tDone` if `k(1)` drops below 1. The live chord between the two dots is `NT.gold`, alpha 0.9, lineWidth 1.2. No new lines are added to the flower after the 730th.
- Live counter under the figure (mono, centred), driven by the same `y`:
  `year ${y.toFixed(1)} of 8 · Venus ${Math.floor(y * T_E / T_V)} of 13 · laps ${Math.floor(y * (T_E / T_V − 1))} of 5`
  It ends at `year 8.0 of 8 · Venus 13 of 13 · laps 5 of 5`.
- Static label line above the counter: `Venus 13 · Earth 8 · 13 − 8 = 5`.

## 5. Card C state (driven by `k(2)`)

Both figures stay fully drawn and fade in five numbered markers each, numbered in the order the points are made:

- Star: cusp k sits at angle `3 · 2πk/5` on the guide circle, k = 0…4 (0°, 216°, 72°, 288°, 144°). Mark each with `dot()` in `NT.gold` and a `tag()` reading 1 to 5.
- Flower: lap m happens at `y = m / (T_E / T_V − 1)` years, m = 0…4. Draw that chord (Venus directly between Sun and Earth) in `NT.gold`, lineWidth 2, and tag it 1 to 5 just outside Earth's orbit.

Both sets of numbers land in the same skip-around order (each next point about 216° on). That match is the payoff of the card, so keep the numbers legible on a phone.

## 6. Formula panel (top left, the page's `.panel` pattern)

```
1  <i class="sw h"></i>z = a·e<sup>i·3θ</sup> + b·e<sup>−i·2θ</sup><span class="lbl">two tones, opposite ways</span>   on when k(0) > 0.4
2  <i class="sw h"></i>3 + 2 = 5<span class="lbl">points</span>                                                    on when k(0) > 0.85
3  <i class="sw o"></i>13 × 224.701 d ≈ 8 × 365.256 d<span class="lbl">off by 0.9 day</span>                         on when k(1) > 0.4
4  <i class="sw"></i>13 − 8 = 5<span class="lbl">laps, and petals</span>                                           on when k(1) > 0.85
5  <i class="sw k"></i>against: add · along: subtract<span class="lbl">the rule</span>                              on when k(2) > 0.4
```

## 7. Layout

- Wide (w ≥ 820): `cy = focus(w, h).fy`; `R = Math.min(w * 0.19, h * 0.27, 240)`; `cx1 = w/2 − 1.35R`, `cx2 = w/2 + 1.35R`; both radii R.
- Phone and narrow: `cy = h * 0.37`, `pad = w * 0.04`. The figure the current card is about grows and the other waits small, then both even out for card C:
  - `R1 = w * lerp(lerp(0.29, 0.14, k(1)), 0.21, k(2))`
  - `R2 = w * lerp(lerp(0.14, 0.29, k(1)), 0.21, k(2))`
  - `cx1 = pad + R1`, `cx2 = w − pad − R2`
- Keep the whole figure block, labels included, inside the vertical envelope the other stages use (bottom edge no lower than about 0.58h on a phone), and clear of the formula panel at the top left.
- Label type: IBM Plex Mono at the sizes the other stages use, never below 9.6 px. No thin-stroke faces anywhere new.

## 8. Sound (two new cues in `CUES`, all synthesized)

- `star`: a looping two-channel buffer built from `starXY`, so the picture and the sound are the same signal.
  ```js
  star: h => {
    const sr = ctx.sampleRate, buf = ctx.createBuffer(2, sr, sr), L = buf.getChannelData(0), R = buf.getChannelData(1);
    for (let n = 0; n < sr; n++) { const [x, y] = starXY(2 * Math.PI * 110 * n / sr); L[n] = x; R[n] = y; }
    const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = buf; s.loop = true; g.gain.value = 0.16;
    s.connect(g); g.connect(h.out); s.start(); h.nodes.push(s);
  }
  ```
  (One second holds whole cycles of 110, 220 and 330 Hz, so the loop is seamless. Confirm the cue's output stays stereo through the master chain.)
- `venus`: two sine voices with the page's `voice()` helper: Earth at 272.19 Hz, gain 0.07, and Venus at 442.46 Hz, gain 0.06. (One cycle per sidereal year, raised 33 octaves: 2^33 ÷ the year in seconds.)

Sound stays off until the reader turns it on, as everywhere else on the page.

## 9. Site standards

- Pager: the up and down buttons and the keys must stop on each of the three new cards, and each card comes to rest just under the figures after a down press, the same as the other stages.
- No bumper: the interlude shares the night ground with movements II and III.
- Mysteries mode: no new behaviour. The scene uses the page's existing night tokens and follows whatever the page already does.
- Reduced motion (`reduce` is true): show both figures complete and still, pen parked at θ = 0, planets at y = 8, markers as scroll dictates.
- Share image: unchanged. The hero is untouched, so do not regenerate it.
- Gallery entry (`src/content/gallery/those-who-heard-the-sky.md`): no change. It stays "six movements".

## 10. Checks before opening the PR

1. The star has exactly five sharp points, all touching the guide circle.
2. At `k(1) = 1` the flower has 730 chords and five petals around the Sun, and the counter reads `year 8.0 of 8 · Venus 13 of 13 · laps 5 of 5`.
3. The numbered markers in card C read 1 to 5 in the same skip-around order on both figures.
4. With sound on, card A's left and right channels are `starXY` sample for sample.
5. Movements I to VI, their cues and their scroll timing are unchanged. `npm run build` passes, including the repo's own checks.
6. Screenshots at 390 px and 1280 px for all three steps are in the PR.

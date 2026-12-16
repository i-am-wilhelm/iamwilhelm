# 2026, Wrapped

Ten animated slides for Facebook and Instagram (1080×1350, 30 fps, 7 to 9 seconds each), a poster for each,
a contact sheet and the caption. Nothing here is posted or scheduled by any script.

```
npm run wrapped                      # builds the site, renders all ten, runs the checks
node wrapped-2026/make.mjs 3 8       # only slides 3 and 8 (the site must already be built)
node wrapped-2026/lib/render.mjs 7 --stills 0,3.1,8.9    # single frames to .work/stills/, to check a moment
```

**To change a number:** edit `config.mjs`, run `npm run wrapped`. The slides, the caption and the closer's
falling numbers all read it. `make.mjs` refuses to render if POEMS + ESSAYS + MACHINES is not PIECES.

Needs Playwright's Chromium, ffmpeg, and python3 with numpy and scipy (Pillow too, for the posting formats).
Working files (plates, frames, audio) go to `.work/`, which git ignores.

## The parts

| File | Does |
| --- | --- |
| `config.mjs` | The numbers. The one source of truth. |
| `src/timeline.mjs` | Each slide's length, payoff and beats, read by both the page and the score; the list of sites shown. |
| `src/slide.html`, `src/main.js`, `src/kit.js`, `src/slides.js` | The page. Each slide returns `draw(t)`, a pure function of the time it is handed: no timers, no wall clock, so a frame is the same picture on every render. |
| `lib/shoot.mjs` | Shoots the real art: the Foyer dome from the built homepage on the trailer's virtual clock (`scripts/trailer/clock.js`), the machines' loops, the Janus coin, the site thumbnails. |
| `lib/render.mjs` | Hands the page each frame's time and photographs it. |
| `lib/score.py` | Ten game-themed cues over a 150 BPM trap beat; one motif; payoffs on downbeats. |
| `make.mjs` | Runs the lot, encodes (H.264 High, yuv420p, AAC, faststart; sound set to -14 LUFS), writes posters, sheet and caption. |
| `lib/verify.mjs` | The checks: size, rate, codec, the 3 second hold, loudness. |
| `lib/web.mjs` | The web copy for the homepage room (The Year in Review) in `public/wrapped/`: the 9:16 film at 720 wide and its poster. |

## The count

`pieces-by-bucket.txt` lists every gallery entry by bucket. The repo hangs 57 today; the brief says 53.
The slides were rendered at 53 / 5 / 44 / 4 so the ledger adds up on screen, and Mike settles which is right.
`books-referenced.txt` is the list behind BOOKS, counted from the repo only.

## Standards it is cut to

- Type is Archivo 800 and 900 and Alegreya 700 and 800: no thin strokes anywhere. All type sits inside 90 px.
- Oscillation is sine math in script (`osc(t, amplitude, frequency, phase)` in `src/kit.js`). Counts ease out
  and land on the value.
- The first frame of each slide is already a designed frame; the resolved frame holds 3 s or more.
- Sound follows the reel standards: consonant, regular. Every slide reads with the sound off.
- The stores are counted and never named or shown. No store thumbnails are in `assets/sites/`.

## Posting formats

`npm run wrapped:post` (after `npm run wrapped`) cuts the ten slides into one
film in two shapes, plus covers, a LinkedIn PDF and both captions, into
`post/`. See `post/POSTING.md` for which file goes where.

`npm run wrapped:web` (after both) cuts the web copy the homepage hangs in
The Year in Review (`src/components/museum/rooms/RoomWrapped.astro`) into `public/wrapped/`:
the 9:16 film and its poster.

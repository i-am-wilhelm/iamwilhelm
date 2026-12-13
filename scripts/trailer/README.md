# The Horoskopos v.2 trailer

A 45-second vertical trailer (1080×1920, 30 fps) made from the live page. Nothing in it is drawn for the
video: every frame is the built Horoskopos page, photographed, with captions set over it in the site's own
type.

```
npm run trailer        # builds the site, then makes scripts/trailer/out/horoskopos-v2-trailer.mp4
```

Needs Playwright's Chromium (as `npm run reel` does), ffmpeg, and python3 with numpy and scipy. Everything a
run makes goes to `scripts/trailer/out/`, which git ignores (set `TRAILER_OUT` to put it elsewhere). The film
is about 57 MB and is not kept in the repo.

## The parts

| File | Does |
| --- | --- |
| `edl.mjs` | The shot list, and the one source of truth: section times, the chords and each planet's figure, the beat, and the plates to shoot. Run alone it writes `out/events.json`. |
| `capture.mjs` | Shoots each plate from `dist/gallery/horoskopos/` frame by frame. `clock.js` replaces the page's clock, so a frame is drawn at its exact trailer time however long the browser takes. The orbs flare on the frames where the score sounds their planet. |
| `score.py` | Renders the score from `out/events.json` to `out/score.wav`. |
| `direct.mjs`, `director.html` | The edit: plates, camera moves, captions, light and grain, encoded with the score. `--stills 8.3,20.5` writes single frames to `out/stills/` to check a moment without a full render. |
| `make.mjs` | Runs the lot. |
| `serve.mjs`, `paths.mjs` | The local server for `dist/`, and where things are read and written. |

## The standards it is cut to

- **Captions hold.** Each stays up 3.5 seconds or more, long enough to be read and considered; the three
  single words of the finale hold 2 seconds each. No caption flashes by.
- **The tune is consonant.** G major, the house chart's key (Ascendant in Taurus, a day chart), over G, D,
  E minor and C, a chord to a bar. Every note is a tone of its bar's chord. The planets
  keep their own voices and figures (the Sun on one and three, the Moon carrying the tune, Mercury between the
  beats), but they do not play their literal chart notes: those span eight of the twelve pitches and clash.
- **The beat is regular.** 4/4 at 120: strong on one and three, light on two and four, and the picture cuts
  on the beat. The page's own music keeps its 7/8 knock; the trailer does not use it.
- **Copy rules.** No em dashes, no "not this, but that" lines, no thin type.

## Things to know before a re-cut

- The rewind's running date is left out of frame: it would show the house chart's birth date.
- The Seasons shot clicks the first transit in the list, which depends on the day the trailer is made.
- The second chart in the two-chart views is Kepler's, from the library.
- To change the timing, edit `T` in `edl.mjs`; the plates, the score and the captions all follow it. Caption
  text and times are the `TT` table in `direct.mjs`.

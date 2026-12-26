# Reels for The Song That Cannot Close

Vertical reels (1080x1920, 30 fps) filmed from the built page, with the page's own sound. Everything a reel is lives in
`reels.mjs`; captions are pointers to the page's cards, never copies of them.

    npm run build
    node scripts/reels/song/check.mjs                    captions exist word for word, hold long enough, cuts on the beat
    node scripts/reels/song/film.mjs 04 --stills 0,8     single frames, to look at a shot
    node scripts/reels/song/make.mjs 01 04               film, sound and encode, about two minutes a reel
    node scripts/reels/song/make.mjs 01 --sound          same frames, new sound

Output goes to `out/` (not in git): `<n>-<slug>.mp4`, `<n>-<slug>-upload.mp4` (two passes, under 3.8 MB) and
`<n>-<slug>-cover.png`.

- `hook.js`, `overlay.js`: added to the page before it loads: seeded random, a record of what the page tells its sound
  engine, and the reel's captions, tag and end card over the hidden scroll cards and nav.
- `film.mjs`: steps the page's clock (`scripts/trailer/clock.js`) and scroll, one JPEG a frame, and works the page's
  toys with real pointer events under a soft touch ring.
- `engine.mjs`, `sound.mjs`: play that record through the page's shipped worklet, then its gain and compressor, then to
  -14 LUFS with true peak under -1 dBFS.

Needs ffmpeg and Playwright's Chromium.

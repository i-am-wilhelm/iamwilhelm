# The Song That Cannot Close, 2026-12-26: where these files came from

Each file is two sections of the approved copy doc's markdown export
(rev 144), cut whole and unedited: the act's text and its fact check.

- `copy-act-1.md`: "Act I: The Count" and "Fact check for Act I".
- `copy-act-2.md`: "Act II: The Song" and "Fact check for Act II".
- `copy-act-3.md`: "Act III: The World" and "Fact check for Act III".

`src/lib/song.ts` reads the cards from them at build time, so no line of the
essay is retyped, and stops the build if a file changes.

The data in `src/scripts/scroll-art/song/`:

- `zeros.json`: the build spec's own table, the first 100 zeros of the zeta
  function, to six decimals.
- `belt.json`: how many of the asteroids JPL's Small-Body Database lists lie
  in each hundredth of an AU from 2.0 to 3.5, counted by
  `scripts/song-belt.mjs` on 26 Dec 2026.
- `sky.json`: periods and distances of the planets and moons, and the dates
  of the crossings of Venus, from the spec's table.
- `omega.json`: the first 64 bits of an Omega, as computed by Calude, Dinneen
  and Shu (2002).
- `constants.js`: CODATA 2022.

This repository is public. The build spec is not filed here.

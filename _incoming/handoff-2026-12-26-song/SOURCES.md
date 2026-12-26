# The Song That Cannot Close, 2026-12-26: where these files came from

Each file is two sections of the approved copy doc's markdown export
(rev 144), cut whole and unedited: the act's text and its fact check.

- `copy-act-1.md`: "Act I: The Count" and "Fact check for Act I".
- `copy-act-2.md`: "Act II: The Song" and "Fact check for Act II".

`src/lib/song.ts` reads the cards from them at build time, so no line of the
essay is retyped, and stops the build if a file changes.

`src/scripts/scroll-art/song/zeros.json` is the build spec's own table: the
first 100 zeros of the zeta function, to six decimals.

This repository is public. The copy for Act III and the build spec are not
filed here yet; the copy arrives with its own pull request.

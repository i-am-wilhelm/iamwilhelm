# Handoff: the MW in water, the doors page, and Janus

For Claude Code on **Opus**. Branch: `mw/water-logo`, built on main at `7681524`.
The code is finished in this commit. Your job is to rebase if main has moved, verify, and open the PR. Mike merges.

## What changed

**The mark.** The MW is now gold letters standing on live water (`src/scripts/museum-art/mw-water.ts`, a WebGL shader, no new dependency). The M stands on the waterline; the W is its reflection. It answers pointer and touch, and it follows day and The Mysteries.
- Homepage Foyer: `rotunda.ts`, `rooms/Foyer.astro`
- Doors medallion: `oculus.ts`
- Nav badge: `Nav.astro`, two stills in `public/brand/`
- Favicon (flat, so it reads at 16px), 32px icon, phone icon

**The doors page** (`src/pages/doors.astro`). Stone arches with walnut leaves that still swing, a gold leaf for BackGold, struck gold seals under "Elsewhere", a gilt frame on "Now hanging", and the Janus coin on the seam.

**Janus** (`Janus.astro`, `rooms/Threshold.astro`, `threshold.ts`). The coin is struck in gold from the drawing in `janus.ts`, 365 rim marks included. It hangs in a cut-stone niche and turns to the prow as before. Pointing at a door now lights the face that looks toward it (before, it dimmed the other one).

**Homepage order** (`src/pages/index.astro`). The Painted Stoa sits right under the Foyer, then 2026 Wrapped, then Rooms I to III. The caterpillar feature is gone and `FeatureCaterpillar.astro` is deleted; the piece keeps its own page, its drawer and its place in the Stoa. The Threshold's "Only looking" door pointed at that section and now goes to the Stoa (`#newly-hung`). The Stoa's small label changed from "Between Room I and Room II" to "Just off the Foyer".

**Share images.** `public/og/doors.jpg` is regenerated. `scripts/og-image.mjs` no longer writes `apple-touch-icon.png`, because it would replace the struck badge with the flat favicon.

Pictures are in `public/museum/` and `public/brand/` (about 580 KB for all of them; no page loads the whole set). The Blender scripts that made them are in `render/`, kept for reference. Their paths point at the machine they ran on.

## Keep these
- Where WebGL is missing, the older canvas drawing stands in. Leave that `else` branch in `rotunda.ts` and `oculus.ts`.
- Under reduced motion the water is a still.
- The bevel uses `shadowBlur`. `ctx.filter` is unreliable in Safari, so don't swap it in.
- Fonts stay self-hosted.
- On desktop the Threshold coin is 82% of its column so the niche clears the door text.

## Already checked
- `astro build` completes; `npm test` passes 106 of 106.
- `astro check` reports 105 errors, the same count as main without this work.
- Headless Chromium: Foyer, `/doors/` and the Threshold, in day and night, on desktop and phone sizes, plus reduced motion. `/doors/` also with WebGL off and with JavaScript off. No page errors.

## Still to check
1. A real iPhone in Safari: the water moves, the M is bevelled, scrolling stays smooth. This is the main unknown; nothing here has run on Safari or on a real GPU.
2. The PR preview: homepage, `/doors/`, and the Threshold popup, in both day and The Mysteries.
3. Hover and open a door; turn the coin; open it from the keyboard.
4. Load weight and frame rate on the homepage against main.

## Not included
The 2026 Wrapped poster and film on the homepage still show the earlier M.

The homepage share card (`/og.png`) is unchanged. It carries the zodiac ring and no MW.

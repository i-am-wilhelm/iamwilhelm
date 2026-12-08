# The homepage and the Threshold: the graphics pass (December 2026)

Branch `facelift/home-and-threshold`. No copy changed. Everything drawn on a
canvas lives in `src/scripts/museum-art/`. Screens, desktop and phone:
`docs/screenshots/home-art/`.

## The menu

- [x] `NAV` lists pages only: Gallery, Writings, Futurist, Horoskopos, Scrollbrief, Commissions, Earl. BackGold and Contact were jumps down the homepage and are gone; Gallery and Writings now go to their pages from the homepage too.
- [x] The homepage rooms keep their ids (`#backgold`, `#gallery`, `#writings`, `#contact`): the Threshold's doors and the search page still land on them.
- [x] With seven items the name in the brand holds down to 1060px (was 1240px) and the list scrolls sideways only under 940px.

## The Foyer — `rotunda.ts`

- [x] A coffered dome seen from the floor, in the wall's stone: 24 coffers a ring, three steps each, every wall shaded for one light, a bronze rosette on each floor. Painted once per size.
- [x] The eye: sky with slow cloud; the headline stands in it. A lip of stone, lit inside.
- [x] The zodiac band in bronze, engraved, turning with the scroll. It is the chart in `chart.michael.ts`: Ascendant at nine o'clock, a stud for each body at its degree, Saturn (ringed) at the crown.
- [x] A patch of sun creeping round the coffers, a glint riding the bronze, dust. The pointer leans the light.
- [x] The headline is set at 500 (was 300).
- [x] The hairline zodiac ring remains as the picture before the canvas is up and without script.

## The Threshold — `threshold.ts`, `Threshold.astro`

- [x] The panel is dark stone; tokens re-set on the panel, door accents lifted to read on it. The question at 500; the answers in EB Garamond italic 500.
- [x] The coin is struck bronze (both sides), the engraving cut dark.
- [x] A coursed wall; the coin in an arched niche with piers, imposts, eleven voussoirs, a keystone and a sill.
- [x] A line of sight each way: daylight toward the work, firelight toward the hearth, with dust along each.
- [x] At the foot: a temple front, an arcade and a crowd (haec populum spectat); a hearth, a lararium with its Lar, an amphora (at illa Larem).
- [x] Pointing at a door, or tabbing to it, brings up its side.
- [x] Phone: the wall scrolls with the sheet; the two scenes stand under the couplet. Short laptop windows: the scenes stand behind the doors, dimmed.
- [x] No script: the section falls back into the page on the dark ground, with no canvas.

## Now on view

- [x] A brass picture light over the frame and its light on the wall (CSS).

## The Reading Room — `desk.ts`

- [x] The list keeps the left; beside it a papyrus roll on which a reed pen writes four headwords and their glosses as the room arrives, a clay lamp burning at the corner. On a phone the roll sits above the list.
- [ ] The four entries (φάρμακον, χάος, σῶμα · σῆμα, σύμπτωμα) and their glosses are a first choice from the essays; `ENTRIES` in `desk.ts`.

## The colophon — `portico.ts`

- [x] An entablature with dentils and bronze bosses across the head; fluted Ionic columns in the margins (two a side, one, or a sliver at each edge by width); three steps down to the footer; a low sun between.

## Space

- [x] Room padding drawn in (top and bottom of each room, and Now on view).

## Housekeeping

- [x] Reduced motion: every canvas is drawn whole and holds still; the Threshold repaints when a door is pointed at.
- [x] Canvases run only while on screen; the dome, the wall and the portico are cached.
- [ ] The homepage share image (`npm run og`) still shows the old foyer.

## Second pass: the mark, the fumigation, the Mysteries

- [x] The mark in the eye: the M of the logo (`public/brand/m-mark.png`, cut from the logo file itself) standing on a waterline, its reflection moving in the water under it. `[data-mark]` in `Foyer.astro` keeps its place.
- [x] The headline is one line under the mark (two on a phone). On a phone the eye holds the mark and the headline, and the name and roles stand on the wall under the dome.
- [x] The eye grows to clear every line of words (`rotunda.ts`, the `need` radius), so nothing touches the bronze on a short window.
- [x] Fumigation (`fumigation.ts`): four plumes winding in toward the eye as one vortex, embers on the same draught. Gold and grey by day.
- [x] The Mysteries: a switch at the foot of the Foyer (`MYSTERIES_LABEL` in `src/config/site.ts`, a working title). Homepage only; kept in `localStorage` (`iw:mode`) and set before first paint. Tokens turn over at the foot of `museum.css`. The dome goes under night, the eye shows stars, the letter is lit as in the logo, and five plumes burn saffron, myrrh red, purple, green and frankincense white. The portico goes under night with it.
- [ ] Night is a first pass below the Foyer: the rooms follow the tokens, and the cabinet, the papyrus and the featured frame stay lit objects. No room has night art of its own yet.
- [ ] The Threshold and the Treasury are the same in both modes.

## Third pass: the whole museum

- [x] The Mysteries is a mode of every page on the museum layout (`Mysteries.astro`, mounted by `Museum.astro`): the switch is a plate fixed at the bottom left of every page (a round flame on a phone), the choice follows the visitor from page to page, and it is set before first paint everywhere. The Foyer's own switch is gone.
- [x] The veil (`veil.ts`): smoke up both margins of every page with embers on the draught, gold and grey by day, six coloured plumes at night. One fixed canvas behind the page, 24 frames a second, still under reduced motion, held back on the homepage until the Foyer has scrolled by.
- [x] Swept at night, desktop: Gallery, Writings, a reading, the Futurist index, Commissions, Scrollbrief, Search, Tags, Method, Support, About, What is a scrolly, the 404. Scrollbrief's navy became a token (`--room-scrollbrief`) so it lifts at night.
- [ ] The scrollies (their own layouts), Horoskopos, the machines and /earl do not carry the mode or the veil.
- [ ] Series accents set inline (`--series-accent`) keep their day hue at night except in the reading-room rows; a few are dim on the dark wall.
- [ ] The inner pages were swept at desktop width only.

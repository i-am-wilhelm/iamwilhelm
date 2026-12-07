# Before and Behind: the graphics refresh (December 2026)

Branch `scrolly/before-and-behind-refresh`. The copy, the sources and every
control are untouched; this is drawing only. The page's inline script still
owns the controls, the rail and the progress bar. Everything drawn on a
canvas now lives in `src/scripts/scroll-art/limen/` and is mounted by
`mount.ts`. Screens at each drawing, desktop and phone:
`docs/screenshots/before-and-behind-art/`.

## The sill (the fixed doorway behind the page) — `limen/sill.ts`

- [x] A stone arch in place of the hairline: voussoirs, a keystone, coursed piers, imposts, plinths, three steps. Painted once per size.
- [x] Two bronze leaves in perspective with panels, studs and ring pulls, under a radial grille. They swing with each section's `data-p` exactly as before.
- [x] Dusk on the west side: a star field that thickens westward, the evening star, and Capricornus from real positions (added to the shared `constellation.ts`; the page's sign).
- [x] Dawn on the east side: the sun coming up beyond the threshold with its road on the ground, a thin moon west of the seam.
- [x] Two streams of light through the eye of the arch, one each way; each takes the colour of the side it comes out on. They slow and dim at the door when it is shut.
- [x] Light on the floor from the opening, and shafts crossing to the far side of the wall.
- [x] Section I: the gape turns in the opening. Section VI onward: the whitethorn grows over the arch and stays. Section VII: the passage burns with spears and embers while the gates stand open, and is barred when the reader shuts them. Section IX: the sun clears the threshold.
- [x] With room beside the column the doorway stands in the east margin, clear of the words, and the veil thins over the margins. On a phone it stands behind the column under a heavier veil than before.

## The head — `limen/head.ts`

- [x] The hero head is carved: a volume lit blue from the west and gold from the east, engraver's contour lines, hair, beards, eyes that catch the light, a beaded border, and a cone of sight with dust from each face. The SVG outline and its labels stay on top.

## Plates set into the column — `limen/plates.ts`

- [x] χάος (section I): rock in strata parts as the page reaches it; the gap is lit blue down one wall and gold down the other.
- [x] The crossing (section II): Olympus to the Janiculum, the ship under sail moving with the scroll, lamps on the hill when it lands.
- [x] Two fronts (the interlude): the head parts down its seam and the gap between the faces stands as a lit doorway.
- [x] Saturn (section VIII): the rings, and Janus and Epimetheus on one orbit, trading places when the inner one catches up.

## Figures — `limen/figs.ts`, the page's CSS and inline script

- [x] Fig. I: fire, air, water and earth as one turning heap inside the ball, settling to their places as the face arrives; the head shaded as it settles.
- [x] Fig. II: the coin struck in relief (shadow, bright edge, raised metal), a beaded rim, patina, a sheen, a shadow under it; thrown higher.
- [x] Fig. III: a herm at the hinge, a flame on Apollo's pillar, Hekate's three torches; the lit station glows.
- [x] Fig. IV: the walker carries the essay's own profile (or the plain back of a skull on the side he lacks); under him a line of events slides from what is coming to what has happened, lit only on the side he faces.
- [x] Fig. V: daylight over the grove, strata on the cave, her javelin, sight drawn as light.
- [x] Fig. VI: a planked door on bronze straps with a ring pull, a sun beyond it, its light on the floor growing with the angle, and the whitethorn blossoms opening as it turns.
- [x] Fig. VII: a graduated ring, and a drawing for each choice: compass rose, the signs with the sun going round, a chart over its horizon, a Roman town's grid, four rings knotted.
- [x] Fig. VIII: the shrine round the gates (lattice walls, piers, pediment); embers while open, a garland when shut; a tick each century on the bar of years.

## Housekeeping

- [x] Each new plate carries its `data-twin` sentence; the figures' sentences mention what they gained.
- [x] Reduced motion: nothing loops; every picture is drawn whole and redrawn on scroll or on a touched control.
- [x] Share card re-rendered (`public/og/before-and-behind.jpg`).
- [ ] The reel (`scripts/reel-scrollies.mjs`, PICKS) still stops at the two old marks. It wants new marks now that there is something moving in every section.

## Second pass: depth and detail in the figures (branch `scrolly/before-and-behind-figures`)

Drawing only again. Screens: `docs/screenshots/before-and-behind-art/figures/`.

- [x] Fig. I: the heap is a ball with a far side (grains orbit in depth, far ones behind its shadow, near ones in front, a rim light each side). Settled, each element has ground of its own: flame along the top, wisps of air at two depths, a sea in three layers with glints, a floor of earth with strata and stones.
- [x] Fig. II: the flan has thickness. A reeded edge shows as the coin turns; bronze for Rome, silver for Tenedos.
- [x] Fig. III: a painted street at night under the line drawing (`limen/scenes.ts`): a coursed wall under a tiled eave, a passage running back from the doorway to a lit court, the leaf in planks and straps, the herm, Apollo's pillar with fillets, flame and smoke, the three roads paved with a torch at each end, the town beyond. Each station's light comes up when it is lit.
- [x] Fig. IV: the walker has a cloak, sandals, a staff and a shadow. The line of events is a plain running back to a horizon: far events small and slow, near ones large and quick, the unfaced side under fog.
- [x] Fig. V: a painted grove by the Tiber under the line drawing: sun, clouds and birds, two ranges of hills with the river between, trees in three depths with shafts of light, a worn path that keeps both walkers' footprints, the rock in three faces, the cave with strata, a receding mouth and ivy, grass in front that slides against the walk. The two walkers are redrawn (tunic, hair and javelin; cloak, staff and key).
- [x] Fig. VI: the door stands in a coursed wall on a paved floor in perspective; hills, stars and the sun's reflection beyond; jamb and lintel in shadow; the leaf darkens and throws a shadow as it swings.
- [x] Fig. VII: the wheel is an instrument: a bronze limb with cut degrees, a dark face, a shadow. Each drawing gains body: a shaded rose with a north point, signs with seasons and a moon, houses with aspect lines, a town of extruded blocks with towers, knotted rings with bosses.
- [x] Fig. VIII: fluted piers with capitals, a frieze, a cornice shadow, the two faces in the tympanum, acroteria, lattice with depth, three lit steps. Open: the heap of weapons against the fire, smoke over the roof. Shut: a fuller garland and a lamp at each pier.
- [x] Every control exercised at 1440 and 390 wide, and with reduced motion; no console errors.

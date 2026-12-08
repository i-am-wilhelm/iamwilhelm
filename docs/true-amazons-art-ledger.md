# True Amazons: the depth pass (December 2026)

Branch `scrolly/true-amazons-depth`. The essay, the tags, the source ledger,
every control and the four key stages are untouched; this is drawing only.
The page's inline script still owns every game; the painted scenes read what
it decides (a class, a slider's value, a counter's text) and paint it.
Everything drawn on a canvas lives in `src/scripts/scroll-art/amazons/`
(`paint.ts` is the shared kit: palette, `live()` canvases, the bumper
readings, and one `serpent()` for every snake on the page) and is mounted by
`index.ts`. Each plate has its own component in
`src/components/scroll/amazons/`. Screens of each plate, before and after,
1440x900 and 390x844: `docs/screenshots/true-amazons-art/`.

One line per plate, in page order, with the commit that painted it.

## The plates

- [x] **The sticky blade** (`ScythianBlade.astro`, `scene-blade.ts`) — `2617da6`. A three-bladed socketed head standing on a sinew-bound shaft painted like an adder, over a patch of ground with its own shadow; it turns a little with the scroll, runs wet and drips into a pool in the venom steps, and crusts over in verdigris.
- [x] **The hero and the triad** (`HeroGround.astro`, `scene-hero.ts`) — `d8916d7`. A ground behind the title for each meaning of ἰός: arrows in flight over a far camp, a drop of venom blooming in still liquid, verdigris creeping in from the frame.
- [x] **The law** (`LawField.astro`, `LawGround.astro`, `scene-law.ts`) — `285bb39`. A painted steppe under a storm sky with moving grass, a mounted archer, an arrow that flies an arc, enemies who fall and stay down.
- [x] **The drift map** (`DriftMap.astro`, `scene-map.ts`) — `a0d3c3d`. The Black Sea in relief: hatched hills, soundings and a swell, the Thermodon, three ships under sail, the reeds and standing water of the Maeotis.
- [x] **The kurgan** (`Kurgan.astro`, `scene-kurgan.ts`) — `ac127f3`. The mound cut in section (turf, earth, a ring of stones, a log-roofed chamber, the woman with her bow, quiver, arrowheads and mirror) and the cemetery behind it lighting seventeen mounds in forty-six.
- [x] **The pot** (`Pot.astro`, `scene-pot.ts`) — `a8edcb5`. A bronze footed cauldron cut open at the side: the vipers coil, the blood is poured, the dung closes over and steams, the serum rises and turns.
- [x] **The interlinear line** (`SalvePlate.astro`, `scene-salve.ts`) — `fa7fa94`. A hand draws a bronze three-bladed arrowhead through a dish of salve when ἰούς or χρίεσθαι is lit.
- [x] **The bow and the belt** (`Bow.astro`, `bow.ts`, `scene-bow.ts`) — `a7c4188`. A composite bow with horn, sinew and grip, and the belt of gold plaques with the cup hanging from its clasp.
- [x] **Echidna** (`Echidna.astro`, `scene-echidna.ts`, `scene-echidna-fig.ts`) — `724f600`. The cave, the woman above and the coils below, the mares at the mouth.
- [x] **The hearth** (`Hearth.astro`, `scene-hearth.ts`) — `1da19f6`. A room: a stone hearth, a window for the day, the fire for the night, and the mother in the doorway with her shadow reaching the fire.
- [x] **The Medusa** (`Medusa.astro`, `Patient.astro`, `gorgon.ts`, `scene-gorgon.ts`) — `2bd2a6e`, second pass `173bdd2`, third pass `2f60f07` (skin instead of metal under the same two lights, human eyes, brows as hair, and heavy purple liner running down the cheeks). Started over, then redrawn at the owner's word ("feminine and beautiful, but terrifying"): a woman's head in the round with ears and a long neck, the face let sink into shadow so the pale eyes are the brightest thing on the plate, the engraved lines turning round the planes, every serpent a curving body, the patient one figure lying and sitting, the stone coming in from feet and head with grain and cracks. A frontal head built as a height field and lit tyrian from the left and verdigris from the right, engraved; serpents as bodies at three depths; the cut neck with a vessel from each side running to a glass vial; blood dripping to snakes on the ground; the patient on a table under a lamp, who goes to stone or sits up. The chosen side flares and the serpents go still.
- [x] **The portrait** (`Portrait.astro`, `hair.ts`, `scene-portrait.ts`) — `dbf99de`. The hair takes its purple only past the tick where the texts stop, and is drawn there as conjecture: hatched, then ghosted.
- [x] **The thesis builder** (`ThesisEmblems.astro`, `scene-thesis.ts`) — `6aa6b48`. The emblems of each tier assemble behind the sentence as it is checked.
- [x] **The motes and the ground** (`scene-ground.ts`) — `f51cc25`. Motes at three depths (near ones out of focus) that slide against the scroll and turn from bronze to verdigris down the page; a wash along the foot of the screen that takes the page's state.
- [x] **The source ledger** — `68ef72f`. Kept plain: the fine rule, and the blade in its final state above it.

## The bumpers

Each is a `<Bumper>` in the column and reports through `iw:bumper`; `paint.ts`
keeps the readings (`bump`, `move()`), and every move is finished a little
before the rest point.

- [x] **mounds** (small, into III): kurgans rise along the foot of the screen, and the plate's own mound comes up with it.
- [x] **venom** (big, into IV): the pinned arrowhead runs wet, and the ground and a share of the motes turn from arrow-bronze to venom-purple.
- [x] **hearth** (small, into VI): embers rise among the motes, and the room's fire is lit as the plate arrives.
- [x] **gorgon** (big, 120vh, into VII): the lights go down and the Gorgon's head rises out of the dark, eyes first, then the face, then the serpents; it is gone again as the step's own head arrives.
- [x] **violet** (small, into VIII): the motes take the hair's violet.
- [x] **choice** (big, into IX): ground and motes turn verdigris for the last step.

## Not done, or not as far as it should go

See the pull request's "Not done" section; the list is kept there so it is
read with the screenshots.

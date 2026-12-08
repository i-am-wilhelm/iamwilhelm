# The next four: illustration pass (December 2026)

The first eight are in main (`docs/first-eight-art-ledger.md`), and Before
and Behind after them (`docs/before-and-behind-art-ledger.md`). These are
the next four: the first two Mythmaking installments and the first two
Futurist ones. The copy, the sources and every control are untouched; this
is drawing only.

One commit per item; each line is ticked with its commit hash when the page
is done. An item that cannot be done well stays unticked with one line
saying why. An item may be re-anchored to a better line of the copy than
the one named here; say so on its line. A later session resumes from here.

Branches: `art/09-mimics-and-mythmakers`, `art/10-questions-wearing-teeth`,
`art/11-everyone-searchable`, `art/12-everyone-serialized`. All four are cut
from the commit that adds this file, so they can be worked side by side.
One PR and one preview per page. Each page's drawing lives in its own
folder under `src/scripts/scroll-art/`; the only shared files touched are
`constellation.ts` (a new figure, added in place) and the page's own line
in `scripts/reel-scrollies.mjs`.

## What the pass found

- **Mimics & Mythmakers** is an essay about the sea with no sea in it. The
  water column is a gradient and some drifting dots. Six named zones, the
  largest migration on Earth, three animals in four making their own
  light, a blood pit, a trench named for Hades: none of it is drawn. The
  column of text sits beside a third of a screen of empty water.
- **Questions Wearing Teeth** has every subject on stage and draws each one
  as a placeholder: triangle mountains, blur-blob clouds, a stick figure,
  masks that are ovals with dots, ribs that are grey arcs, a dog that is an
  outline of a llama, a black sun that is a black circle.
- **Everyone, Searchable** is nine chapters of small flat diagrams on
  paper: an eight-spoke star for the whole polyneural, a stack of labels
  for the stair, pictograms for the men with stones, a jug for Aquarius.
  The hero is type alone.
- **Everyone, Serialized** is the furthest along (a canvas per chapter) and
  the driest: every exhibit is a schematic. A heartbeat with no heart, a
  gait with no walker, a patent with no plate, a punch card with no
  machine, a polygraph that is a line chart.

## The bar

What the first eight and Before and Behind set, and what these must clear:

- A subject is drawn as the thing itself, with mass and light, from what
  it really looks like (the animal's real anatomy, the instrument's real
  parts, the star's real position). No pictograms, no stick figures, no
  blurred circles standing in for a thing.
- A drawing comes in with the line of copy it belongs to and stays. It is
  tied to the phrase (`phrase()` and `reach()` in the kit), never to a
  pixel offset.
- The art fills the screen the copy leaves empty, at 1440 and at 390. On a
  phone it goes behind the column under a veil or into a plate in a gap;
  it never sits on the words and never costs the words their contrast.
- Each page keeps its own idiom. The two Mythmaking pages are luminous
  line and mass on their own night. The two Futurist pages are plain and
  dry: printed matter, the engraved plate, the technical drawing, the
  evidence file. Nothing esoteric on a Futurist page.
- Nothing may stop a frame: `guardLoop`, clamped radii, `cache()` for what
  only changes with the scroll. A phone holds its frame rate.
- Reduced motion: nothing loops; every picture is drawn whole and redrawn
  on scroll or on a touched control.
- Every new drawing carries its sentence for the plain-text twin
  (`data-twin`, or the aria-label of a `role="img"` figure).
- Bumpers (`docs/scrolly-standards.md`): each page is fitted with them
  where its art now makes a move.
- Before and after at every scroll mark, 390x844 and 1440x900, in
  `docs/screenshots/next-four-art/<nn-slug>/`. Share card and reel reshot.

## 9. Mimics & Mythmakers (`art/09-mimics-and-mythmakers`)

Drawing in `src/scripts/scroll-art/sea/`. The fixed `#sea` canvas becomes
the whole water column, surface to trench and back.

- [x] The surface from above, for the opening: swell lines running to a horizon, a glitter path under the sun, the meme cards riding the swell as flotsam with their reflections. (304a382)
- [x] Echo and Narcissus at "She repeats. He stares. Neither one ever goes in.": the boy bent to the water with the kit narcissus at the bank and his face lit from below like a screen; Echo on the slope behind him thinning to contour lines until only rings of sound are left. (edfbae1)
- [x] The puzzle box at the over-imitation paragraph: the clear box, the bolt, the stick, a chimpanzee's hand going straight to the treat and a child's hand tapping the lid first. (b42ecc0)
- [x] Going under at "So go in.": the waterline passes up the screen, the surface is seen from below as Snell's window, a net of caustics on the first metres, the plume of bubbles from the entry. (92fef32)
- [x] The sunlight zone: shafts of light with real falloff, plankton, and a shoal that turns as one fish (every fish copying its neighbour). (cdde4a3)
- [x] The mimic octopus (*Thaumoctopus mimicus*) at "This is where the mimic lives": it passes through its three impressions, lionfish, sea snake, flatfish, and at "He made the costume himself" it lets them go and is an octopus. (8029de3)
- [x] The twilight zone, the largest migration on Earth: a scattering layer of lanternfish, krill and squid rising past the reader as the paragraph arrives and sinking again before the next, photophores along their bellies. (516143f)
- [x] The swappers at "He hands your reflection back with a few edits": hatchetfish, whose flanks really are mirrors, turning to show the reader's own light back a little wrong. (a0453ef)
- [x] The midnight zone lit only by its animals: an anglerfish and her lure, a comb jelly with its rows of cilia, an Atolla jelly's alarm ring, a dragonfish with its red lamp, a vampire squid. The reader's tap now throws enough light to show the outline of whatever is near it. (8cdd116)
- [x] The diver: one small figure on a shot line with a lamp, who goes down the edge of the page with the reader, turns at the bottom and comes back up, and who is in the yo-yo profile figure too. (0abf09c)
- [x] The men with no close friends: the two dot grids become a shoal, three fish and then fifteen swimming apart from it. (bd6f304)
- [x] The abyss: the plain itself (sea pens, a tripod fish standing on its fins, brittle stars), and a whale fall for the family line, a great skeleton with a town living on it. (b5f14f2)
- [x] Odysseus at the pit at "She drinks. Then she knows him. Then she speaks.": the trench cut in the ground, the dark pooled in it, the shades crowding, the mother kneeling. (3a2eae4)
- [x] The hadal zone: the trench walls closing in from both edges, a hadal snailfish, amphipods, and the three who went down as three things left on the bottom (a lyre, a lion skin and club, an oar). (0e80d40)
- [x] Challenger Deep at "The bottom.": the bathyscaphe *Trieste* on the silt with her lamp, the cloud she raised still hanging. (a375acd)
- [x] The two mirrors at "The leader and the mimic both carry a mirror": one turned on the reader, one turned on the world. (8a9cba0)
- [x] The ascent, Plato's cave at "watching shadows thrown by things carried along behind them": the chained row, the fire, the parapet, the carried shapes and their shadows; at "we put the cave in your pocket" the wall they face is a lit screen. (bd2acdd)
- [x] The surface from below at dawn, then through it: Snell's window going gold, the head breaking the surface, the sun on the horizon, and the Twins (Gemini, the page's sign, from real positions) going out in the light. (83adf21)
- [x] Bumpers: going under, the last of the sun, the bottom, breaking the surface. (86614fb)
- [x] Twin sentences, reduced motion, phone frame rate, share card, reel, before and after. (a102d44, 8e9bdf7)

## 10. Questions Wearing Teeth (`art/10-questions-wearing-teeth`)

Drawing in `src/scripts/scroll-art/teeth/`. The fixed `#world` canvas
keeps its staging and every control; what stands on the stage is redrawn.

- [x] The mountain: a massif with ridges, strata, a snow line with couloirs, a tree line, scree, and far ranges in aerial perspective. A switchback trail with cairns, and the pyramid's five levels set on it as survey stakes. (21e953d)
- [x] The sky of the climb: cumulus with lit tops and shaded bases, a sun with a corona, choughs with a wingbeat. (a3001a7)
- [x] The climber: a body with weight, a pack, a pole, bent into the slope, breath showing in the thin air; an upright figure at the top. (a4d0b47)
- [x] The plunge at "Then the ground goes.": a cornice breaks, the figure falls with the rope trailing, and the mountain turns about him (vertere). The birds fold into bats as the sky closes. (e7affdb)
- [x] The ceiling: the horizon closing as rock, stalactites with wet light and a drip, bats hanging and flitting, the pairs of eyes each given the hint of a head. (cc7f1ca)
- [x] The lamp: a clay lamp with the kit flame, its light falling off across real rock. At Psyche's paragraph, in the lamp's circle: the sleeper, the wing, the drop of oil about to fall. (1080d41)
- [x] The lintel: dressed stone, the inscription cut into it letter by letter and lit raking from the lamp. (bb77636)
- [x] Room I, the masks (*prosōpon*): carved faces with brows, eye holes, mouths and cords, each a different one (work, father, wanted, fine), turning to keep their eyes on the lamp. When the room is answered they drop their eyes. (6c1be58)
- [x] Room II, the whale (*kētos*): ribs with a spine, sinew and baleen overhead; the huge thing on the far wall is the reader's own shadow, thrown by the lamp, breathing. (6cce87d)
- [x] Room III, the gap (*chaos*): a real edge and a real depth, strata going down out of the light, something falling a long way, stars in it. (988a4d9)
- [x] The others: the lame man and his donkey under the load, the dead man in the river with the ferry behind him, the old women at the loom. The two honey cakes and two coins in the walker's hands. A lantern stays where each light is left. (326cbbe)
- [x] The dog: a hound with anatomy and three heads that are three animals (one pressing down, one chewing, one sneering), snakes in the mane, a serpent for a tail, a chain. He wags at the way in and bares his teeth at the way out, and each of the three controls quiets its own head. (8fcf7f5)
- [x] The black sun (*sol niger*): a disc with a corona and filaments, eclipse light on the floor. Beside the neuroscience, a head in profile with the belt of the cingulate drawn round the middle of the brain, cinching on the press and hold. (cc62cac)
- [x] The return: the ceiling peels, the bats open into birds, and under the ridge the night boat with its twelve gates and the serpent after it; the scarab rolls the sun over the hill. (3c9dbc8)
- [x] One mountain at "The mountain and the cave were one mountain the whole time": the massif in section, the rooms inside it, the line travelled drawn through both. (87934d8)
- [x] The summit: the gold coming over everything, and Capricornus (the page's sign, already in the kit) going out in the dawn. (fe57e01)
- [x] Bumpers: the fall, the lintel, the dog, the lift. (caf7ff2)
- [x] Twin sentences, reduced motion, phone frame rate, share card, reel, before and after. (e2010b8)

## 11. Everyone, Searchable (`art/11-everyone-searchable`)

Drawing in `src/scripts/scroll-art/index/`. Plain and dry: ink on the
page's paper, black with the one red, hatching and halftone. The teal
belongs to the flood.

- [x] The hero: the index itself, a wall of card-catalogue drawers in perspective behind the title, one drawer pulled, the reader's card standing up in it. (456f651)
- [x] Chapter I, the rows of the search: each row is the thing it names (a message bubble, an envelope, a photograph with its pin, a television, a waveform, a map), and the redaction lifts off it as the search runs. (eab9bca)
- [x] Chapter II, the polyneural: the eight-spoke star becomes the graph it describes, the reader in the middle of hundreds of people, the edges weighted by how often, the clusters named by the copy, a clock face for "at what hour". (cd399a6)
- [x] Chapter III, "a blackout curtain. It was sheer the whole time": a curtain drawn as cloth that goes sheer as the reader scrolls, the machinery standing behind it. (3c9599f)
- [x] Chapter III, the glasses: a street of passers-by seen through a pair of camera glasses, a box on each face, a name and an address on each box. (3c9599f)
- [x] Chapter IV, the searcher: the stack of labels becomes a stair in section going down into the house, one motive a tread, a figure going down it by the light of a phone, the wish at the bottom. (8f70eff)
- [x] Chapter V, the genie: a lamp and what comes out of it, small questions going in and the same shapes coming out the size of the page. The literacy dots become a crowd of heads. (1e31a4d)
- [x] Chapter VI, reveal day: the file as an object (a folder with its tie, typed sheets, a clip, a photograph, the stamp), and behind it the shelves of the archive running out of sight. (e238d58)
- [x] Chapter VII, who comes through: a figure in each quarter of the chart, each with the mirror the copy gives them; off the chart, the one behind a wall. (b54c7c1)
- [x] Chapter VIII, John 8: robed men with stones, the eldest first, each letting his stone fall and walking off as the reader scrolls; a hand writing in the dust; the stones left lying. (94c1521)
- [x] The moves, at Bentham: the Panopticon in plan, the ring of cells and the tower and its sightlines, then the same plan with the sightlines running both ways. (42105ba)
- [x] Chapter IX: the vessel as a vessel (a hydria with its meander and its three handles) on the bearer's shoulder, and Aquarius from real positions; at "Meet your neighbors now" a street with its windows lit. (a822985)
- [x] The coda, the flood: a water surface rising with light in it, index cards and typed sheets afloat, the ink and the redaction bars washing out of them. (acacd12)
- [x] Bumpers: the curtain, the stair, the stones, the flood. (7c61558)
- [x] Twin sentences, reduced motion, phone frame rate, share card, reel, before and after. (734ce7d)

## 12. Everyone, Serialized (`art/12-everyone-serialized`)

Drawing in `src/scripts/scroll-art/serial/`. Plain and dry: the engraved
plate and the instrument drawing, on the page's ECG paper by day and its
black by depth. Every exhibit keeps what it shows and gains the thing it
is about.

- [x] The hero: the heart the trace comes from, drawn as an anatomical plate with its leads, beating on the trace; the barcode still prints from it. (01a0e70)
- [x] Chapter I, the three signatures, each beside its source: the heart, a walker in chronophotograph (a Marey sequence, the joints leaving the gait trace), and a body's shadow in a radio wave. (98fb367)
- [x] Chapter II, the room: a cutaway with its furniture and its wall, the access point, the waves bending round a person sitting still, the heartbeat lifted out of them. The Jetson laser on its own long sightline, 200 metres to a shirt. (c7bece1)
- [x] Chapter III, one signal, two jobs: a street in elevation with lit windows, and where the beam passes, the people in it as radar returns, through the walls. (30adb53)
- [x] Chapter IV, the patent: a true patent plate (sheet number, FIG. 1, numbered lead lines, hatching) of a body, a sensor, a server and the coin. (e4941ba)
- [x] Chapter IV, the scan: a queue at an orb, an eye held to it, the iris unrolled into its code; the twelve million as a field of heads. (82017f9)
- [x] Chapter V, smart dust: one mote in cutaway at a cubic millimetre (solar cell, corner-cube reflector, sensor, battery) beside a fingertip's ridges for scale; the cloud of them round a breathing figure. (38a163f)
- [x] Chapter VI, the method: the Hollerith card as printed, and the machine that reads it (the pin press, the dial counters, the sorting box), a card dropping to its bin for each field punched. (31d1591)
- [x] Chapter VI, the loop: the apparatus (a lever, a hopper, a counter) round the figure, a reading going round faster each time. (3f0d41a)
- [x] Chapter VII, the missing because: a polygraph with its pens on moving paper, the cuff and the chest tube; the five possible reasons each a small drawing (the stairs, the coffee, the kiss, the grief, the fear). (38bfa51)
- [x] Chapter VII, charged first: the curve with people standing under it, the ones in the tails drawn as who they are. (ccaebb8)
- [x] Chapter VIII, the hope: serialized as one thread run through four desks; attested as four separate seals with nothing between them. (3118fb9)
- [x] Chapter IX, the colour of their eyes: the code ring turns back into an eye (lid, lashes, the light in it), and each of the nine irises is drawn with its own crypts and collarette. (7258678)
- [x] The coda eye. (38ab96e)
- [x] Bumpers: each level down, and the way back up to the hope. (b25767f)
- [x] Twin sentences, reduced motion, phone frame rate, share card, reel, before and after. (61bd850)

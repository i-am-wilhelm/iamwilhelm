# Handoff: the Seen seven, brought to the current standard (2026-12-13)

You are working in the iamwilhelm.com repo (`i-am-wilhelm/iamwilhelm`). Seven Seen pieces missed the December refresh cycle. Bring each one up to the standard the rest of the Gallery now holds: the current shell, type that reads, bumpers, and an illustration pass that draws each subject as the thing itself.

First, save this prompt in the repo as `_incoming/handoff-2026-12-13-seen-seven/HANDOFF.md` on the first branch you open, so later sessions can resume from it. Remove that folder in the last PR.

## The seven, in order of need

| No. | Piece | Slug | How it is built |
| --- | --- | --- | --- |
| 5 | Root Rectangles in Desmos | `root-rectangles-in-desmos` | mounted whole from `_incoming/art-scrollies/` by `src/lib/seen.ts` |
| 6 | The Paranoiac-Critical Method, Applied | `the-paranoiac-critical-method-applied` | mounted whole |
| 2 | Varo's Workshop | `varos-workshop` | an Astro page, `src/pages/gallery/varos-workshop.astro` (Poem layout) |
| 14 | Living Vanitas | `living-vanitas` | mounted whole |
| 12 | Redon's Turn | `redons-turn` | mounted whole |
| 15 | The Mask Is the Method | `the-mask-is-the-method` | mounted whole |
| 7 | Blake Wrote It Backwards | `blake-wrote-it-backwards` | mounted whole |

## Read before you draw anything

1. `docs/scrolly-standards.md`, all of it: bumpers, the pager and key stages, the card parking 34 px under a pinned graphic, `overflow-x: clip`, type that reads, the share image, the reel, the plain-text twin, the shared foot, the breadcrumb exit.
2. `docs/next-four-art-ledger.md`, the section "The bar". It applies here in full.
3. `docs/seen-art-ledger.md`. It records the one Seen page that has had its pass, How to Throw a Flame Twenty Miles (No. 13). That page is your reference for everything: how the references are gathered and cited before drawing, how new drawing lives in `src/seen-art/<slug>/` and is set into the page by `FIXES` while the approved source ships byte for byte, how bumpers go in, how the finish item closes the page.
4. The head comment of `src/lib/seen.ts` and `src/config/seen.ts`, `src/config/scroll-kit.ts` (`KEYS`).
5. Mike's vault. Open the iamwilhelm folder and read "Seen Gallery Audit: Where the Graphics Go Next" plus any design-language or standards notes dated December 2026. This handoff was written from the repo and from Mike's standing rules; the vault could not be opened when it was written. Where a vault note is newer or more specific than a line here, follow the vault note and say so on the item's ledger line.

## Mike's standing rules (they apply to every item below)

- **No thin lines in type.** No face with thin strokes at any size, on any ground, including white on black.
- **Motion is true sine math.** Anything that breathes, sways, flickers, ripples or oscillates is computed per frame from the clock with `Math.sin` (sums of sines for natural motion). CSS keyframes and eased approximations fall short of the standard. Under reduced motion nothing loops and every picture is drawn whole.
- **Bumpers in every piece**, designed in with the art, per the standards doc.
- **Luxury-smooth scroll.** Every animation reads at any scroll speed, forwards and backwards. A held key crosses a screen in about a second.
- **Keys chosen per piece.** Give Left, Right and Enter to an animation where it earns them.
- **Each piece outdoes its last showing.** The bar for "worthy of the museum" is Pharmakon, The Dual Thing and the No. 13 pass.
- **The share image is the piece itself**, rendered from the page (`npm run og:scrollies`).
- **The copy is closed.** No changes to copy, facts, credit lines, existing sources, the making-of line, existing controls or their key stages. Add no biblical framing or scripture anywhere. The `FIXES` already in place for No. 6 (the monthly-column wording) stay.
- **Rights.** Everything is drawn in code. Works in copyright are described and linked, never redrawn: Varo's paintings, the Polish poster designers, Olbiński, Cold War Steve, Cartier-Bresson, Orozco. Draw in the manner the copy describes, from the copy's own words. Philipon, Goya, Redon, Blake, Claesz, Heda and de Gheyn are in the public domain and may be drawn after.
- **Math-art references on hand** (PolyNeural, "Math-Art Visual Style"): the Desmos graph-art look, plasma and aurora math, matrix-flow phase portraits, the flux field, the Newton fractal. Use them where a piece's own idiom calls for them. Root Rectangles is the natural home of the Desmos look.

## What was found (checked against main on Dec 13)

All seven share three faults:

- **No bumpers.** None of the seven has one.
- **Thin display type.** Every title, pull quote and verse is set in Cormorant Garamond 400, in the DOM and in the canvases (`ctx.font`).
- **`overflow-x: hidden` on the body.** The standard is `clip` on `html` and `body`. `hidden` turns the body into a scroll box.

Piece by piece:

| Piece | Seen on the page | Found in the code |
| --- | --- | --- |
| Root Rectangles in Desmos | Oldest shell: no series number, no byline, no sources list, no exhibit mode, old footer. The diagrams suit the subject; the vase and the sunflower are the only moments with mass. | 4 scenes, 19 cards, no control of any kind, no key stage, no twin sentence or aria label on any canvas. Light page (`#f3efe4`), gold `#8a6a1f`. On a phone the vase is taller than its stage and its foot is cut. |
| The Paranoiac-Critical Method, Applied | Same old shell. The stapler is flat grey blocks; the desk-objects grid is thin outline icons on an empty screen. The finished double image is the one strong plate. | 4 scenes, 18 cards, no control, no key stage, no twin sentences. Dark page (`#0f0c0a`), gold. Seven copy `FIXES` already applied. |
| Varo's Workshop | Newer footer and byline. The figure is a rounded blob with two dots, far from the heart-shaped face and enormous eyes the copy describes. | An Astro page, so its canvases are edited in place. 4 scenes, five twin sentences, no sources list, no exhibit mode, no control. The dissolve runs head-down into gold squares; the copy says hair becomes wallpaper and cloak becomes floor. |
| Living Vanitas | Has sliders, sources and exhibit mode. The skull is simple and the objects sit small in a mostly dark screen. | 5 scenes, a slider and a key stage in each. Every drawing is confined by one function, `zone()`, with `area()` under it. No `data-twin` (ten aria labels). |
| Redon's Turn | Same build as Vanitas. The drawing sits in a small box using well under half the screen. | Same `zone()` confinement. 5 sliders, 5 key stages. |
| The Mask Is the Method | Same again: good drawings in a small card, with empty screen around them. | Same `zone()` and `area()`. 4 sliders and a switch row, 5 key stages. |
| Blake Wrote It Backwards | The strongest of the seven. It needs bumpers and the type fix. | 5 scenes, one key stage (the palette). On a phone the lower two of the four colorings in scene IV fade out of the stage. |

## The work

One branch, one PR and one deploy preview per step below. Wait for Mike's go before merging each. Add a section per page to `docs/seen-art-ledger.md` before you draw: the references gathered (with sources), then the items as checkboxes. One commit per item, ticked with its hash. An item that cannot be done well stays unticked with one line saying why. Re-anchor an item to a better line of the copy where that reads better, and say so on its line.

### Step 1. The series shell, type, and Blake (`seen/seven-shell`)

Quick, series-wide, and it finishes Blake.

- **Type.** Check what No. 13 does today. If it already carries a sturdy display face, the seven follow it. If it still sets Cormorant Garamond 400, settle the face once for the whole Seen series: measure the thinnest stroke at the smallest size the face is set (the 21 px italic verses on a phone) and choose between a heavier Cormorant cut that clears 1.5 device pixels and the sturdy Bodoni Moda at 520 or more. Put a side-by-side of the two in the PR for Mike to choose. Apply it in the DOM and in every canvas, through `FACES` and `FIXES` for the mounted pages and in place for Varo.
- **Overflow.** `html` and `body` to `overflow-x: clip` on all seven. At 390 wide, `window.innerWidth` is 390.
- **Shell parity for No. 5, No. 6 and No. 2.** Diff the built shell of each against No. 13 and close every gap: "Seen · No. N" in the eyebrow, the byline, exhibit mode (larger type, no outbound links, the self-running tour when idle), the current foot with its share row, newsletter field and plain-text link, the breadcrumb chip.
- **Sources lists for No. 5, No. 6 and No. 2.** These three make claims and cite nothing. Gather a source for each claim already in the copy (Hambidge's own books for the root rectangles and the vase chapters; Dalí's writings for the method and the "fury of precision" phrase; a museum or catalogue source for Varo's life, the five hundred works and 1963). Set the list in the "On the record" form the later pages use. Put the full list in the PR for Mike's approval. Where a claim cannot be sourced, flag it in the PR and leave the copy alone.
- **Twin sentences.** Every canvas and stage on all seven gets its sentence for the plain-text twin.
- **Blake's bumpers.** Big `the-bite` before II (the wax walls go up and the acid pours; the copper around the letters starts to fall away). Big `the-pull` before III (the plate slides under the roller). Small before IV. Big `fourfold` before V (the workshop gives way to the four grades of sight). Drive each from `iw:bumper`; each must read at any `p` and be finished at `p = 1`.
- **Blake at 390.** All four colorings in scene IV sit fully inside the stage.
- Blake's drawings are otherwise left as they are.

### Step 2. Root Rectangles in Desmos, No. 5 (`art/seen-05-root-rectangles`)

Idiom: a Desmos viewport. Pale graph-paper grid, numbered axes, thin coloured strokes, hatched inequality fills, the draggable-point circles left visible, the equation list on screen beside the picture, shapes arriving one function at a time with the scroll. The page already says "the list on the left is the entire file"; make that list real and live in every scene.

- I, the swing. The square, its diagonal and the compass arc built function by function, the list growing with it. Give the reader the swing: a point on the diagonal they drag, with Left and Right stepping root-one to root-five (a new key stage).
- II, the amphora. At "That is a pelike", the vase becomes the object: a turned clay body with mass, a lit shoulder, glaze and shadow, standing on the armature that made it, the six coordinates still pinned to its profile. It fits whole at 390.
- III, the armature. At "Watch three figures find the eyes", three drawn figures with weight take their places on the eyes, and the Baroque and sinister diagonals are felt in how they lean.
- IV, growth. A full sunflower head with mass: the seed disc built seed by seed at 137.5 degrees and the square root of its number, ray florets around it, the counted spirals lighting in turn. At "The same arithmetic grows a sunflower and fills a vase", the vase and the head stand together.
- Bumpers: big `stand-it-up` before II (the root-two rectangle turns upright), small before III (it lies back down), big `growth` before IV (the grid gives way to the seed head).
- Finish, as No. 13's last item: twin sentences, reduced motion, phone frame rate, exhibit mode, share card, reel, before and after at every scroll mark in `docs/screenshots/seen-art/05-root-rectangles-in-desmos/`.

### Step 3. The Paranoiac-Critical Method, Applied, No. 6 (`art/seen-06-paranoiac`)

Idiom: one desk under one lamp, on the page's own night, gold for the second reading.

- I, the object. A real desk stapler: pressed-steel arm, chrome magazine, anvil plate, hinge pin, spring, rubber foot, lit from a desk lamp with a cast shadow. At "a hinge with two arms is a jaw" it opens.
- II, the chain. The jaw becomes a Nile crocodile drawn from its anatomy (the raised eye and nostril, the scutes along the back, the teeth that show when the mouth is shut), long and low on the desk edge as on a bank. The staple stands up as a tiny Π, becomes a doorway, a row becomes a colonnade, the colonnade takes a roof. *Religare* is lettered in the sturdy face as the chain closes.
- III, the image. The finished double image keeps its drawing and takes the whole screen. Give the reader the turn between the two readings: Left and Right move from stapler to temple-in-the-mouth and back, with neither reading losing (a new key stage).
- IV, the method. The desk-objects grid becomes a drawn desk: each object with mass and a shadow, each caught partway into its second reading, so "The desk is a zoo and a city" is on the screen when the line arrives.
- Bumpers: big `the-jaw` before II, big `both-at-once` before III, small before IV.
- Finish as above, in `docs/screenshots/seen-art/06-the-paranoiac-critical-method-applied/`.

### Step 4. Varo's Workshop, No. 2 (`art/seen-02-varos-workshop`)

Idiom: the room as it is, one vanishing point, candle gold on warm night. Draw from the copy's description and in no case after a specific Varo painting.

- II, the figure. Redraw her from the copy: a narrow, El Greco-tall figure, a heart-shaped face, enormous almond eyes, a fine nose, long hands, hair and cloak with their own lines, seated at the desk, rim-lit by the candle. Her shadow is the one thing that moves freely: it sways on sine math as the flame does.
- I, the room. The room keeps arriving from one dot. Give the floor, the arched window and the moon depth: tile bevels, the window's reveal, moonlight laid across the boards.
- III, the impossible work. Her hands work: the thread of starlight comes in through the window, passes through her fingers onto the spool, and re-weaves the floor. Give the reader the spool (Left and Right wind and unwind the thread) if it reads well.
- IV, dissolution. Match the copy: hair becomes the wall's pattern, the cloak becomes the checkerboard, the face goes last. The candle stays lit.
- Bumpers: big `the-candle` before II (the wick catches and the room warms), small before III, big `dissolution` before IV.
- Shell items from Step 1 are already in. Finish as above, in `docs/screenshots/seen-art/02-varos-workshop/`.

### Step 5. Living Vanitas, No. 14 (`art/seen-14-living-vanitas`)

Idiom: a Dutch still life, one high window to the left, objects with weight on a dark table. Start by opening up `zone()` and `area()` so the picture fills the stage at 1440 and at 390; the readouts and the control bar keep their places.

- I, the window. A skull with real anatomy (orbits, nasal aperture, zygomatic arch, teeth, mandible, sutures) resting on a book, shaded by Lambert's cosine from the window slider as now, large enough to read every plane turning.
- II, the bubble. The bubble large over the skull, its thin-film colours banded by thickness, draining to black at the crown before it goes.
- III, the glass. The hourglass and the flame as objects: turned wood and blown glass, sand in a real stream and cone, the wick guttering to a drawn thread of smoke.
- IV, the edge. The table edge toward the reader, with the plate, the knife and the lemon peel spiral hanging over it, each casting on the cloth.
- V, the table. The whole table composed and filling the screen: skull on book, bubble, hourglass, tipped glass, coins, peel. The swap slider trades each for its modern object drawn with the same weight: the phone at 3%, the notification, the charging cable in its catenary.
- Bumpers: small between the single-object scenes where the table carries over, big `the-edge` before IV (the view drops to the table's front), big `the-table-set` before V.
- Finish as above, in `docs/screenshots/seen-art/14-living-vanitas/`.

### Step 6. Redon's Turn, No. 12 (`art/seen-12-redons-turn`)

Idiom: charcoal on toothed paper, then pastel. Open up `zone()` so the sheet is the screen.

- I, the black. The paper's tooth across the whole stage, the charcoal stroke catching peaks and then valleys with the pressure slider. The grinning spider drawn large, after Redon.
- II, the light. The eye-balloon over dark water with its gondola, after the 1882 print, the glow around it following the bell curve from the slider, light made by bare paper.
- III, the turn. The same drawing full-screen as each gray gives way to the hue it stood for.
- IV, the flowers. A bouquet in its vase, tall in the stage, petals from the rose curve the slider sets, opposite colours laid side by side.
- V, what he kept. The bouquet with its darks, then without, filling the screen so the flattening is felt.
- Bumpers: big `the-turn` before III (the first dust of colour lands on the black), small before IV, big `what-he-kept` before V.
- Finish as above, in `docs/screenshots/seen-art/12-redons-turn/`.

### Step 7. The Mask Is the Method, No. 15 (`art/seen-15-the-mask-is-the-method`)

Idiom: the printed sheet, the poster wall, the film strip. The tone stays apolitical. Open up `zone()` and `area()`.

- I, the line. Philipon's four heads large on one sheet, in lithographic crayon, the morph slider walking king to pear.
- II, the mask. Masked figures in costume after Caprichos plate 6, in aquatint tone, the caption lettered under them.
- III, the swap. A poster on a street wall, original to this page, drawn in gouache flats; the swap slider trades one thing at a time.
- IV, the cut. The blank face on a strip of film beside each ground the switches choose.
- V, the gap. The chart at full width, its two curves drawn as the sketch the copy says they are.
- Bumpers: big `warsaw` before III (the sheet becomes a street), small before IV, big `the-gap` before V.
- Finish as above, in `docs/screenshots/seen-art/15-the-mask-is-the-method/`.

## Every page, before its PR opens

- The picture fills the screen the copy leaves empty at 1440 x 900 and at 390 x 844. On a phone the art sits behind the column under a veil or in a plate in a gap, and the words keep their contrast.
- Cards park 34 px under the pinned graphic on a press of the down button.
- `guardLoop`, clamped radii and `cache()`; a phone holds its frame rate.
- Exhibit mode runs every new drawing and the idle tour passes through the bumpers cleanly.
- New controls carry a role and a key stage in `KEYS`; existing key stages still work.
- The pager's corner (60 x 120 px, bottom right on a phone) is clear.
- `npm run og:scrollies` and `npm run reel -- <slug>` reshot. The share image is the page's strongest new plate (`data-og-frame`).
- Tests and the link checker pass; the build stops on nothing.
- The PR body lists what changed, shows before and after pairs, and names anything left unticked and why.

## Out of scope

The other Seen pages, the Gallery layout, the homepage, pricing, and all copy. When the seventh PR is merged, remove `_incoming/handoff-2026-12-13-seen-seven/` and send Mike the list of seven preview links with their ledger sections.
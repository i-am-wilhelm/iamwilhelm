# Seen: illustration passes (December 2026)

Mike's audit of the Seen gallery (all fifteen pieces, No. 1 to 15, in his
doc "Seen Gallery Audit: Where the Graphics Go Next") set the order for the
series' first illustration pass. Each Seen page is mounted whole from its
approved source file (`src/lib/seen.ts`), and the file ships as delivered:
new drawing lives in `src/seen-art/<slug>/` and is set into the page by its
`FIXES`, as The Loud Sky's bumpers are. The copy, the sources, every control
and its key stage are untouched; this is drawing only.

One commit per item; each line is ticked with its commit hash when the page
is done. An item that cannot be done well stays unticked with one line
saying why. An item may be re-anchored to a better line of the copy than
the one named here; say so on its line. A later session resumes from here,
and later Seen passes add their sections to this ledger. One PR and one
preview per page; wait for Mike's go before merging.

## What the pass found

- **How to Throw a Flame Twenty Miles** (No. 13) has five strong physics
  scenes and never draws its subjects. The tower on the horizon scene is a
  grey block on a cliff line, the lens appears only in cross-section, each
  ship is a single glyph, and the river mouth the copy names is absent. The
  page ends on the Cape Mendocino lens in Astoria, an object the reader can
  go and see, and never shows it. Mike sent the piece to the Columbia River
  Maritime Museum and the Lewis and Clark Interpretive Center on Nov 10, so
  it goes first.

## The bar

The bar is the one in `docs/next-four-art-ledger.md` ("The bar"), in full:
the thing itself with mass and light, tied to its phrase, filling the empty
screen at 1440 and at 390, behind a veil or in a plate on a phone,
`guardLoop`-safe, reduced motion, twin sentences, bumpers, and before and
after at every scroll mark. A Seen page adds one thing: its exhibit mode
(`.exhibit`, larger type, a self-running tour when idle) is what a museum
screen would run, so every new drawing is checked in it.

## 13. How to Throw a Flame Twenty Miles (`art/seen-13-how-to-throw-a-flame`)

Drawing in `src/seen-art/how-to-throw-a-flame-twenty-miles/`, set into the
page by its `FIXES` in `src/lib/seen.ts`. The approved source
(`_incoming/art-scrollies/how-to-throw-a-flame-twenty-miles.html`) ships
byte for byte. The idiom stays: navy blueprint grid, engraved-plate line,
the page's lamp gold and glass blue, brass for the frames. The diagrams stay
and keep doing their work; the real objects come in beside them, or under
them as the scene the diagram sits on.

References, gathered before drawing:

- The Cape Mendocino lens: a sixteen-sided first-order lens by L. Sautter,
  Paris, 1867, lit 1 December 1868, one white flash every 30 seconds;
  sixteen bull's-eye panels on the drum with prism rings above and below
  (U.S. Lighthouse Society, "The Inalienable Lighthouse Lens of Ferndale,
  California", uslhs.org/node/4322; U.S. Coast Guard History, "Cape
  Mendocino Light"; North Coast Journal, "Seeing the Cape Mendocino
  Light"; the page's own sources for its move to Astoria). Its tower:
  sixteen-sided, pyramidal, cast iron, about 13 m, on a bluff that puts the
  lamp 129 m above the sea.
- Cape Disappointment Light: a conical brick tower, 16 m (53 ft), white,
  tapering from 4.4 m to 3.2 m, with the black band added in 1930 to tell it
  from North Head by day, a black lantern, on a wooded cliff (focal plane
  about 67 m) (Wikipedia, "Cape Disappointment Light"; SAH Archipedia; the
  1909 U.S. Lighthouse Service inventory at uslhs.org).
- North Head Light: a white conical tower, 20 m (65 ft), brick on a
  sandstone base, about 3 km north of Cape Disappointment (focal plane
  about 59 m); its first lens was Cape Disappointment's first-order lens,
  now at the Lewis and Clark Interpretive Center (Wikipedia, "North Head
  Light"; Washington State Parks, North Head Lighthouse leaflet).
- Fresnel's Cordouan lens, 1823: an octagonal drum of eight square stepped
  (annular) lenses round the lamp; above them eight small lenses that send
  the upper rays to mirrors aimed at the horizon; below, rings of metal
  mirrors, 128 in four tiers; the whole turning (Phare de Cordouan,
  cordouan.culture.gouv.fr, "Cordouan's first lens"; Wikipedia, "Fresnel
  lens"). The tower: the Renaissance stone tower on its reef, the round
  platform, the king's apartment and chapel in tiers, Teulère's tall cone
  of 1788 above them.
- Lightship *Columbia* (WLV-604): bright red hull with COLUMBIA in white
  block letters, buff masts and superstructure, the foremast carrying the
  lens lantern, twin diaphone fog signals; moored at the Columbia River
  Maritime Museum since 1980 (NRHP nomination 89002463; Wikipedia, "United
  States lightship Columbia").

Items:

- [x] The lens, at the hero. The Cape Mendocino first-order lens as an object: brass frame, the sixteen bull's-eye panels of its drum, the prism rings above and below, the lamp inside, the drum turning so each panel throws its beam in turn. The hero's existing beam comes out of it. (4e43ac4)
- [x] Part I, the flame. The bare lamp drawn as a real lamp at the focal point, and the ship as a drawn vessel with mass and a lit window or two, moved by the existing ship slider. The inverse-square grid stays. The same lamp stands at the focus in Parts II and III, the same schooner sails in IV and V. (f24fe47)
- [x] Part II, the bend. Beside the solid-lens diagram, the solid lens as an object: a thick boulder of glass in its mount, showing the bulk the copy talks about. The lamp slider drives the diagram as now. Drawn under the diagram, cut on its plane, rather than beside it, so the rays pass through the glass they describe; at "a boulder of glass" a keeper stands beside it for scale. (6bdae5d)
- [x] Part III, the rings. Beside the ring diagram, Fresnel's 1823 Cordouan lens in its frame, its panels catching the lamp, kept in step with the ring slider where that reads well. It takes the solid lens's place at its own line, "at Cordouan in France". (c3f3377)
- [x] Part IV, the reach. The mouth of the Columbia as the scene the horizon diagram sits on: Cape Disappointment's tower on its cliff, North Head to the north, the bar breaking between them. At "Height cannot see around a headland" a ship coming from the north loses the Cape Disappointment light behind the head, and North Head's light comes on. The lamp-height slider raises the drawn lamp along with the diagram's. (302b0c9)
- [x] Part V, the signatures. At night, each light flashes from its own drawn tower at the center of the beam diagram (Cape Disappointment, North Head, Cordouan, Cape Mendocino), switched by the existing light buttons. The flash timing stays as the page has it. (f9c4103)
- [x] The close. At "It stands in Astoria now" the Cape Mendocino lens returns large and lit, turning on its thirty-second flash. (82f7061)
- [x] See the real thing. A small engraved plate beside each entry of the end list: the Cape Mendocino lens, the first-order lens of Cape Disappointment and North Head, the two lights, the lightship *Columbia*. (b4fdd82)
- [x] Bumpers: big `into-the-lens` before Part II (the lamp lights, the drum turns); small between Part II and Part III; big `up-the-tower` before Part IV (the view rises from sea level to the lamp's height); big `nightfall` before Part V. (3942b2b)
- [x] Finish: twin sentences, reduced motion, phone frame rate, exhibit mode, share card, reel, before and after at every scroll mark (`docs/screenshots/seen-art/13-how-to-throw-a-flame-twenty-miles/`). (775f20d)

Nine Hundred Lights credits its lighthouse drawings to this page by link;
it is left as it is.

# The Seen seven (December 2026)

Seven pieces missed the December refresh: No. 5, 6, 2, 14, 12, 15 and 7.
The handoff is in `_incoming/handoff-2026-12-13-seen-seven/HANDOFF.md`
until the last of its seven PRs is merged. One branch, one PR and one
preview per step; each waits for Mike's go.

Where the repo differs from the handoff, the repo was followed:

- Blake Wrote It Backwards (No. 7) is an Astro page
  (`src/pages/gallery/blake-wrote-it-backwards.astro`), as Varo's Workshop
  is, so both are edited in place. The other five are mounted whole.
- No. 13, the reference, carries no byline, share row or newsletter field:
  those belong to the Astro-built pages (No. 1 to 3 and No. 7), which have
  them already. The mounted pages (No. 4 to 6 and No. 8 to 15) end on the
  crumb foot. The gaps closed on No. 5 and No. 6 are the ones against
  No. 13; giving every mounted page the share row and newsletter field is a
  series-wide change and is left for Mike to call.
- Mike's vault could not be opened from this session either (the vault
  server answered with scratch folders only), so nothing here rests on
  "Seen Gallery Audit: Where the Graphics Go Next" beyond what the handoff
  and this ledger quote from it. PolyNeural's "Math-Art Visual Style" was
  read (the Desmos look, for Step 2).

## Step 1. The series shell, type, and Blake (`seen/seven-shell`)

Type, measured before anything was set. The thinnest strokes of each
candidate, as thousandths of the type size (crossbars, bowls and serifs of
a, e, o, H and a dozen more, from the font files in `public/fonts`), and
what that is in device pixels at the 21px italic verse on a 390-wide phone
at 3x, where 1.5 is the standard's floor:

| Face | Hairline | At 21px | At 29px | At 46px |
| --- | --- | --- | --- | --- |
| Cormorant Garamond 400 (as shipped; No. 13 still sets it) | 15 | 0.9 | 1.3 | 2.1 |
| Cormorant Garamond 600 | 16 to 26 | 1.0 | 1.4 | 2.2 |
| Cormorant Garamond 700 | 16 to 28 (italic 21) | 1.0 to 1.3 | 1.4 to 1.8 | 2.2 |
| Bodoni Moda, the sturdy cut (optical size 14), 520 and up | 16 | 1.0 | 1.4 | 2.2 |
| Bodoni Moda, a text cut (optical size 9), 520 | 26 | 1.6 | 2.3 | 3.6 |

Neither candidate the handoff names clears 1.5 device pixels at 21px: a
heavier weight thickens the stems of both and leaves the hairlines where
they were. The sturdy Bodoni clears it from 32px up. So the preview sets
Bodoni Moda 520, the sturdy cut from 32px up and a new text cut of the
same face (optical size 9, made the way the sturdy cut was) for the pull
quotes, verses, object names and small canvas lettering. One switch,
`SEEN_FACE` in `src/config/seen.ts`, turns all seven to Cormorant Garamond
700 instead. The side-by-side for Mike's choice:
`docs/screenshots/seen-art/type/side-by-side-390x3.png`.

Sources gathered for the three lists (each is on its page and in the PR):

- No. 5: Hambidge, *Dynamic Symmetry: The Greek Vase* (Yale, 1920) and
  *The Elements of Dynamic Symmetry* (1926); Rhys Carpenter, "Dynamic
  Symmetry: A Criticism", *American Journal of Archaeology* 25.1 (1921),
  and Edwin M. Blake's of the same title, *The Art Bulletin*, March 1921;
  Markus Kuhn on ISO 216; Public Seminar on Orozco's New School murals;
  Wikipedia on Cartier-Bresson's training under Lhote and PetaPixel on his
  photographs read on the armature; Vogel's sunflower model in *The
  Algorithmic Beauty of Plants*, chapter 4.
- No. 6: Wikipedia, "Paranoiac-critical method"; Dalí, *Conquest of the
  Irrational* (Julien Levy, 1935), at the New York Public Library;
  Online Etymology Dictionary and Wikipedia on *religare*.
- No. 2: The New York Review, "The Woman Alchemist"; the National Museum
  of Women in the Arts; Wikipedia; La Biennale di Venezia and Smithsonian
  Magazine on the three *brujas*; The Art Story on the checkerboard floor.

Claims no source was found for, flagged in the PR and left as written:

- No. 2, "Varo made more than five hundred works": Gallery Wendi Norris's
  2023 catalogue gives about 365 works, around 120 of them oils.
- No. 2, "food for the moon" as doctrine in the Gurdjieff circle, the
  candle as a self-portrait, the de Chirico and El Greco comparisons, and
  German Romanticism on the bookshelf.
- No. 5, "Cartier-Bresson shot on this grid": the sources found show his
  geometry training and later analysts reading his pictures on the
  armature, which is less than the sentence says. Also "Painters have
  pinned compositions to this skeleton since the Baroque" and the names
  Baroque and sinister diagonal, which come from the teaching literature.
- No. 6, "inducing the delusion while keeping the critical faculty awake"
  is the page's paraphrase of the method; no wording of Dalí's is claimed.

Items:

- [x] Type. The seven are set in the sturdy face, in the page and in every canvas: through `SEEN_STURDY` and `STURDY_FACES` for the five mounted pages (their Cormorant Garamond is declared from the sturdy files, so every `ctx.font` follows), a `FIXES` line for the small captions on No. 15's canvases, and in place for Varo and Blake. (750b3f5)
- [x] The side-by-side of the two candidates, with the measurements, for Mike's choice. (0fcb66b)
- [x] Overflow. `html` and `body` take `overflow-x: clip` on all seven; at 390 wide `window.innerWidth` is 390 on each. (750b3f5)
- [x] Shell parity for No. 5, No. 6 and No. 2 against No. 13: "Seen · No. N" in the eyebrow and "Seen, No. N." in the colophon of No. 5 and No. 6, and exhibit mode on all three (`src/seen-art/exhibit/`: larger type, quiet outbound links, the self-running tour when idle, `#exhibit` in the address). The breadcrumb chip, the crumb foot and the plain-text link were already there. (d8e94a9)
- [x] Sources lists for No. 5, No. 6 and No. 2, in the "On the record" form (`src/seen-art/<slug>/record.html`). (d8e94a9)
- [x] Twin sentences. Every canvas and stage of the seven carries one: the four scenes and the hero of No. 5 and of No. 6 (which had none), and the heroes of No. 7, 12, 14 and 15. (da1e112)
- [x] Blake's bumpers: big `the-bite` before II, big `the-pull` before III, small `to-the-colors` before IV, big `fourfold` before V, each driven from `iw:bumper`, finished by the rest point at 68%, and drawn whole under reduced motion. `the-bite` is the bath in section and `the-pull` the press from the side: each is a view the scene after it does not have, so the scene's own opening follows it without a repeat. (5c412ce)
- [x] Blake at 390: all four colorings of scene IV sit inside the stage, above the resting card, and have fully taken the single sheet's place by the time the card rests. (5c412ce, 17eff3f)
- [x] Before and after at 390 x 844 and 1440 x 900 for all seven (`docs/screenshots/seen-art/seven-shell/`), Blake's bumpers and scene IV (`docs/screenshots/seen-art/07-blake-wrote-it-backwards/`); the seven share cards and reels reshot.

Blake's drawings are otherwise as they were. The other pages' drawing
passes are Steps 2 to 7 of the handoff, each with its own section here
before anything is drawn.

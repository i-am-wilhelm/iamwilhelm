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

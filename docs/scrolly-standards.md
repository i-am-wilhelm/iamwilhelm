# Scrolly standards

What every new scroll page on iamwilhelm.com ships with, on top of its own
design. Read this before designing a scrolly, before building its
prototype, and before hanging one. `/lab/scroll-kit/` is this page as a
working example.

The kit lives in `src/scroll-kit/` as four plain files (`pager.js`,
`pager.css`, `bumpers.js`, `bumpers.css`). Every mount ships the same bytes:
`Poem.astro` and the Descent page through `ScrollKit.astro`, the
whole-document mounts (`src/lib/seen.ts`, `src/lib/futurist.ts`) through
`mountScrollKit`. A new page gets the kit by being mounted; nothing is
copied into the page.

## 1. Bumpers

A bumper is a stretch of scroll with no text. It slows the reader on the way
into a jarring part, and it is where the page's art makes its move: the
lights go down, the camera crosses to the next exhibit, the stamp lands.
The text holds still while the thumb drives the change.

**Every new scrolly is designed with bumpers.** Place them while the piece
is being storyboarded, as part of the design.

- **A big bumper before every jarring beat.** A palette or lighting flip, a
  scene change, a reveal, a figure entering, sound starting, anything that
  would land as a cut. A big bumper is a screen to a screen and a half of
  scroll and has a rest point: a scroll that ends near it settles there, and
  the pager's buttons and keys land on it.
- **A small bumper between two parts whose art differs.** About a third of a
  screen. The art gets room to travel from one state to the next.
- **None between two parts that share a state.** A bumper with no move in it
  is dead scroll.
- A piece usually carries two to five big bumpers. More than that and the
  piece stops moving.

Markup, in an Astro page:

```astro
---
import Bumper from '../../components/scroll/Bumper.astro';
---
<section>…</section>
<Bumper />                                   <!-- small -->
<section>…</section>
<Bumper big name="lights-down" />            <!-- big, with a rest point -->
<Bumper big name="the-stamp" height="140vh" rest="80%" />
```

In a source file mounted whole (a Seen or Futurist page), the same thing as
plain markup:

```html
<div data-bumper></div>
<div data-bumper="big" data-bumper-name="lights-down"></div>
<div data-bumper="big" data-bumper-name="the-stamp" style="--bh:140vh;--rest:80%"></div>
```

The script adds a thin thread that fills as the bumper passes (so the empty
stretch reads as a held breath) and, in a big bumper, the rest point.
`data-bumper-thread="off"` leaves the thread out where the art already
shows the move. `--bumper-ink` sets the thread's colour.

Driving the art. Each bumper reports how far the middle of the screen has
come through it, 0 to 1:

```js
document.addEventListener('iw:bumper', (e) => {
  const { name, p, state } = e.detail;      // state: before | in | after
  if (name === 'lights-down') room.dim(p);
});
```

The same number is on the element as `--p`, for a move CSS can make alone.
The move must read correctly at any `p`, forwards and backwards, and at
`p = 1` the picture is finished: the rest point sits near the end of the
bumper so the reader settles on the completed tableau.

Existing pages are fitted with bumpers one at a time, when each is next
worked on. Ladies, Ladies carries its own (`.bumper`, written before the
kit); the pager already lands on its rest points.

## 2. The pager

Every scroll page carries it without any work in the page:

- **On a phone**: an up and a down button in the bottom-right corner. A
  press moves to the next part.
- **With a keyboard**: the Up and Down keys do the same. Two small keycaps
  sit in the corner, and a line beside them says what the keys do. The line
  shows once per page until the reader has used the keys, then never again
  in that browser. The keycaps stay, faint.

What a new page must do for it:

- **Mark the parts.** A stop is anything marked `data-stop`, a `.step` or
  `[data-step]` card, a `section`, a `header`, a `footer`, or a bumper's
  rest point. Build the piece from these and the pager finds its own way.
  Add `data-stop` to a beat that is none of them. A part shorter than the
  screen is centred; inside a taller one a press moves most of a screen, so
  nothing is skipped.
- **Leave the bottom-right corner free on a phone**, about 60 by 120 pixels.
  The pager stands above anything already pinned there, but a page designed
  around it reads better. A piece whose whole corner is spoken for sets
  `side: 'left'` in `src/config/scroll-kit.ts`.
- **Give your own arrow-key controls a role.** A slider (`role="slider"`),
  an input, or any control that calls `preventDefault()` on the arrows
  keeps them; `data-pager-keys="off"` on a container does the same for
  everything in it. `data-pager-skip` keeps an element and its contents out
  of the stops.
- **A machine takes no pager** (Horoskopos, The Pit, The Snowflake
  Machine): list it as `false` in `src/config/scroll-kit.ts`.

## 3. Nothing wider than the phone

A page with anything running past the right edge (a long tooltip, a sheen,
a transform) makes a phone lay the whole page out wider than its screen.
The page then slides sideways, and everything pinned to the screen (the
exit, the pager, a top bar) drifts off it. Every new page sets:

```css
html { overflow-x: clip; }
body { overflow-x: clip; }
```

`clip`, never `hidden`: `hidden` on the body turns it into a scroll box and
breaks everything `position: sticky`. Check at 390 pixels wide that
`window.innerWidth` is 390.

## 4. Type that reads

No face with thin lines, at any size, on any ground. A high-contrast
display face is only used in a cut whose hairlines hold up on a screen.

- Bodoni Moda: load the sturdy cut (`public/fonts/README.md`,
  `bodoni-moda-sturdy-*`), at weight 520 or more for display sizes. It is
  sturdy in a canvas too, where an optical size cannot be set.
- Any other display face: look at its thinnest stroke at the smallest size
  it is set, on a phone, before it ships. Under about 1.5 device pixels it
  is too thin.

## 5. The rest, unchanged

Each of these is described in the README: the share image rendered from the
page (`npm run og:scrollies`), the previews (`npm run reel -- <slug>`), the
plain-text twin (`data-twin`, `data-twin-skip`), the gallery entry with its
series and tags, the shared foot, and the breadcrumb exit.

## For a prototype

A prototype built outside the repo (a review artifact) carries the kit
inline so it can be felt before it is hung: `npm run kit` prints the kit as
one paste-ready block (the pager's markup, the rules, the script) between
two marker comments. Paste it before `</body>` and leave the markers in:
when the file is hung, the mount takes the pasted block out and sets the
current kit in its place.

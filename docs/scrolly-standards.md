# Scrolly standards

What every new scroll page on iamwilhelm.com ships with, on top of its own
design. Read this before designing a scrolly, before building its
prototype, and before hanging one. `/lab/scroll-kit/` is this page as a
working example.

The kit lives in `src/scroll-kit/` as five plain files (`pager.js`,
`pager.css`, `pager.html`, `bumpers.js`, `bumpers.css`). Every mount ships
the same bytes: `Poem.astro`, `Museum.astro` and the pages that stand alone
through `ScrollKit.astro`, the whole-document mounts (`src/lib/seen.ts`,
`src/lib/futurist.ts`) through `mountScrollKit`. A new page gets the kit by being mounted; nothing is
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

## 2. The pager and the keys

Every page of the site carries it without any work in the page: the
pieces, the foyer, the gallery, the writings, the service pages.

- **On a phone**: an up and a down button in the bottom-right corner. A
  press moves to the next part. Held, the page cruises and settles on a
  stop when the thumb lifts.
- **With a keyboard**:

  | Key | Does |
  | --- | --- |
  | Up, Down | one part; held, the page cruises and settles on a stop |
  | Page Up, Page Down, Space, Shift+Space | one part |
  | Home, End | the top, the foot |
  | Left, Right, Enter | the piece's own animation, on a key stage (below) |

  Small keycaps sit in the corner over a short rail that fills as the page
  is read, and one line beside them says what the keys do ("Up and Down
  keys step through the piece · hold to glide"). The line shows once per
  page until the reader has used the keys, then never again in that
  browser. The keycaps stay, faint, and take the light or dark dress of
  the ground under them.
- **The glide**: every move is drawn frame by frame from a critically
  damped spring. A press never jolts, a second press bends the glide
  already under way, and everything tied to the scroll plays through at an
  even pace. The wheel, a finger or the scrollbar takes the page back at
  once. Under reduced motion a press jumps.

What a new page must do for it:

- **Mark the parts.** A stop is anything marked `data-stop`, a `.step` or
  `[data-step]` card, a `section`, a `header`, a `footer`, or a bumper's
  rest point. Build the piece from these and the pager finds its own way.
  Add `data-stop` to a beat that is none of them. A part shorter than the
  screen is centred; inside a taller one a press moves most of a screen, so
  nothing is skipped.
- **Under a pinned graphic, the card parks just below it.** Where a graphic
  is pinned over the top of the screen while its text scrolls beneath it (a
  `position: sticky` figure stacked above its cards), a press brings the
  card's top edge to rest 34 pixels under the graphic's foot, on every page
  of the site. The pager finds the graphic by itself: a sticky element that
  comes before the card in the same part, spans at least three fifths of
  the screen's width and keeps between a fifth and four fifths of its
  height. Inside a card taller than the room left under the graphic, a
  press moves most of that room. So: give the first card 34 pixels of clear
  space under the graphic, make the card itself the `.step` (its top edge
  is what parks), tie the graphic's state to the card's top edge reaching
  that line, and put a small bumper between two cards where the art
  moves (the pager already counts the gap between two cards under one
  graphic as travel, never as unread text). A graphic beside its text (two columns)
  is no roof, and cards there are centred as before.
  `data-pager-stage="off"` on a sticky element keeps it from counting.
- **Build scroll animations that read at any speed.** A held key crosses a
  screen in about a second. Tie the art to scroll position, never to scroll
  events arriving at a certain rate.
- **Leave the bottom-right corner free on a phone**, about 60 by 120 pixels.
  The pager stands above anything already pinned there, but a page designed
  around it reads better. A piece whose whole corner is spoken for sets
  `side: 'left'` in `src/config/scroll-kit.ts`.
- **Give your own arrow-key controls a role.** A slider (`role="slider"`),
  an input, or any control that calls `preventDefault()` on a key keeps
  that key for as long as it is held; `data-pager-keys="off"` on a
  container does the same for everything in it. `data-pager-skip` keeps an
  element and its contents out of the stops. A page that locks its own
  scroll for an overlay, or opens a `<dialog>`, has the keys until it lets
  go.
- **A machine takes no pager** (Horoskopos, The Pit, The Snowflake
  Machine): list it as `false` in `src/config/scroll-kit.ts`.

### Key stages: a piece's own keys

Left, Right and Enter belong to the piece. A piece gives them to an
animation by marking the part of the page it lives in as a key stage. While
that part holds the middle of the screen, its keys are live, their keycaps
stand beside Up and Down, and its line is said once beside them. This is a
call made piece by piece: some have none, some have one in every scene.
Give keys to an animation the reader would otherwise have to reach for with
the mouse (a slider, a row of switches, a single button the scene turns
on). Leave them off anything that cannot be undone, and off a part with
several controls of equal weight.

In an Astro page, on the element itself:

```html
<figure data-keys="Left and Right turn the wheel · Enter spins it"
        data-keys-lr="step:#wheel-range"
        data-keys-enter="click:#wheel-spin">
```

For a page mounted from a source file, in `KEYS` in
`src/config/scroll-kit.ts` (the file ships as delivered):

```ts
'why-klimt-went-to-ravenna': [
  slide('#s1', '#cube', 'size the cube'),
  pick('#s4', '#motifs button', 'fill the cloak'),
],
```

| Action | Does |
| --- | --- |
| `step:<selector>` | steps a range input, or a `role="slider"`, down or up |
| `cycle:<selector>` | among those switches, presses the one before or after the one that is on |
| `click:<selector>` | presses that control |
| `event` | sends `iw:key` from the stage (`detail.key`, `detail.dir`) for the piece's own script |

`data-keys-lr` takes `step:`, `cycle:` or `event`; `data-keys-left`,
`-right` and `-enter` take `click:` or `event`. The line reads "Left and
Right …", "Enter …", joined with " · ", sixty characters at most. Stages
are a keyboard affordance: on a touch screen the piece's own controls are
already under the thumb.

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

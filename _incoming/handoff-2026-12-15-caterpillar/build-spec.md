# The Caterpillar Builds Its Own Unbecoming · Build spec

Dec 15, 2026 · @Mike

Stage 3 of the scrolly pipeline for Mythmaking's next installment: twelve movements in four acts, monochrome with gold as the single thread of color.

## Status and inputs

All four acts are approved copy as of Dec 15, 2026, and the piece is cleared for the Claude Code handoff. Acts I and II are built from the review page as it stands.

| Input | Where | State |
| --- | --- | --- |
| Acts I and II, copy and reference build | [Review page](https://claude.ai/artifact/YCMrpZ3xexKQFfVazrMVRM), version 1797376806-59c4 | Approved Dec 15, 2026 |
| Acts III and IV, copy | [Copy doc](https://claude.ai/artifact/6ASPqjWMSkshaV1hfiGscz), rev 732 | Approved Dec 15, 2026 |
| Fact check and sources | Same copy doc, "Fact check" | Carried as is |

Build target: repo i-am-wilhelm/iamwilhelm, slug `the-caterpillar-builds-its-own-unbecoming`, series Mythmaking, No. 3. The copy files are attached to the handoff and placed verbatim. Nothing in this spec is essay copy; the short strings it lists are stage labels drawn on the canvas.

In every table below, a stop number is also its beat number: the movement's title card is beat 0, and copy stop n sits at beat n.

### Decisions from Mike this spec carries

- Gold is the thread, and it is his first color.
- A museum-lighthouse glyph stands beside the monastery at the end of The Wall.
- Destructive or invasive lines stay in quotation marks.
- The externals are four symbols: a microphone, a steeple, a table with chairs, and a Venus symbol.
- The Wall ends on the point of breaking through, as a cliffhanger into The Signal.

* The steeple keeps its plain finial with no cross.
* The lighthouse is lit warm white in The Wall and turns gold only after the disc has gone gold in The Question.
* The piece is Mythmaking No. 3. The So-Called Count and Cannot Be Uninstalled move to Living Legends.

### Open calls

- [ ] The day-mode palette, the color hexes past gold, and the gold dot in The Memory are proposals in this spec.

## Page system

One fixed full-viewport canvas draws every scene, and the text scrolls over it in stops. The review page's script is the reference for all of this; port it into the repo's scrolly system and keep its math.

### Scroll model

- Each movement is a `section` holding stops. A stop is one card and one viewport of scroll (100vh desktop, 108vh mobile).
- The beat `b` of a movement is the stop index plus the fraction scrolled toward the next stop. Every scene parameter is a function of `b`.
- Ramps use smoothstep: `ss(a, c, x) = u*u*(3 - 2u)`, with `u = clamp((x - a)/(c - a), 0, 1)`. Ranges in this spec are written `ss(a, c)` and mean `ss(a, c, b)`.
- Clock time `t` (seconds) drives ambient motion only. All oscillation is true sine math in script: `sin(2*pi*t/T + phase)`. No CSS keyframes on the stage.
- Scenes crossfade over 40% of a viewport at section edges (the `GA` global alpha).

### Palette, night mode (the reference look)

| Token | Hex | Use |
| --- | --- | --- |
| BG | `#0a0a0b` | Page and canvas ground |
| INK | `#eceae4` | Lines, text, particles |
| DIM | `#a3a19a` | Mono labels |
| FAINT | `#62615c` | Rail, inactive |
| WHITE | `#ffffff` | The spot, cracks, impact flashes |
| GOLD | `#e8b82c` | Glow core |
| GOLD\_DEEP | `#d4a01e` | Glow falloff |
| GOLD\_LIGHT | `#f6ce54` | Gold strokes and dots |
| PAPER | `#e9e4d6` | Pale wings before color |
| MECONIUM | `#a8322a` | The red drops in Emergence |

### Mysteries (night) mode and day mode

- The piece follows the visitor's device setting by default, and the site switch overrides it.
- Night is the palette above, plus bloom on gold (`shadowBlur` 14, `shadowColor` GOLD) and on white cracks.
- Day swaps the ground and ink and keeps every shape: BG `#f2efe7`, INK `#141416`, DIM `#5c5a55`, FAINT `#a9a69e`, WHITE becomes `#141416`, GOLD `#9a6f08`, GOLD\_DEEP `#7d5a06`, GOLD\_LIGHT `#b8860b`, PAPER `#fbf9f3` with a 1px INK stroke. No bloom in day mode.
- The site's fumigation embers stay off until the first gold appears, then run in gold and gray only.

### Type

- Body and headings: Literata, weights 500 and 700 only. Stage labels: IBM Plex Mono 600. Both are the site faces and have no thin strokes. Nothing lighter than 500 anywhere.
- Stage labels are 12px desktop and 10px mobile at minimum, letter-spaced 0.16em where uppercase.
- No single word alone on the last line of any paragraph or heading: join the last two words of every `p` and `h1` to `h3` with a no-break space at build, and keep `text-wrap: pretty` on paragraphs and `balance` on headings. The Acts III and IV copy needs this applied; the review page already has it.

### Layout and text rest

- Desktop (860px and up): the graphic frame sits in the right 58% of the viewport, centered vertically, radius `R = 0.36 * min(frameWidth, H)`. Cards sit left at 7vw, max width `min(31rem, 35vw)`, centered vertically.
- Mobile: the graphic frame is the top 47% of the viewport, center at 54% of that height, `R = min(0.44*W, 0.38*frameHeight)`. A scrim fades the canvas out from 43vh down.
- Text rest: after a down press, the card's top edge comes to rest at 52vh on mobile, just under the graphic frame. On desktop the card rests centered beside the frame. The glide target is the stop's top; do not add offsets per stop.
- Act title cards and the hero are centered, full-frame scenes.

### Moving through it

- Up and down buttons, fixed bottom right, 46px circles (44px mobile), 1.5px DIM border.
- Desktop shows a mono prompt at bottom center, "Move with up and down keys" with the two arrow keycaps, hidden once a key is used.
- Keys: Arrow Down, Page Down and Space go to the next stop. Arrow Up, Page Up and Shift+Space go back. A wheel or touch cancels a glide in progress.
- Glide: cubic ease in-out, duration `clamp(700 + 520 * abs(distance)/H, 900, 2600)` ms, so a press that crosses a bumper takes longer.
- This piece adds no other key controls. Pointer interactions are listed per movement.
- Rail on desktop, right edge: twelve roman numerals with a gap between acts, the active one showing its name. The top-left tag reads `Mythmaking · <movement>`.
- Reduced motion: clock time runs at 35%, glides jump, and time-triggered events (falls, flashes) resolve to their end state.

### Share image

Rendered from the piece itself with `npm run og:scrollies`, 1200 by 630: The Discs at beat 7.3 (gold flooding the pale wings on black), clock frozen at `t = 2.0`, with the title set in Literata 700 at left. Never the generic museum card.

### Performance

Cap device pixel ratio at 2. Particle counts are given as desktop and mobile pairs. Target 60fps on desktop and 30fps or better on a mid-range phone; halve particle counts before dropping any scene element.

## The gold thread

Gold is the only hue on the page until The Discs, and it is placed six times, always on something that is his own. Everything else stays INK on BG until beat 7 of The Discs.

| Order | Movement and beat | What turns gold | How |
| --- | --- | --- | --- |
| 1 | VI The Question, 3.5 to 4.3 | The sixth imaginal disc. This is the first gold on the page | As built: radial glow `rgba(232,184,44,0.55)` to `rgba(212,160,30,0.2)` to 0 over 3.2 disc radii; stroke lerps INK to `rgb(246,206,84)` |
| 2 | VII The Spin, 10 | The lighthouse: its window and its lamp | Window fills GOLD; beam gradient starts at `rgba(232,184,44,0.24)` |
| 3 | X The Discs, 0 to 0.8 | The same disc returns first | Same glow as VI, before the other five light in INK |
| 4 | X The Discs, 6 to 7.6 | The wings | Every warm scale passes through GOLD on its way from PAPER to its final color |
| 5 | XI The Memory, 5 and 9 | The lesson that crosses | A 3px GOLD core inside the dot that makes it through the dark |
| 6 | XII Emergence, 10 and 13 | The dot band on the shell, then the lighthouse on the museum mount | GOLD\_LIGHT cores with GOLD glow, lit one at a time; lighthouse as in The Spin |

Rules for the thread:

- Gold never touches type, the rail, the buttons or the four externals.
- In The Wall the lighthouse is already lit, in warm white (#ece6d6) for both window and beam. It carries no gold until The Spin, after the disc has turned gold in The Question.
- One gold pulse rate everywhere it breathes: `0.85 + 0.15 * sin(2*pi*t/4.5)` on glow alpha.

## Acts I and II

The review page is the reference build for movements I through VI: port its six scene functions and their parameters unchanged, then make the eight changes listed under the table. Its `index.html` is attached to the handoff.

| Movement | Stops after the title | Scene | Governing math, as built |
| --- | --- | --- | --- |
| Hero | 1 | A caterpillar walks a leaf edge across the bottom | Edge `y = y0 + A*sin(0.011*x)`, `A` 16px (10 mobile); walk speed 26px/s |
| I Grayscale | 6 | Phase-portrait flow that tightens into a spiral sink; two-swatch palette; six color names shown as empty boxes | `v = (a*x - w*y, w*x + a*y)`, `w = 1.1`, `a = lerp(-0.1, -1.0, ss(0.5, 5))`; 1300 and 650 particles; tap drops 22 tracer threads |
| II The Ought | 5 | A square room of repeated OUGHT text shrinking around a pacing caterpillar; four lamps project the walls | Half-side `s = lerp(0.86, 0.5, ss(0.5, 4)) * 0.9R`; wall flicker `0.6 + 0.22*sin(3.1t + 1.7k)`; pacing path `(0.52s*sin(0.5u), 0.4s*sin(0.83u + 1))` |
| III The Skin That Fit Once | 6 | Five instars, each outgrowing a capsule skin; shed skins line up; the last one refuses | Lengths `[0.38, 0.58, 0.85, 1.2, 1.7] * R`; mass readout `2000^progress`; stuck shake `1.3*sin(31t)` px |
| IV The Wall | 18 | The room closes while the caterpillar homes on the spot on the right wall, takes hits from the four externals, and the wall starts to give | Room half-width `lerp(0.95, 0.44, ss(0.5, 17.2)) * R`; knockback `K*exp(-g*x)*sin(f*x)` with `g` 2.2 to 4.4 and `f` 4.4 to 8.2 as the signal turns harmonic; hit period 2.8s down to 1.45s |
| V The Signal | 6 | A travelling sine against a falling brake line | `y = A*sin(k*x - 2.0t)`, `A = lerp(0.42, 0.86, ss(0, 1.5))`; brake level `lerp(1.1, -1.1, ss(2.1, 3.1))`; through-percent `acos(brake/A)/pi` |
| VI The Question | 8 | The same flow field turns from sink to source; six imaginal discs light; the sixth goes gold; the caterpillar walks out on a spiral | `a = lerp(-0.75, 0.5, ss(0.5, 5))`; walk path `r = (0.1 + 0.82s)*S`, `theta = 0.8 + 5.2s` |

### Changes to make

1. Add the museum-lighthouse glyph to The Wall. The next section is its full spec.
2. Remove the review chrome: the "review draft" tag text, the "Acts I and II of four" cue under the hero, and the closing "Next: The Unbecoming" card. The hero cue becomes the mono word "scroll".
3. After The Question, go straight to the Act III title card.
4. Extend the rail to twelve numerals in four groups.
5. Wire the day palette and the device-setting switch from the Page system section. Every hard-coded `#fff`, `#eceae4`, `#0a0a0b`, `#151517` and `#d8d6d0` in the scene code moves to a token.
6. Keep the sixth disc's gold exactly as built.
7. Keep the hit counter reset when the reader scrolls back above beat 3 of The Wall.
8. Keep the tap-to-drop interaction on the flow fields in I and VI, with its label "tap the field to drop a thought".

### Act title cards

Four centered cards: mono `ACT I` to `ACT IV`, and the act name in Literata 700. Act I keeps its two swatches and Act II its travelling pulse. Act III draws one silk thread dropping from the top edge to a button at 28% height, swinging `0.03 * sin(2*pi*t/3.8)` rad. Act IV draws the two swatches from Act I again with the hollow one filled GOLD.

## The Wall ending: the museum-lighthouse

A lighthouse standing on a small columned plinth joins the monastery inside the room from beat 15.8, with a lit warm-white window and a warm-white lamp that sweeps on a slow sine and passes through the walls. The monastery keeps the compass; the lighthouse keeps the light.

### Placement

Use the review page's own variables: `mx = left + 0.4a`, `my = f.cy`, glyph unit `u = min(1.2*px, 0.3*bb)`, baseline `y0 = my + 1.15u` (the monastery's foot).

- The monastery moves right by `0.6u`, to `x = mx + 0.6u`. Its compass ring (radius `2.2u`), its N arrow and its quieting rings move with it.
- The lighthouse stands at `lx = mx - 1.55u` on the same baseline. The gap between the two glyphs is `0.3u`.
- Both sit inside the room's clip and shake with it at the break.

### Glyph, in units of u from (lx, y0), y up

| Part | Geometry |
| --- | --- |
| Plinth, the museum | Rectangle from `(-0.6, 0)` to `(0.6, 0.45)`; two column lines at `x = -0.36` and `0.36`; one arched doorway at center, half-width `0.14`, arch top at `0.34` |
| Tower | Trapezoid: base `(-0.42, 0.45)` to `(0.42, 0.45)`, top `(-0.26, 2.3)` to `(0.26, 2.3)` |
| Gallery | Line from `(-0.42, 2.3)` to `(0.42, 2.3)` |
| Lantern room | Rectangle from `(-0.24, 2.3)` to `(0.24, 2.8)`. This is the window |
| Cap | Triangle `(-0.3, 2.8)`, `(0.3, 2.8)`, `(0, 3.2)` |
| Lamp center | `L = (0, 2.55)` |

Stroke INK, 1.6px, round caps, same as the monastery. Draw it with one function, `lighthouse(x, y0, u, win, lamp, theta)`; The Spin and Emergence call it again.

### Timing in The Wall

| Ramp | Range | Drives |
| --- | --- | --- |
| `lh` | `ss(15.8, 16.5)` | Outline draws in bottom to top (dash-offset reveal), alpha `0.95*lh`; soft ground glow `rgba(236,230,214,0.18*lh)` over radius `3u` |
| `win` | `ss(16.2, 16.8)` | Window fills warm white (#ece6d6) at alpha `win * (0.85 + 0.15*sin(2*pi*t/4.5))`. Night mode adds bloom |
| `lamp` | `ss(16.5, 17.2)` | The beams, below |
| `brk` | `ss(17.3, 18)`, as built | Locks the lamp onto the spot |

### The lamp

- Angle from the +x axis, which points at the spot: `theta(t) = 0.6 * (1 - brk) * sin(2*pi*t/9)` rad. One sweep out and back every 9 seconds. As the wall gives, the amplitude falls to 0 and the beam holds on the spot.
- Two wedges from `L`, at `theta` and `theta + pi`, half-angle 0.09 rad, length `1.6R`. Fill is a linear gradient along the beam, `rgba(236,230,214,0.26*lamp)` at `L` to 0 at the tip. The rear wedge is at half that alpha.
- The beams are drawn after the room's clip is released, so they cross the walls and the OUGHT text. Nothing else in the room does.
- When the forward beam crosses the spot, the spot answers: add `2 * lamp * max(0, cos(theta))^8` px to its radius.
- The four externals do not react to the beam. They stay quiet under the monastery's rings, as built.

* `lighthouse()` takes a `gold` flag. It is off in The Wall. From The Spin on it is set: the window fills GOLD and the beam gradient starts at `rgba(232,184,44,0.24*lamp)` in place of the warm white.

## Act III: The Unbecoming

Four movements inside one shell: it is built in VII, X-rayed in VIII, reduced to its breathing in IX, and filled with color in X. The page stays monochrome plus gold until beat 7 of The Discs.

### Shared shape: the shell

One function draws the chrysalis everywhere. With `s` from 0 at the top (where it hooks the silk) to 1 at the bottom, half-width is `w(s) = 0.34R * k * sin(pi * s^0.72)^0.85 * (1 - 0.25s)` and height is `1.5R * k`. Scale `k` is 0.45 in The Spin, 1 in The Broth, The Breath and The Discs, and 0.7 in Emergence. Outline INK, 2.4px.

### VII · The Spin (11 stops, bumper before stop 7)

A branch runs across the top of the frame at `y = cy - 0.95R`, and the silk button is the point `P = (cx, cy - 0.95R)`. Everything in the movement hangs from `P`.

| Beat | On screen | Math |
| --- | --- | --- |
| 1 | The caterpillar arrives upside down along the branch (the built `body()`), and its head starts tracing silk | Head path is a figure-eight: `x = P.x + a*sin(q)`, `y = P.y + c*sin(2q)`, `a = 0.16R`, `c = 0.05R` |
| 2 | Fourteen passes of silk tighten into a mat, then the button | Pass `j` of 14 scales the figure-eight by `1 - 0.5j/14`; passes drawn `= 14 * ss(1, 2)`; stroke alpha 0.25 each so overlap thickens. Button: filled INK disc, radius `0.018R * ss(1.6, 2.2)` |
| 3 | It turns, hooks in, and drops into a J | Body centerline hangs `0.62R` below `P`; the lowest 30% curls up through 150 degrees on radius `0.11R`. On entering beat 3 it swings as a damped pendulum: `phi = 0.38 * exp(-tau/2.4) * cos(2*pi*tau/1.9)` rad, `tau` seconds since entry |
| 4 | Nothing moves. The four externals sit dim at the frame corners and their static reaches for the J | Ambient sway only: `0.02 * sin(2*pi*t/3.8)` rad. Externals at alpha 0.28 using the built `icon()`; the built static lines at 40% strength. Readout `hang: N h`, `N = round(26 * ss(3.2, 4.2))` |
| 5 | The second skin shows inside the first | A dashed inner contour, inset `0.012R`, alpha `ss(4.2, 4.9)`. Externals fall to alpha 0.12 |
| 6 | The old skin splits behind the head and is worked upward like a sleeve | Split front `sp = ss(5.2, 5.9)` travels from the head to the tail. Below it the body is the soft shell shape, filled `#151517`, with a travelling squeeze: `w(s) * (1 + 0.04*sin(2*pi*(3s - t/1.3)))`. Above it the ten skin rings bunch to a spacing of `0.012R` |
| Bumper | Between holds. The wad of old skin is on the button, the new tail is leaving it, and one pixel of air shows between them | Across the bumper the scene clock runs at 15% speed. Gap is exactly 1 device-independent pixel |
| 7 | The twist, the barbs set, the old skin falls | Twist `tw = ss(6.5, 6.9)`: body x-offset `0.03R * sin(2*pi*4*tw) * (1 - tw)`. At `tw = 1`, a WHITE ring at `P`, radius 0 to `0.06R`, alpha 1 to 0 over 0.5s. The wad then falls on the clock: `y = y1 + 0.5 * 2.2R * tau^2`, spinning 1.5 rad/s |
| 8 | The soft thing hardens | Squeeze amplitude `0.04 * (1 - ss(7.1, 7.7))`; outline 1.6px to 2.4px over the same ramp; three ridge lines fade in. Readout `shell: setting`, then `shell: set` |
| 9 | Count the walls: three small marks light in a row under the shell, one per sentence | A dashed capsule (the skin), a square of OUGHT text (the box), a solid shell outline (the third). They light at `ss(9.0, 9.2)`, `ss(9.25, 9.45)` and `ss(9.5, 9.8)`, measured as the card scrolls through |
| 10 | His hang. The monastery and the lighthouse stand either side of the button line, and the externals let go | Monastery at `P.x + 0.5R`, lighthouse at `P.x - 0.5R`, baseline `cy + 0.75R`, unit `u = 0.07R`. Compass N arrow points up the silk to `P`. Window GOLD, lamp sweeping `0.6 * sin(2*pi*t/9)` about straight up. The four externals fall one by one, 0.25s apart, on the same fall equation as the skin |
| 11 | The shell hangs alone. Marks one and two dim to alpha 0.2 and the third stays lit | Sway `0.02 * sin(2*pi*t/3.8)` rad |

### VIII · The Broth (11 stops, bumpers after stops 1 and 4)

A scan of the shell at `k = 1`. Tissue is drawn as 1800 (900 mobile) particles, radius 1.6px, `rgba(236,234,228,0.10)`, additive blending, so density reads as brightness the way it does on a CT slice. Day mode uses multiply with INK at the same alpha.

| Beat | On screen | Math |
| --- | --- | --- |
| 1 | The particles sit in the caterpillar's anatomy: ten body rings and a straight gut tube | Each particle has a home point on the template |
| Bumper | Hold on the intact body |  |
| 2 | Tissue comes apart from the outside in; the gut narrows and twists | Dissolve `D = ss(1.6, 4.5)`. Particle `i` releases when `D > hash(i)` and then follows the flow `v = curl(psi)`, `psi = 0.06R * 0.08R * sin(2*pi*x/0.5R + 0.3t) * cos(2*pi*y/0.5R - 0.2t)`, reflecting off the shell wall. Gut centerline `x = 0.08R * D * sin(2*pi * (0.5 + 2.5D) * s)`; gut width `lerp(0.09R, 0.035R, D)` |
| 3 | The three quoted lines rise through the fluid and go under | Mono text, alpha 0.3, rising `0.05R` per second, drifting `0.01R * sin(2*pi*t/3)`; each fades over its last 30% of travel. Strings come from the copy file, stop 3 |
| 4 | Danger outside the shell: a wasp mark circles, frost lines grow in from one corner, a hand's shadow passes. In the far background a second, small shell goes dark and still | Wasp on an ellipse `(1.2R, 0.9R)`, period 7s. Shadow: stage brightness `1 - 0.35 * sin(pi*tau/1.2)^2` once per stop entry. Background shell at `k = 0.18`, alpha 0.5; its particles stop and fall to alpha 0.08 at `ss(4.5, 4.9)` |
| Bumper | Hold on the two shells, one lit and one dark |  |
| 5 | The order comes from inside | Rings leave a point at `s = 0.12` inside the shell, radius `0.3R * frac(t/2.4)`, alpha falling to 0. The Signal's wave runs once around the inside rim at 30% scale, same `omega = 2.0` |
| 6 | Venom, antivenom: two counter-turning eddies, one above and one below the middle | Add `0.05R^2 * (exp(-d1^2/sig^2) - exp(-d2^2/sig^2))` to `psi`, centers at `s = 0.3` and `s = 0.7`, `sig = 0.22R`. Particles in the upper eddy draw as open rings, in the lower as filled dots |
| 7 | A scan line sweeps the shell; whole organs stay put | Scan `y = top + 1.5R * frac(t/4)`; particles within `0.03R` of it draw at double alpha. Fixed shapes fade in at `ss(6.6, 7.2)`: a dorsal vessel line, six faint disc rings at the positions The Question used. Readout `scan: day N`, `N = 1 + floor(1.2 * b)` |
| 8 | The drift gathers into forty clumps | Particle `i` joins clump `i mod 40` by a spring toward the clump center, stiffness `1.2 * ss(7.5, 8.2)` per second squared; centers ride the flow. Readout `clumps: n`, counting 0 to 40 |
| 9 | From outside it looks like nothing; inside it is busy | Shell fill `#151517` at alpha `sin(pi * frac(b))^2` across the stop, so it goes opaque at the middle of the card and clears as the last paragraph arrives |
| 10 | His line. The flow slows to a single long turn | Flow speed times 0.4 |
| 11 | Pull back: the lit shell, small, in the dark | Scene scale `lerp(1, 0.8, ss(10.2, 11))` |

### IX · The Breath (7 stops, no bumper)

Everything from The Broth fades to alpha 0.03 by beat 1 and the breathing tubes are all that is left. The movement is the rest between two hard ones, so it has no bumper.

- Pinholes: nine per side on the shell outline, at `s = 0.16 + 0.075j`, `j` from 0 to 8.
- Tubes: one Collatz-tree filament set per pinhole. For each integer `n` assigned to that pinhole (`n mod 18` picks it, `n` up to 1200 desktop and 500 mobile), walk the Collatz path from `n` down to 1, then draw it outward from the pinhole: each halving step turns the heading by +8.5 degrees, each `3n + 1` step by -16 degrees. Segment length `0.011R`, first heading along the inward normal. Node positions are computed once and never change.
- Width: `0.6 + 2.2 * (1 - depth/maxDepth) * G` px, `G = lerp(0.6, 1.25, ss(1, 5))`. The tubes thicken with scroll and their layout stays fixed.
- Breath, period 6 seconds: whole-tree scale `1 + 0.022 * sin(2*pi*t/6)`; segment brightness `0.6 + 0.4 * sin(2*pi*(t/6 - depth/maxDepth))`, so light travels inward on the inhale.

| Beat | On screen | Math |
| --- | --- | --- |
| 1 | The broth is gone. Eighteen pinholes glow on the outline | Pinhole dots, radius 2.5px, alpha `ss(0.2, 1)` |
| 2 | The trees grow inward and branch | Visible depth fraction `ss(1.1, 2.6)` |
| 3 | A faint gut line shrinks beside trees that grow | The Broth's gut curve at alpha 0.25 with `D` running 0.4 to 1 over the stop. Readouts `gut: narrowing` and `tubes: larger · layout: same` |
| 4 | Only the tree, breathing |  |
| 5 | A ring outside the shell opens and closes with the breath so the reader can follow it | Ring radius `1.0R + 0.06R * sin(2*pi*t/6)`, 1.2px, alpha 0.4. Mono label switches `in` and `out` on the sine's sign of slope |
| 6 | A counter | `breaths: n`, counting cycles since the movement was entered |
| 7 | A second, smaller shell appears beside the first, breathing fast and shallow, and falls into step | Second phase `p2` follows `dp2/dt = w2 + 0.6 * sin(p1 - p2)`, `w1 = 2*pi/6`, `w2` relaxing from `2*pi/4.3` to `w1` at 0.15 per second. Second shell at `k = 0.55`, amplitude growing 0.008 to 0.022 as it locks |

### X · The Discs (10 stops, bumper before stop 9)

The first full color on the page arrives here, gold ahead of everything.

| Beat | On screen | Math |
| --- | --- | --- |
| 1 | The gold disc returns, alone, then the other five light in INK | Disc positions are The Question's six, scaled by 0.6 into the shell. Gold glow `ss(0, 0.8)`; the others `ss(0.6, 1.6)` |
| 2 | Broth particles stream into the discs | Pull toward the nearest disc center `c`: `acc = 0.02R^3 * (c - p) / (dist^2 + (0.05R)^2)`. A particle inside the disc radius is eaten and respawns at the shell wall while supply `1 - ss(1.5, 4)` lasts |
| 3 | Each disc grows by packing cells | Cell `m` sits at radius `0.006R * sqrt(m)` and angle `m * 137.508` degrees; cells shown `= floor(400 * ss(2, 4))` per disc |
| 4 | The pantry empties into them | Readout `stored on the leaf: mass × 2,000`, then `spent: N%` with `N = round(100 * ss(3.2, 4.2))` |
| 5 | The discs stretch and resolve into a wing pair, a leg, a compound eye and an antenna | Each cell eases from its packed point to a target point, delayed by `0.4 * hash(m)` of the ramp `ss(4.2, 5.2)`. Eye targets are a hexagonal grid, pitch `0.012R` |
| 6 | Pale wings, tiled one scale at a time | 2400 (1000 mobile) scales in offset rows, each a rounded rectangle `0.016R` by `0.022R` overlapping the row below by 35%, fill PAPER at alpha 0.85. Scales shown `= total * ss(5.2, 6.2)`, ordered by distance from the wing base |
| 7 | Gold comes in first, the light warm shades after it, the darks last | Scale `i` starts when `ss(6.2, 7.8) > q`, `q = 0.75 * (1 - Y) + 0.25 * d`, with `Y` the luminance of its final color and `d` its distance from the wing base, both 0 to 1. Warm scales go PAPER to GOLD, then GOLD to final, the second step trailing by 0.15 beat |
| 8 | A blue patch with no pigment in it | For scales in the patch, sample the gyroid `g = sin(X)*cos(Y) + sin(Y)*cos(Z) + sin(Z)*cos(X)` at the scale center, `X, Y = 2*pi*(x, y)/0.03R`, `Z = 0.6 * sin(2*pi*t/7)`. Color is thin-film: `lambda = 2 * 1.56 * 150nm * cos(theta)`, `theta = 0.35 * sin(2*pi*t/7)`, mapped 420nm `#4b3fd6`, 468nm `#2f6fe8`, 500nm `#2fb7d6`; brightness `ss(-0.2, 0.2, g)`. Show the two formulas in mono beside the patch |
| Bumper | The color finishes arriving across the whole wing |  |
| 9 | The six color names from Grayscale come back around the frame, and each empty box fills with its own hue | Same positions and drift as built in I. Boxes fill at `ss(8.6, 9.4)`, staggered 0.1 beat |
| 10 | The wings fold inside the shell outline. The Signal's wave runs in from the left and ends on the gold disc | Wave as built in V at 40% scale, alpha 0.5, its address marker landing on the disc |

Colors past gold, all proposals: wing field saffron `#f0962a` and vermilion `#d9542b`, veins and margins `#141210`, margin dots `#f3efe4`. The six names: vermilion `#e2452c`, ultramarine `#2b3fbf`, saffron `#f4a52a`, viridian `#2f8f72`, magenta `#c2328f`, cerulean `#3a8fd6`.

## Act IV: The Color

The Memory steps back to ink line with one gold mark, and Emergence brings the color out through the shell's own seams and ends on the title line alone.

### XI · The Memory (10 stops, no bumper)

Two drawings share the movement: a Y-shaped test tube for beats 1 to 4, and a life line for beats 5 to 10. The wings from The Discs are gone; the stage is INK on BG again.

The Y: stem from `(cx, cy + 0.8R)` up to the junction at `(cx, cy)`, two arms at 35 degrees either side of vertical, each `0.7R` long, tube width `0.14R`. Walls are 1.4px INK lines; the air inside is drawn as dashes moving toward the stem at 24px per second. The left arm carries the smell, drawn as puffs (soft discs, radius `0.03R`, alpha 0.25) riding the dashes. Stage labels: `the smell`, `clean air`.

| Beat | On screen | Math |
| --- | --- | --- |
| 1 | The empty Y, air moving |  |
| 2 | A five-segment caterpillar sits in the stem. A puff arrives, a shock follows, again and again, until it walks to the junction and turns up the clean arm | Shock: a WHITE zigzag across the body for 0.12s, 0.3s after each puff reaches it. Readout `pairings: n`. The turn is a cubic Bezier from stem to right arm, looping every 5s after `ss(1.6, 2)` |
| 3 | The whole drawing goes under the broth and comes back. A moth is in the stem. It turns up the same arm, along the same path | Broth overlay (The Broth's particles at 30%) alpha `sin(pi * ss(2.2, 2.9))`. Readout `days in the dark: N`, `N = round(30 * ss(2.2, 2.9))`. Moth: a body dot and two triangle wings, wing angle `0.6 * sin(2*pi*3t)`. The caterpillar's path stays as a dashed line and the moth flies it exactly |
| 4 | The shared path lights | Path stroke to WHITE, 2px, alpha `ss(3.3, 4)` |
| 5 | The Y folds down into a life line: five instar ticks, a dark block for the chrysalis, then open line. Two dots travel it. One was taught at the fifth tick and one at the third | Line from `cx - 1.0R` to `cx + 1.0R` at `cy`. Ticks at 8%, 18%, 28%, 38%, 48%; dark block 52% to 80%, filled `#151517` with the shell outline inside. Dot position `lerp(0, 1, ss(4.3, 5.8))`. The late-taught dot keeps a 3px GOLD core through the block and out. The early-taught dot keeps its mark across the fourth and fifth ticks, then fades inside the block: alpha `1 - ss(0.55, 0.75, position)` |
| 6 | A dashed rule marks where the study ends. Past it, lines are drawn by hand | Vertical rule at 84% with the label `the study ends here`. To its right every stroke gets a 1.2px hash jitter that re-rolls six times a second |
| 7 | The last ticks before the block brighten | Fourth and fifth ticks to alpha 1, the first three to 0.3 |
| 8 | The quoted word from the copy, stop 8, drifts into the dark block and comes apart there | The word is set in mono at alpha 0.8, moves at `0.08R` per second, and breaks into 60 particles at the block's center that fade over 1.5s |
| 9 | Three gold-cored dots leave the block on the hand-drawn side. Rings go out from the lead dot, and five dim dots turn and fall in behind it | Rings: radius `0.25R * frac(t/2.4)`, alpha to 0. Followers steer their heading toward the lead dot's at 0.8 per second, and their alpha rises 0.3 to 0.9 as they align |
| 10 | One unbroken line from caterpillar to moth, breathing | Line width `1.6 + 0.8 * sin(2*pi*t/6)` px along its whole length, the same 6-second breath as The Breath. A caterpillar is drawn at the left end and a moth at the right |

### XII · Emergence (16 stops, bumpers before stops 5 and 16)

The shell hangs at `k = 0.7` from the button on the branch, as The Spin left it. Until beat 10 the wing colors inside show at 35% saturation.

| Beat | On screen | Math |
| --- | --- | --- |
| 1 | The shell goes clear and the folded wings show through | Shell fill alpha `lerp(0.92, 0.08, ss(0.2, 1))`. Wings are The Discs' scale map at 28% size, pleated: `x' = 0.3x + 0.02R * tri(8y)` |
| 2 | Stillness. Three seams appear as dotted lines: one down the front from `s = 0.55` to 1, two around the head cap | Seam alpha `ss(1.4, 2)`. Ambient sway `0.02 * sin(2*pi*t/3.8)` rad |
| 3 | Air goes in through the pinholes and the body swells against the shell | Dots enter at the eighteen pinholes, 3 per second each. Body scale `1 + 0.09 * ss(2.2, 3) + 0.012 * sin(2*pi*1.5t)` |
| 4 | The seams glow and part. Beside the shell, the OUGHT box from Act I sits closed, with no seam anywhere on it | Seam stroke WHITE with bloom `10 * ss(3.2, 3.6)`; opening angle `0.5 * ss(3.4, 4)` rad. The crack follows the drawn seams exactly, with no branching, unlike the random crack in The Wall. Box at 18% scale, alpha `ss(3.6, 4)` |
| Bumper | The open shell, before anything comes out |  |
| 5 | It is out in under a minute and it looks wrong: swollen body, crumpled wings | Readout timer runs `0:00` to `0:48` in 4 seconds of clock. Abdomen ellipse `0.2R` by `0.11R`. Wings at 30% size with each vertex pushed `0.02R * (hash - 0.5)` |
| 6 | It grips the shell and hangs. The wings open as the veins fill | Expansion `E = ss(5.3, 7.5)`: wing size `lerp(0.3, 1, E)`, crumple times `1 - E`, vein ink drawn to a length fraction of `E^0.8` from the wing base, 2px. Abdomen height `lerp(0.11R, 0.06R, E)`. Pump: scale `1 + 0.01 * sin(2*pi*1.1t)` |
| 7 | Four red drops fall and stay | From the abdomen tip, 0.5s apart: `y = y1 + 0.5 * 1.8R * tau^2`. Each lands on a ground line at `cy + 1.05R` as an ellipse `0.02R` by `0.006R`, MECONIUM at alpha 0.9, at full saturation, and remains to the end of the movement |
| 8 | The wings open and close, slowly | Each wing's x-scale is `cos(0.6 + 0.6 * sin(2*pi*t/5))`. Readout `N h`, `N = round(4 * ss(7.2, 8.2))` |
| 9 | The four lamps from The Ought aim at the wings, then go out one at a time | Built lamp cones at alpha 0.05. They switch off at 9.5, 9.6, 9.7 and 9.8 |
| 10 | Gold. The dot band on the shell lights, then the gold in the wings comes to full | Twelve dots on an arc at `s = 0.18` plus four lower on the shell, radius `0.012R`, GOLD\_LIGHT core with GOLD glow, lit 60ms apart. Then gold-hued scales go to full saturation at `ss(10.3, 10.8)` |
| 11 | Every other color follows | Saturation of all scales `lerp(0.35, 1, ss(10.9, 11.6))` |
| 12 | It flies: off the shell, across three flowers, and it leaves one egg on a leaf like the one in the hero | Path over `p = ss(11.6, 12.8)`: `x = cx + 0.5R * sin(2*pi*p)`, `y = cy - 0.6R * p + 0.08R * sin(2*pi*3p)`. Wing x-scale `cos(0.9 * sin(2*pi*4t))`. Leaf edge as built in the hero, at the bottom of the frame |
| 13 | The empty shell, clear, on the same button. A thin mount frame and a label plate draw around it, and the lighthouse stands at the lower corner with its lamp passing over the shell | Sway `0.06 * sin(2*pi*t/2.6)` rad. Frame: 1.2px rectangle `0.9R` by `1.5R`, drawn in at `ss(12.8, 13.4)`; plate: a `0.3R` by `0.05R` outline with no text. Lighthouse unit `0.07R`, window GOLD, lamp `0.6 * sin(2*pi*t/9)`. Shell edge glint: alpha `max(0, cos(theta - thetaShell))^8` |
| 14 | Nine small marks light along the bottom, one per sentence of the recap: leaf, wave, walk, button, shell, broth, tree, gold disc, wings | Nine frames of `0.16R`, each a thumbnail of its scene's own drawing. Mark `j` lights at `ss(13.1 + 0.09j, 13.2 + 0.09j)` |
| 15 | The nine marks slide up into the shell outline and it holds them | Each mark eases to the shell's center over `ss(14.2, 15)` and shrinks to 0 |
| Bumper | The stage fades to BG | Global alpha `1 - ss(15.1, 15.8)` |
| 16 | The title line, centered, alone on the ground color | Nothing is drawn on the canvas |

After stop 16 comes the site's standard scrolly footer (series name and number, previous and next). It is outside this spec.

## Bumper map

Ten bumpers slow the scroll at the wound, the between-holds second, the broth, the arrival of color, the door and the last line. A bumper is an empty span with no card: the graphic keeps advancing on the beat, and one down press glides across it on the longer duration.

| Movement | Position | What it holds on | Desktop | Mobile | State |
| --- | --- | --- | --- | --- | --- |
| IV The Wall | After stop 2 | The skin splitting, before his room | 120vh | 100vh | Built |
| IV The Wall | After stop 13 | The room after the verdict line | 120vh | 100vh | Built |
| IV The Wall | After stop 17 | The door line, before the wall gives | 120vh | 100vh | Built |
| V The Signal | After stop 2 | The brake, before it lets go | 120vh | 100vh | Built |
| VII The Spin | Before stop 7 | One pixel of air between holds, clock at 15% | 140vh | 120vh | New |
| VIII The Broth | After stop 1 | The intact body, before it comes apart | 120vh | 100vh | New |
| VIII The Broth | After stop 4 | The lit shell and the dark one | 140vh | 120vh | New |
| X The Discs | Before stop 9 | Color finishing across the wing | 120vh | 100vh | New |
| XII Emergence | Before stop 5 | The open shell | 120vh | 100vh | New |
| XII Emergence | Before stop 16 | The fade to the ground color | 160vh | 140vh | New |

The Breath and The Memory have none. The four act title cards are full-viewport rests of their own.

## Acceptance checks

The preview passes when every line here is true on a desktop browser and a phone, in night and day mode.

- [ ] Copy matches the two source files word for word, quotation marks included, with no word alone on a last line at 360px, 768px and 1440px widths.
- [ ] Where the canvas shows words from the essay (The Broth 3, The Memory 8, the lamp labels in Emergence 9), they are read from the copy, so Emergence 9 uses that stop's four words.
- [ ] No gold appears outside the six rows of the gold thread table before beat 7 of The Discs, and the disc in The Question is the first gold on the page.
- [ ] The lighthouse is lit warm white in The Wall and gold from The Spin on; the lamp sweeps once every 9 seconds, crosses the walls, and holds on the spot as the wall gives.
- [ ] Every oscillation named in this spec is a sine computed in script from clock time.
- [ ] Down and up buttons, the arrow keys, Page keys and Space all step one stop; on mobile each card rests with its top at 52vh.
- [ ] All ten bumpers are present at the lengths in the map.
- [ ] Scrolling backward restores every scene: the hit counter resets, fallen skins and externals return, drops and stains clear above their beats.
- [ ] Reduced motion shows every end state with no falls, shakes or flashes.
- [ ] Day mode has no pure-white strokes and no bloom, and GOLD reads at 3 to 1 contrast or better on the day ground.
- [ ] `npm run og:scrollies` produces the share image from The Discs at beat 7.3.
- [ ] The page holds 30fps or better on a mid-range phone through The Broth and The Discs.

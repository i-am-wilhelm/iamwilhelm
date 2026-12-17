/**
 * Mounts a Futurist page from its approved source file, the way
 * src/lib/seen.ts mounts the Seen batch. The source
 * (_incoming/futurist-essays/<slug>.html) is a whole document: its own
 * palette, markup, stylesheet and one script. It ships as it is, checked
 * against its approved hash (src/config/futurist.ts); this function makes
 * only the changes a page needs to live on the site:
 *
 *   - the Google Fonts links become the site's self-hosted files, the same
 *     files Google serves, declared under the same family names, weights
 *     and unicode-range;
 *   - the head gains what Poem.astro gives Everyone, Searchable: the full
 *     title, the description, the canonical URL, theme colour, icons, feeds,
 *     the link to the plain-text twin, the share card (the page's own
 *     render, public/og/<slug>.jpg) and the Article schema;
 *   - LINKS holds the two cross-links between Face Forward and The
 *     Receipts, each one a named, exact replacement (Depth Chart and
 *     Quantum Banking have none);
 *   - FIXES holds the repairs made since the files were approved, each one
 *     a named, exact replacement (the source files stay as approved), and
 *     for Quantum Banking the sentences its plain-text twin reads for the
 *     two rigs and the mark that leaves its counter out of the share card;
 *   - the links back, as Everyone, Searchable carries them: the series label
 *     (to the series index), the byline (to the foyer) and the way back to
 *     the Gallery, set in a line of the page's own masthead (`back`);
 *   - the shared foot (ScrollFoot). The document comes back in two halves,
 *     split where the foot goes, and the page file renders the component
 *     between them; FOOT_CSS dresses it for each page;
 *   - the scroll kit (src/lib/scroll-kit.ts): the pager's up and down
 *     buttons and keys at the end of the body, and the bumpers' rules and
 *     script, inert on a page with no bumpers.
 *
 * No wrapper element is added around the page.
 * Anything the function expects and does not find stops the build, so a
 * changed source file cannot ship half-mounted.
 *
 * The So-Called Count (Living Legends No. 1, filed as Mythmaking No. 3)
 * arrived the same way, as one whole document, so it is mounted here too.
 * Its source is filed where it arrived (_incoming/mythmaking/, the `dir` on
 * its entry in src/config/futurist.ts); the series label, the feed and the
 * foot follow its gallery entry, as they do for every page. Cannot Be
 * Uninstalled (Living Legends No. 2) is filed and mounted the same way.
 */
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { FUTURIST_SOURCES, type FuturistSlug } from '../config/futurist';
import { ogImage } from '../config/og';
import { series as registry } from '../config/series';
import { FEEDS, SITE_NAME, SITE_URL } from '../config/site';
import { graph, jsonLdScript, relMeHtml, scrollyTitle } from './schema';
import { getPiece, getPieces } from './pieces';
import { breadcrumbScript, pieceTrail } from './crumbs';
import { mountScrollKit } from './scroll-kit';

const LATIN =
  'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD';
const face = (family: string, weight: number, file: string) =>
  `@font-face{font-family:'${family}';font-style:normal;font-weight:${weight};font-display:swap;src:url('/fonts/${file}.woff2') format('woff2');unicode-range:${LATIN}}`;
/* Free Won't: variable files (a weight range), an italic, and the greek and
   greek-ext subsets its Greek words are set in, each under the
   unicode-range Google declares for that subset. */
const GREEK = 'U+0370-0377, U+037A-037F, U+0384-038A, U+038C, U+038E-03A1, U+03A3-03FF';
const GREEK_EXT = 'U+1F00-1FFF';
/* The So-Called Count: the latin-ext and math subsets, under the ranges Google declares for them. */
const LATIN_EXT =
  'U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C0, U+2113, U+2C60-2C7F, U+A720-A7FF';
const MATH =
  'U+0302-0303, U+0305, U+0307-0308, U+0310, U+0312, U+0315, U+031A, U+0326-0327, U+032C, U+032F-0330, U+0332-0333, U+0338, U+033A, U+0346, U+034D, U+0391-03A1, U+03A3-03A9, U+03B1-03C9, U+03D1, U+03D5-03D6, U+03F0-03F1, U+03F4-03F5, U+2016-2017, U+2034-2038, U+203C, U+2040, U+2043, U+2047, U+2050, U+2057, U+205F, U+2070-2071, U+2074-208E, U+2090-209C, U+20D0-20DC, U+20E1, U+20E5-20EF, U+2100-2112, U+2114-2115, U+2117-2121, U+2123-214F, U+2190, U+2192, U+2194-21AE, U+21B0-21E5, U+21F1-21F2, U+21F4-2211, U+2213-2214, U+2216-22FF, U+2308-230B, U+2310, U+2319, U+231C-2321, U+2336-237A, U+237C, U+2395, U+239B-23B7, U+23D0, U+23DC-23E1, U+2474-2475, U+25AF, U+25B3, U+25B7, U+25BD, U+25C1, U+25CA, U+25CC, U+25FB, U+266D-266F, U+27C0-27FF, U+2900-2AFF, U+2B0E-2B11, U+2B30-2B4C, U+2BFE, U+3030, U+FF5B, U+FF5D, U+1D400-1D7FF, U+1EE00-1EEFF';
const faceOf = (family: string, style: 'normal' | 'italic', weight: string, file: string, range = LATIN) =>
  `@font-face{font-family:'${family}';font-style:${style};font-weight:${weight};font-display:swap;src:url('/fonts/${file}.woff2') format('woff2');unicode-range:${range}}`;
/* Each family a Google Fonts link in the source files asks for, and the
   faces it stood for: one per weight asked for, as Google declares them (a
   variable file is named once per weight). Depth Chart asks for its three
   families in one link; Quantum Banking asks for the same three, the same
   way. */
const FACES: Record<string, string[]> = {
  'Big+Shoulders+Display:wght@600;700;800;900': [600, 700, 800, 900].map((w) =>
    face('Big Shoulders Display', w, 'big-shoulders-display-latin-wght-normal'),
  ),
  'Public+Sans:wght@400;500;600;700': [400, 500, 600, 700].map((w) => face('Public Sans', w, 'public-sans-latin-wght-normal')),
  'Black+Ops+One': [face('Black Ops One', 400, 'black-ops-one-latin-400-normal')],
  'IBM+Plex+Mono:wght@400;500;600': [400, 500, 600].map((w) => face('IBM Plex Mono', w, `ibm-plex-mono-latin-${w}-normal`)),
  'Doto:wght@700;900': [700, 900].map((w) => face('Doto', w, 'doto-latin-wght-normal')),
  'Barlow+Condensed:wght@600;800': [600, 800].map((w) => face('Barlow Condensed', w, `barlow-condensed-latin-${w}-normal`)),
  'DM+Mono:wght@400;500': [400, 500].map((w) => face('DM Mono', w, `dm-mono-latin-${w}-normal`)),
  'Public+Sans:wght@400;600;700': [400, 600, 700].map((w) => face('Public Sans', w, 'public-sans-latin-wght-normal')),
  /* Free Won't asks for its three families in one link. */
  'Alegreya:ital,wght@0,400..900;1,400..900': [
    faceOf('Alegreya', 'normal', '400 900', 'alegreya-latin-wght-normal'),
    faceOf('Alegreya', 'italic', '400 900', 'alegreya-latin-wght-italic'),
    faceOf('Alegreya', 'normal', '400 900', 'alegreya-greek-wght-normal', GREEK),
    faceOf('Alegreya', 'normal', '400 900', 'alegreya-greek-ext-wght-normal', GREEK_EXT),
  ],
  'Newsreader:ital,opsz,wght@0,6..72,400..600;1,6..72,400..600': [
    faceOf('Newsreader', 'normal', '400 600', 'newsreader-latin-opsz-normal'),
    faceOf('Newsreader', 'italic', '400 600', 'newsreader-latin-opsz-italic'),
  ],
  'Courier+Prime:wght@400;700': [400, 700].map((w) => face('Courier Prime', w, `courier-prime-latin-${w}-normal`)),
  /* Nine Locks asks for its three families in one link: Oxanium for the
     titles, Exo 2 for the text, JetBrains Mono for the readouts and for
     every label its canvases set (ctx.font names it). Variable latin files,
     named once per weight asked for. */
  'Exo+2:wght@500;700': [500, 700].map((w) => face('Exo 2', w, 'exo-2-latin-wght-normal')),
  'Oxanium:wght@700;800': [700, 800].map((w) => face('Oxanium', w, 'oxanium-latin-wght-normal')),
  'JetBrains+Mono:wght@500;700': [500, 700].map((w) => face('JetBrains Mono', w, 'jetbrains-mono-latin-wght-normal')),
  /* The So-Called Count asks for its six families in one link: the
     Mythmaking faces Questions Wearing Teeth declares (Bodoni Moda, Literata,
     Martian Mono, GFS Didot; the same files, subsets and ranges), Pinyon
     Script for the clerk's hand, new here, and VT323 for the green cursor
     in the empty frame at the end (the face Cannot Be Uninstalled's link
     declares, below). Its canvas sets ctx.font by these family names. The
     transliterations (xērion, phēmē, sēma) need the latin-ext subsets, the
     Greek headwords GFS Didot's greek files.
     Bodoni Moda is the sturdy cut (public/fonts/README.md): the optical
     size is pinned low in the files themselves, so the title, the alias
     line and every date and word the canvas sets in it keep hairlines that
     read. The file's own "opsz" settings have nothing left to move. */
  'Bodoni+Moda:ital,opsz,wght@0,6..96,400..700;1,6..96,400..700': (['normal', 'italic'] as const).flatMap((st) => [
    faceOf('Bodoni Moda', st, '400 900', `bodoni-moda-sturdy-math-wght-${st}`, MATH),
    faceOf('Bodoni Moda', st, '400 900', `bodoni-moda-sturdy-latin-ext-wght-${st}`, LATIN_EXT),
    faceOf('Bodoni Moda', st, '400 900', `bodoni-moda-sturdy-latin-wght-${st}`),
  ]),
  'Literata:ital,opsz,wght@0,7..72,400;0,7..72,500;1,7..72,400': (['normal', 'italic'] as const).flatMap((st) => [
    faceOf('Literata', st, '200 900', `literata-greek-ext-opsz-${st}`, GREEK_EXT),
    faceOf('Literata', st, '200 900', `literata-greek-opsz-${st}`, GREEK),
    faceOf('Literata', st, '200 900', `literata-latin-ext-opsz-${st}`, LATIN_EXT),
    faceOf('Literata', st, '200 900', `literata-latin-opsz-${st}`),
  ]),
  'Martian+Mono:wght@400;500': [
    faceOf('Martian Mono', 'normal', '100 800', 'martian-mono-latin-ext-wght-normal', LATIN_EXT),
    faceOf('Martian Mono', 'normal', '100 800', 'martian-mono-latin-wght-normal'),
  ],
  'GFS+Didot': [
    faceOf('GFS Didot', 'normal', '400', 'gfs-didot-greek-ext-400-normal', GREEK_EXT),
    faceOf('GFS Didot', 'normal', '400', 'gfs-didot-greek-400-normal', GREEK),
    faceOf('GFS Didot', 'normal', '400', 'gfs-didot-latin-400-normal'),
  ],
  'Pinyon+Script': [
    faceOf('Pinyon Script', 'normal', '400', 'pinyon-script-latin-ext-400-normal', LATIN_EXT),
    faceOf('Pinyon Script', 'normal', '400', 'pinyon-script-latin-400-normal'),
  ],
  /* Cannot Be Uninstalled asks for four families in one link: IBM Plex Mono
     for the Record (the files Depth Chart's link already declares), IM Fell
     English and its small caps for the Legend, and VT323 for the terminal. */
  'IM+Fell+English:ital@0;1': [
    faceOf('IM Fell English', 'normal', '400', 'im-fell-english-latin-400-normal'),
    faceOf('IM Fell English', 'italic', '400', 'im-fell-english-latin-400-italic'),
  ],
  'IM+Fell+English+SC': [faceOf('IM Fell English SC', 'normal', '400', 'im-fell-english-sc-latin-400-normal')],
  'VT323': [faceOf('VT323', 'normal', '400', 'vt323-latin-400-normal')],
};

/**
 * The only copy edits: [what, the exact source text, its replacement].
 * The link in The Receipts' header takes the line's own colour and no
 * underline, so the line looks as it did.
 */
const LINKS: Partial<Record<FuturistSlug, [string, string, string]>> = {
  'face-forward': [
    'the footer note',
    'The channels, sponsors and videos on this page are invented.</p>',
    'The channels, sponsors and videos on this page are invented. The receipts behind section 2 have their own page: <a href="/gallery/the-receipts/">The Receipts</a>.</p>',
  ],
  'the-receipts': [
    'the header line',
    '<p class="sub">FACE FORWARD · REGISTER 01</p>',
    '<p class="sub"><a href="/gallery/face-forward/" style="color:inherit;text-decoration:none">FACE FORWARD</a> · REGISTER 01</p>',
  ],
};

/**
 * The series as the two Saint-Germain pages print it in their own text, which
 * was written when they were Mythmaking No. 3 and 4: the line above the
 * colophon, and the So-Called Count's link to its sequel on its last card.
 * Since 15 Dec 2026 they are Living Legends No. 1 and 2, so both are printed
 * from the gallery entries (series, number, the previous piece in the same
 * series), as the eyebrow already is (`back` below), and a later move
 * changes no text here. SERIES_LINES holds each page's exact source line;
 * SEQUELS the exact source link and the piece it names.
 */
const SERIES_LINES: Partial<Record<FuturistSlug, string>> = {
  'the-so-called-count': '<p class="series">Mythmaking · No. 3 · Previous: Questions Wearing Teeth</p>',
  'cannot-be-uninstalled': '<p class="series">Mythmaking · No. 4 · Previous: The So-Called Count</p>',
};
const SEQUELS: Partial<Record<FuturistSlug, [string, FuturistSlug]>> = {
  'the-so-called-count': ['<a href="/gallery/cannot-be-uninstalled/">Mythmaking No. 4 · <i>Cannot Be Uninstalled</i></a>', 'cannot-be-uninstalled'],
};

/**
 * Repairs to single pages: [what, the exact source text, its replacement].
 *
 * Face Forward: the hero's two columns were the headline's full width plus
 * a fixed 34rem panel, which is wider than the hero's own 68rem box, so the
 * livestream panel ran past the right edge of any window under about 1220px
 * and sat off-centre above that. The panel column now takes the room that
 * is left, and the two columns start only where both fit (1088px, the
 * hero's full width); below that the hero stacks as it does on a phone.
 *
 * The Receipts: the register counted the first item as rung up on load,
 * before any scrolling, so it never showed "ITEM 00/14 · SCROLL TO RING
 * UP". Items now ring up only once the reader has scrolled.
 *
 * Quantum Banking: one line of CSS, described at its entry.
 */
const FIXES: Record<FuturistSlug, [string, string, string][]> = {
  'face-forward': [
    [
      "the hero's two-column rule",
      '  .hero { grid-template-columns: 1fr 34rem; align-items: end; padding-top: 64px; column-gap: 40px; }\n  .hero .hint { grid-column: 1 / -1; }\n',
      '  .hero { padding-top: 64px; }\n',
    ],
    [
      'the end of the wide-screen rules',
      '  .card { margin: 0; max-width: 30rem; }\n}\n',
      '  .card { margin: 0; max-width: 30rem; }\n}\n' +
        '/* site: the hero goes two-up only where both columns fit (src/lib/futurist.ts) */\n' +
        '@media (min-width: 1088px) {\n' +
        '  .hero { grid-template-columns: min-content minmax(0, 1fr); align-items: end; column-gap: 40px; }\n' +
        '  .hero .hint { grid-column: 1 / -1; }\n' +
        '}\n',
    ],
  ],
  'the-receipts': [
    [
      "the register's ring-up test",
      '      if (items[i].getBoundingClientRect().top < line) {',
      '      if ((window.pageYOffset || document.documentElement.scrollTop || 0) > 0 && items[i].getBoundingClientRect().top < line) {',
    ],
  ],
  'depth-chart': [],
  /* Free Won't ships as delivered: its file already carries the twin's
     sentences (data-twin), the share-card frame (data-og-frame) and the
     marks that keep its top bar out of both. One line added since it was
     hung, at the owner's direction (9 December 2026): "Every gap you leave
     unclaimed is ad space.", as its own beat just before "Will lives in the
     veto." in Chapter II, so the chapter turns from threat to answer: the
     gap left unclaimed is sold, and the veto claims it back. To give it a
     beat of its own the veto card is cut in two where the new line goes;
     the copy on either side is the file's, word for word, in the order the
     file has it. The new line and "Will lives in the veto." are each a card
     of their own, set as the file sets its pull lines (.card .big), and all
     three cards keep the veto's sky (data-k="veto"), so the rails stay up
     through the beat. A small bumper before the new line slows the scroll
     into it; its thread is left out, since the sky behind is already moving
     and the thread would stand on the trace. */
  'free-wont': [
    [
      'the veto card',
      '      <div class="step" data-k="veto"><div class="card"><p>So the will keeps hours. It is open while an impulse is still climbing, and it closes a fifth of a second before the body commits.</p><p>Free will only exists in the present moment.</p><p class="big">Will lives in the veto.</p></div></div>\n',
      '      <div class="step" data-k="veto"><div class="card"><p>So the will keeps hours. It is open while an impulse is still climbing, and it closes a fifth of a second before the body commits.</p><p>Free will only exists in the present moment.</p></div></div>\n' +
        '      <div data-bumper data-bumper-thread="off"></div>\n' +
        '      <div class="step" data-k="veto"><div class="card"><p class="big">Every gap you leave unclaimed is ad space.</p></div></div>\n' +
        '      <div class="step" data-k="veto"><div class="card"><p class="big">Will lives in the veto.</p></div></div>\n',
    ],
  ],
  /* Nine Locks ships as delivered: its file already carries the twin's
     sentences (data-twin on the hero sky, each drawing and the two key
     readouts), the marks that keep its chapter rail out of the share card
     and the twin, and the kit's own markup (cards as .step, a small bumper
     between two cards, a gate before each chapter as a bumper, four of
     them big). One repair since it was hung, at the owner's direction: the
     source ledger's "FCMP++ testing, November 2026" entry is taken out,
     its page (wearethefrontier.org) having been removed (410 Gone on
     7 December 2026). The sentence it stood behind keeps the entry above
     it, "Monero under the hood: rings and FCMP++ status". */
  'nine-locks': [
    [
      'the removed FCMP++ testing source',
      '    <li><a href="https://wearethefrontier.org/world/2026/11/29/monero-fcmp-privacy-upgrade-stress-testing">FCMP++ testing, November 2026</a></li>\n',
      '',
    ],
  ],
  /* The So-Called Count ships as delivered. The three weight repairs it
     carried until the refresh of 9 December 2026 (the title, the alias
     line under it and the closing heading, raised from 400 to 540, 520 and
     540 so the Bodoni's hairlines read on a screen) are now set in the
     source itself, on top of the sturdy cut the page loads (the font table
     above). Its file already carries the share-card frame (data-og-frame
     on the cover, with the title's written insertion shown whole under
     `og`) and the marks that keep its HUD out of the card and its HUD and
     control docks out of the twin. */
  'the-so-called-count': [],
  /* Cannot Be Uninstalled ships as delivered: its file already carries the
     share-card frame (data-og-frame on the cold open, with the title's
     strike finished and the cursors still showing under `og`), the twin's
     sentences (role="img" labels on the opening terminal and the closing
     portrait; the case board is a canvas the twin leaves out, and every
     exhibit on it is told in its card) and the mark that keeps its top bar
     out of both. The reader tally is gone from the page since the refresh
     of 9 December 2026 (it never ran off Claude), so there is nothing left
     to hide. */
  'cannot-be-uninstalled': [],
  /* Quantum Banking: the hero rosette is drawn once, at load, into a canvas
     sized to the hero as it stands then, and the canvas is shown at the
     hero's full size. On a phone the web fonts arrive after that and the
     hero grows 3 to 10% taller (the headline and lead re-wrap), so the
     drawing was stretched tall and the rings went oval until the next
     resize. The canvas now keeps its drawing's proportions and covers the
     hero, so the rings stay round. CSS only; where the drawing already
     matches the hero (768px up, or fonts already cached) nothing changes. */
  'quantum-banking': [
    [
      'the end of the stylesheet',
      '</style>\n</head>',
      '/* site: the rosette keeps its proportions when the fonts settle the hero (src/lib/futurist.ts) */\n' +
        '.hero canvas { object-fit: cover; }\n' +
        '</style>\n</head>',
    ],
    /* The share card only: at 1200x630 the twin counter (fixed to the
       bottom edge) cut through the last line of the lead, so the card
       leaves the counter out and shows the whole hero. The mark does
       nothing on the page itself (scripts/og-scrollies.mjs reads it). */
    ['the twin counter', '<div class="counter" aria-hidden="true">', '<div class="counter" aria-hidden="true" data-og-hide>'],
    /* The plain-text twin is the page without its script, so the two rigs
       read as their unfilled placeholders ("$0 credit resting on one $100
       token", "Saved per month $0") and the six streams, which are labels,
       were not read at all. Each part carries the twin's sentence for it
       (data-twin, which the page itself never shows): the page's own
       labels and the readings its own arithmetic gives at the settings it
       opens on. */
    [
      "the chain's bars",
      '      <div class="hops" id="hops"></div>\n',
      '      <div class="hops" id="hops" data-twin="Two sliders set the haircut at each hop, from 2% to 50%, and the times the token is re-pledged, from 1 to 8. A row of bars follows them: the $100 token, then one bar for each loan made against it. At a 15% haircut and four re-pledgings the loans are $85, $72, $61 and $52."></div>\n',
    ],
    [
      "the chain's totals",
      '      <div class="sum">\n',
      '      <div class="sum" data-twin="At that setting, $271 of credit rests on one $100 token, and the ceiling if the chain never stopped is $567.">\n',
    ],
    [
      'the data streams',
      '      <ul class="streams" id="streams">\n',
      '      <ul class="streams" id="streams" data-twin="Six data streams, each a checkbox with the monthly saving it buys. Purchase history (member pricing on groceries and fuel), $85. Location and driving (telematics insurance rate), $60. Verified-identity wallet (lower payment and transfer fees), $25. Home energy meter (utility credit for load sharing), $30. Wearable and pharmacy feed (health premium discount), $70. Contacts and referrals (sign-up and streak bonuses), $20. The first three start ticked.">\n',
    ],
    [
      "the veil's meters",
      '      <div class="twin-out">\n',
      '      <div class="twin-out" data-twin="Two meters and a sentence follow the ticks. With the first three streams ticked: saved per month, $170 of $290; twin completeness, 50%; “$2,040 a year saved. The veil on the rest costs $1,440 a year.” With none ticked: “Full veil. You pay list price on everything: $3,480 a year for privacy.” With all six: “Full collector. $3,480 a year saved, and the twin is complete.”">\n',
    ],
  ],
};

/**
 * Where the shared foot goes, and how it sits on each page. The foot
 * inherits the page's colour and face; these rules give it what each page
 * needs beyond that.
 *
 * Face Forward: inside <main>, after the page's own footer, so it rides
 * above the sky canvas like every card. The sky is bright morning by then,
 * so the foot takes the cards' dark panel.
 *
 * The Receipts: after <main>, on the counter below the tape, in the paper
 * colour. It gives up ScrollFoot's z-index so the register bar (fixed,
 * later in the page) always rides above it, and it ends with the same
 * clearance the page leaves for the bar under the tape.
 *
 * Depth Chart: after <main>, on the log sheet under the sources, in the
 * sheet's 44rem column, with its small type in the page's mono. It gives up
 * ScrollFoot's z-index so the rig readout (fixed, later in the page) always
 * rides above it; the body's own bottom padding already keeps the readout
 * clear of the foot's last line.
 *
 * Quantum Banking: the page has no <main>, so the foot follows the last
 * sheet, the sources, on the paper ledger, set like Depth Chart's (same
 * 44rem column, same mono). It gives up ScrollFoot's z-index so the twin
 * counter (fixed, later in the page) always rides above it; the body's own
 * bottom padding keeps the counter clear of the foot's last line.
 *
 * Nine Locks: after the page's own footer, described at its entry.
 *
 * Free Won't: inside the page's closing band, after the sources, so it
 * sits on the band's opaque ground above the fixed sky and takes the
 * page's colours as they turn from night to daylight. It runs the width of
 * the sources column, and its small labels are set bold like every other
 * label on the page.
 *
 * The So-Called Count: inside the Cairns, after the colophon, on the end
 * matter's dark ground above the fixed canvas, in the Cairns' 760px column,
 * with its small type in the page's mono.
 *
 * Cannot Be Uninstalled: inside <main>, after the page's own footer (the
 * sources, the crisis line and the credits), with its small type in the
 * Record's mono. Since the refresh of 9 December 2026 <main> has no column
 * of its own and the case board is a fixed canvas behind everything, so
 * the foot takes the footer's ground (the night), its side margins and
 * its rule, and reads as the footer's last band in either mode.
 */
/* The source text the foot follows: [what, the exact text]. */
const FOOT_AFTER: Record<FuturistSlug, [string, string]> = {
  'face-forward': ["the page's own footer", '</footer>\n'],
  'the-receipts': ['the end of <main>', '</main>\n'],
  'depth-chart': ['the end of <main>', '</main>\n'],
  'quantum-banking': ['the end of the sources sheet', '    </ol>\n  </div>\n</section>\n'],
  'free-wont': ['the end of the sources', 'reading of each source.</p>\n  </section>\n'],
  'nine-locks': ["the page's own footer", '</footer>\n'],
  'the-so-called-count': ['the colophon', 'checked against the sources listed.</p>\n'],
  'cannot-be-uninstalled': ["the page's own footer", '</footer>\n'],
};
const FOOT_CSS: Record<FuturistSlug, string> = {
  'face-forward':
    '.scroll-foot.site-foot{--log:var(--body);width:calc(100% - 32px);max-width:66rem;margin:0 auto 56px;padding-left:20px;padding-right:20px;' +
    'background:rgba(9,13,26,0.92);border:1px solid rgba(236,230,216,0.14);border-radius:4px;color:var(--bone)}',
  'the-receipts':
    '.scroll-foot.site-foot{--log:var(--body);z-index:auto;max-width:30rem;margin-top:0;padding-bottom:104px;color:var(--paper)}',
  'depth-chart': '.scroll-foot.site-foot{--log:var(--mono);z-index:auto;max-width:44rem;margin-top:0;border-top-color:var(--rule)}',
  'quantum-banking': '.scroll-foot.site-foot{--log:var(--mono);z-index:auto;max-width:44rem;margin-top:0;border-top-color:var(--rule)}',
  'free-wont':
    '.scroll-foot.site-foot{--log:var(--typed);max-width:1240px;margin-top:0;padding-left:0;padding-right:0;border-top-color:var(--rule)}' +
    '.scroll-foot.site-foot .scroll-foot__k,.scroll-foot.site-foot .scroll-foot__status,.scroll-foot.site-foot .scroll-foot__btn,' +
    '.scroll-foot.site-foot .scroll-foot__next-label,.scroll-foot.site-foot .scroll-foot__commission,.scroll-foot.site-foot .scroll-foot__door{font-weight:700;opacity:.92}',
  /* Nine Locks: after the page's own footer (the sources), on the page's
     black, above the data rain that runs behind everything, in the
     footer's 66rem column, with its small type in the page's mono. */
  'nine-locks':
    '.scroll-foot.site-foot{--log:var(--mono);position:relative;z-index:1;max-width:none;margin-top:0;padding-left:max(20px,calc(50% - 33rem));padding-right:max(20px,calc(50% - 33rem));' +
    'background:var(--bg);color:var(--ink);border-top-color:var(--line)}',
  'the-so-called-count':
    '.scroll-foot.site-foot{--log:var(--mono);max-width:760px;margin-top:6vh;padding-left:0;padding-right:0;color:var(--bone);border-top-color:rgba(217,181,90,.3)}',
  'cannot-be-uninstalled':
    '.scroll-foot.site-foot{--log:var(--font-record);max-width:none;margin-top:0;padding-left:max(5vw,16px);padding-right:max(5vw,16px);' +
    'background:var(--night);color:var(--text);border-top-color:var(--line)}',
};
const FOOT_MARK = '<!--futurist:foot-->';

/**
 * The links back, in the page's own masthead: [what, the exact source
 * text, its replacement]. The Gallery link is hidden in the share image
 * (data-og-hide), like Everyone, Searchable's, and left out of the twin.
 */
const back = (slug: FuturistSlug, label: string, href: string): [string, string, string] => {
  const a = 'style="color:inherit;white-space:nowrap"';
  if (slug === 'cannot-be-uninstalled') {
    return [
      'the eyebrow',
      '  <p class="eyebrow">Mythmaking · No. 4 · By Michael Wilhelm</p>\n',
      `  <p class="eyebrow"><a href="${href}" ${a}>${esc(label)}</a> · <span style="white-space:nowrap">By <a href="/" rel="author" ${a}>Michael Wilhelm</a></span>` +
        `<span data-og-hide data-twin-skip> · <a href="/gallery/" ${a}>The Gallery</a></span></p>\n`,
    ];
  }
  if (slug === 'the-so-called-count') {
    return [
      'the eyebrow',
      '    <div class="eyebrow">Mythmaking · No. 3 · By Michael Wilhelm</div>\n',
      `    <div class="eyebrow"><a href="${href}" ${a}>${esc(label)}</a> · <span style="white-space:nowrap">By <a href="/" rel="author" ${a}>Michael Wilhelm</a></span>` +
        `<span data-og-hide data-twin-skip> · <a href="/gallery/" ${a}>The Gallery</a></span></div>\n`,
    ];
  }
  if (slug === 'nine-locks') {
    return [
      'the byline',
      '    <p class="by">By Michael Wilhelm · December 2026</p>\n',
      `    <p class="by"><a href="${href}" ${a}>${esc(label)}</a> · <span style="white-space:nowrap">By <a href="/" rel="author" ${a}>Michael Wilhelm</a></span> · December 2026` +
        `<span data-og-hide data-twin-skip> · <a href="/gallery/" ${a}>The Gallery</a></span></p>\n`,
    ];
  }
  if (slug === 'free-wont') {
    return [
      'the kicker',
      '  <p class="kicker"><span>By Michael Wilhelm</span><span>November 2026</span></p>\n',
      `  <p class="kicker"><span><a href="${href}" ${a}>${esc(label)}</a></span><span>By <a href="/" rel="author" ${a}>Michael Wilhelm</a></span><span>November 2026</span>` +
        `<span data-og-hide data-twin-skip><a href="/gallery/" ${a}>The Gallery</a></span></p>\n`,
    ];
  }
  if (slug === 'depth-chart') {
    return [
      'the hero tag',
      '    <p class="tag">Borehole log &middot; The new money &middot; Logged 14 Nov 2026</p>\n',
      '    <p class="tag">Borehole log &middot; The new money &middot; Logged 14 Nov 2026</p>\n' +
        `    <p class="tag"><a href="${href}" ${a}>${esc(label)}</a> &middot; <span style="white-space:nowrap">By <a href="/" rel="author" ${a}>Michael Wilhelm</a></span>` +
        `<span data-og-hide data-twin-skip> &middot; <a href="/gallery/" ${a}>The Gallery</a></span></p>\n`,
    ];
  }
  if (slug === 'quantum-banking') {
    return [
      'the hero tag',
      '    <p class="tag">Money file · status checked 14 November 2026</p>\n',
      '    <p class="tag">Money file · status checked 14 November 2026</p>\n' +
        `    <p class="tag"><a href="${href}" ${a}>${esc(label)}</a> · <span style="white-space:nowrap">By <a href="/" rel="author" ${a}>Michael Wilhelm</a></span>` +
        `<span data-og-hide data-twin-skip> · <a href="/gallery/" ${a}>The Gallery</a></span></p>\n`,
    ];
  }
  if (slug === 'face-forward') {
    return [
      'the byline',
      '<p class="by">By Michael Wilhelm</p>',
      `<p class="by">By <a href="/" rel="author" ${a}>Michael Wilhelm</a> · <a href="${href}" ${a}>${esc(label)}</a>` +
        `<span data-og-hide data-twin-skip> · <a href="/gallery/" ${a}>The Gallery</a></span></p>`,
    ];
  }
  return [
    'the printed line',
    '<p class="sub">PRINTED 11/10/2026 · 14 ITEMS</p>\n',
    '<p class="sub">PRINTED 11/10/2026 · 14 ITEMS</p>\n' +
      `      <p class="sub"><a href="${href}" ${a}>${esc(label.toUpperCase())}</a> · <span style="white-space:nowrap">BY <a href="/" rel="author" ${a}>MICHAEL WILHELM</a></span>` +
      `<span data-og-hide data-twin-skip> · <a href="/gallery/" ${a}>THE GALLERY</a></span></p>\n`,
  ];
};

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Replace exactly one occurrence, or stop the build. */
function swap(html: string, find: string, put: string, what: string, slug: string): string {
  const parts = html.split(find);
  if (parts.length !== 2) throw new Error(`futurist: ${slug}: expected ${what} once in the source file, found it ${parts.length - 1} times.`);
  return parts.join(put);
}

export function futuristSource(slug: FuturistSlug): string {
  const { dir = 'futurist-essays' } = FUTURIST_SOURCES[slug] as { dir?: string };
  const bytes = readFileSync(resolve(process.cwd(), '_incoming', dir, `${slug}.html`));
  const sha = createHash('sha256').update(bytes).digest('hex');
  if (sha !== FUTURIST_SOURCES[slug].sha256) {
    throw new Error(`futurist: ${slug}: the source file is not the approved one (sha256 ${sha.slice(0, 16)}…).`);
  }
  return bytes.toString('utf8');
}

/** The page in two halves: everything before the shared foot, and everything after it. */
export async function futuristDocument(slug: FuturistSlug): Promise<[string, string]> {
  let html = futuristSource(slug);
  const { night, preload } = FUTURIST_SOURCES[slug];
  const piece = await getPiece(slug);
  const { title, description } = piece;
  if (!piece.series) throw new Error(`futurist: ${slug}: the gallery entry needs a series.`);
  const s = registry[piece.series];

  /* Fonts: the site's copies, under the names the stylesheet already uses. */
  html = swap(html, '<link rel="preconnect" href="https://fonts.googleapis.com">\n', '', 'the fonts.googleapis.com preconnect', slug);
  html = swap(html, '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n', '', 'the fonts.gstatic.com preconnect', slug);
  const faces: string[] = [];
  html = html.replace(/<link href="https:\/\/fonts\.googleapis\.com\/css2\?((?:family=[^"&]+&)+)display=swap" rel="stylesheet">\n/g, (_m, query: string) => {
    const first = faces.length === 0;
    for (const part of query.split('&').filter(Boolean)) {
      const family = part.replace(/^family=/, '');
      if (!FACES[family]) throw new Error(`futurist: ${slug}: no self-hosted copy of ${family}.`);
      faces.push(...FACES[family]);
    }
    return first ? '<!--futurist-fonts-->' : '';
  });
  if (/fonts\.g(oogleapis|static)\.com/.test(html)) throw new Error(`futurist: ${slug}: a Google Fonts reference was left in the page.`);
  html = swap(
    html,
    '<!--futurist-fonts-->',
    `<style>\n${faces.join('\n')}\n/* site: the shared foot on this page (src/lib/futurist.ts) */\n${FOOT_CSS[slug]}\n</style>\n`,
    'the Google Fonts stylesheet links',
    slug,
  );

  /* Head: where the page lives, how it shares, what it is (as Poem.astro). */
  const canonical = new URL(piece.path, SITE_URL).href;
  const image = ogImage(piece.ogPath);
  const fullTitle = `${title} · ${s.title} · ${SITE_NAME}`;
  /* The <title> keeps the name inside Google's 60 characters (src/lib/schema.ts); the share card keeps the full form. */
  const pageTitle = scrollyTitle(title, s.title) ?? fullTitle;
  const modified = piece.gallery?.data.updated ?? piece.date;
  /* The Article joins the site's entity graph (src/lib/schema.ts). */
  const article = {
    '@type': 'Article',
    '@id': `${canonical}#article`,
    mainEntityOfPage: canonical,
    headline: title,
    name: title,
    description,
    genre: 'Essay',
    url: canonical,
    image,
    dateCreated: String(piece.date.getUTCFullYear()),
    datePublished: piece.date.toISOString(),
    dateModified: modified.toISOString(),
    author: { '@type': 'Person', '@id': `${SITE_URL}/#person`, name: 'Michael Wilhelm', url: `${SITE_URL}/` },
    isPartOf: { '@type': 'CreativeWorkSeries', name: s.title, url: `${SITE_URL}${s.href}` },
  };
  const head = [
    `<link rel="canonical" href="${canonical}">`,
    `<meta name="theme-color" content="${night}">`,
    `<meta name="author" content="Michael Wilhelm">`,
    `<link rel="icon" href="/favicon.svg" type="image/svg+xml">`,
    `<link rel="icon" href="/favicon-32.png" sizes="32x32" type="image/png">`,
    `<link rel="apple-touch-icon" href="/apple-touch-icon.png">`,
    relMeHtml(),
    ...preload.map((href) => `<link rel="preload" href="${href}" as="font" type="font/woff2" crossorigin>`),
    ...FEEDS.map((f) => `<link rel="alternate" type="${f.type}" title="${esc(f.title)}" href="${f.href}">`),
    `<link rel="alternate" type="text/html" title="${esc(title)} · plain text" href="${canonical}twin/">`,
    `<meta property="og:type" content="article">`,
    `<meta property="og:site_name" content="${esc(SITE_NAME)}">`,
    `<meta property="og:title" content="${esc(fullTitle)}">`,
    `<meta property="og:description" content="${esc(description)}">`,
    `<meta property="og:url" content="${canonical}">`,
    `<meta property="og:image" content="${esc(image)}">`,
    `<meta property="og:image:width" content="1200">`,
    `<meta property="og:image:height" content="630">`,
    `<meta property="article:published_time" content="${piece.date.toISOString()}">`,
    `<meta property="article:modified_time" content="${modified.toISOString()}">`,
    `<meta property="article:author" content="${SITE_URL}/">`,
    `<meta name="twitter:card" content="summary_large_image">`,
    `<meta name="twitter:title" content="${esc(fullTitle)}">`,
    `<meta name="twitter:description" content="${esc(description)}">`,
    `<meta name="twitter:image" content="${esc(image)}">`,
    jsonLdScript(graph(article)),
    /* The breadcrumb trail, for the schema only: the page's own masthead
       already carries the way up (its series label and The Gallery), and
       the shared foot draws the trail (ScrollFoot). */
    breadcrumbScript(pieceTrail(piece), canonical),
  ].join('\n');

  /* The title and description: the page's own, in the site's title shape.
     Face Forward carries its description; The Receipts takes the entry's. */
  const titleTag = `<title>${esc(title)}</title>\n`;
  const own = html.match(/<meta name="description" content="([^"]*)">\n/);
  if (own) {
    if (own[1] !== esc(description)) throw new Error(`futurist: ${slug}: the gallery entry's description differs from the source file's.`);
    html = swap(html, own[0], '', 'the meta description', slug);
  }
  html = swap(
    html,
    titleTag,
    `<title>${esc(pageTitle)}</title>\n<meta name="description" content="${esc(description)}">\n${head}\n`,
    'the <title>',
    slug,
  );

  const link = LINKS[slug];
  if (link) html = swap(html, link[1], link[2], link[0], slug);
  for (const [fixed, from, to] of FIXES[slug]) html = swap(html, from, to, fixed, slug);
  const seriesLine = SERIES_LINES[slug];
  if (seriesLine) {
    const prev = (await getPieces()).find((p) => p.kind === 'scroll' && p.series === piece.series && p.seriesNo === (piece.seriesNo ?? 0) - 1);
    const a = 'style="color:inherit"';
    const printed =
      `<p class="series"><a href="${s.href}" ${a}>${esc(s.name)}</a> · No. ${piece.seriesNo}` +
      (prev ? ` · Previous: <a href="${prev.path}" ${a}><i>${esc(prev.title)}</i></a>` : '') +
      '</p>';
    html = swap(html, seriesLine, printed, 'the series line', slug);
  }
  const sequel = SEQUELS[slug];
  if (sequel) {
    const next = await getPiece(sequel[1]);
    if (!next.series || !next.seriesNo) throw new Error(`futurist: ${slug}: the sequel ${sequel[1]} needs a series and number.`);
    html = swap(html, sequel[0], `<a href="${next.path}">${esc(registry[next.series].name)} No. ${next.seriesNo} · <i>${esc(next.title)}</i></a>`, 'the link to the sequel', slug);
  }
  if (!piece.label) throw new Error(`futurist: ${slug}: the gallery entry needs a series number.`);
  const [backWhat, backFrom, backTo] = back(slug, piece.label, s.href);
  html = swap(html, backFrom, backTo, backWhat, slug);

  const [footWhat, footAfter] = FOOT_AFTER[slug];
  html = swap(html, footAfter, `${footAfter}${FOOT_MARK}`, footWhat, slug);
  html = mountScrollKit(html, slug);
  const halves = html.replace(/^<!DOCTYPE html>\n/i, '').split(FOOT_MARK);
  return [halves[0], halves[1]];
}

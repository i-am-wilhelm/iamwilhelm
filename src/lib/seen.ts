/**
 * Mounts a Seen page from its approved source file. The source
 * (_incoming/art-scrollies/<slug>.html, or the file SEEN_SOURCES names for
 * a page delivered on its own, such as Due Space) is a whole document: its own
 * palette, markup, stylesheet and one script. It ships as it is; this
 * function makes only the changes a page needs to live on the site:
 *
 *   - the Google Fonts links become the site's self-hosted files, declared
 *     under the same family names and weights;
 *   - the head gains the canonical URL, icons, the share card (the page's
 *     own render, public/og/<slug>.jpg), the Article schema and the link to
 *     the plain-text twin; a source with no meta description of its own
 *     takes the gallery entry's;
 *   - the colophon's "Previous: <i>Title</i>" becomes a link, with a
 *     matching "Next" where a next piece is hung (src/config/seen.ts) and
 *     the link back to the Gallery that the hung essays end on;
 *   - the making-of line is printed from src/config/seen.ts, on every
 *     numbered page and on any other page whose source carries it;
 *   - each scene's control bar is lifted out of the stage into a layer above
 *     the text cards (liftControls), so a card scrolling past on a phone
 *     passes under the bar instead of covering it;
 *   - on a phone, the text cards (.step .card) keep clear of the pager's
 *     bottom-right corner (CARD_CSS);
 *   - FIXES holds the few per-page repairs made since the files were
 *     approved, and the in-page links to other pieces moved onto the
 *     site's own routes, each one a named, exact replacement;
 *   - the breadcrumb trail (src/lib/crumbs.ts): a BreadcrumbList in the
 *     head, a small chip in a top corner while the page opens (or set into
 *     the page's own line, or left off: SEEN_CRUMB_EXIT and
 *     SEEN_CRUMB_INLINE in src/config/seen.ts), and, after the page's own
 *     colophon, a foot with the trail, the piece's tags and the pieces
 *     filed near it (SEEN_NO_FOOT leaves it off);
 *   - the scroll kit (src/lib/scroll-kit.ts): the pager's up and down
 *     buttons and keys at the end of the body, and the bumpers' rules and
 *     script, inert on a page with no bumpers (src/config/scroll-kit.ts
 *     leaves the pager off a machine).
 *
 * Anything the function expects and does not find stops the build, so a
 * changed source file cannot ship half-mounted.
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { ogImage } from '../config/og';
import {
  SEEN_AI_LINE,
  SEEN_AI_LINE_SOURCE,
  SEEN_CHAIN,
  SEEN_CRUMB_EXIT,
  SEEN_CRUMB_INLINE,
  SEEN_FACE,
  SEEN_NO_FOOT,
  SEEN_SERIES_EYEBROW,
  SEEN_SOURCES,
  SEEN_STURDY,
} from '../config/seen';
import { series as registry } from '../config/series';
import { SITE_NAME, SITE_URL } from '../config/site';
import { filedNear, getPieces, type Piece } from './pieces';
import { mountScrollKit } from './scroll-kit';
import { graph, jsonLdScript, relMeHtml, scrollyTitle } from './schema';
import {
  breadcrumbScript,
  crumbExitHtml,
  crumbFootHtml,
  crumbInlineHtml,
  pieceTrail,
  CRUMB_EXIT_CSS,
  CRUMB_EXIT_JS,
  CRUMB_FOOT_CSS,
  CRUMB_INLINE_CSS,
} from './crumbs';

const LATIN =
  'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD';
/* Google's latin-ext and greek ranges, for a page whose characters reach them. */
const LATIN_EXT =
  'U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C4,U+2113,U+2C60-2C7F,U+A720-A7FF';
const GREEK = 'U+0370-0377,U+037A-037F,U+0384-038A,U+038C,U+038E-03A1,U+03A3-03FF';
const GREEK_EXT = 'U+1F00-1FFF';
/* `weight` is one weight or a variable file's range ("100 900"); `stretch`
   is a width axis's range, and `range` a subset other than latin (a bare
   string is the range alone). */
const face = (family: string, style: string, weight: string, file: string, last: string | { stretch?: string; range?: string } = {}) => {
  const more = typeof last === 'string' ? { range: last } : last;
  return (
    `@font-face{font-family:'${family}';font-style:${style};font-weight:${weight};${more.stretch ? `font-stretch:${more.stretch};` : ''}font-display:swap;src:url('/fonts/${file}.woff2') format('woff2');unicode-range:${more.range ?? LATIN}}`
  );
};
/* The faces the source files ask Google Fonts for, from public/fonts. */
const FACES: Record<string, string[]> = {
  'Cormorant+Garamond': [
    face('Cormorant Garamond', 'normal', '400', 'cormorant-garamond-latin-400-normal'),
    face('Cormorant Garamond', 'normal', '500', 'cormorant-garamond-latin-500-normal'),
    face('Cormorant Garamond', 'normal', '600', 'cormorant-garamond-latin-600-normal'),
    face('Cormorant Garamond', 'italic', '400', 'cormorant-garamond-latin-400-italic'),
    face('Cormorant Garamond', 'italic', '500', 'cormorant-garamond-latin-500-italic'),
    face('Cormorant Garamond', 'italic', '600', 'cormorant-garamond-latin-600-italic'),
  ],
  Newsreader: [
    face('Newsreader', 'normal', '400', 'newsreader-latin-opsz-normal'),
    face('Newsreader', 'italic', '400', 'newsreader-latin-opsz-italic'),
  ],
  'IBM+Plex+Mono': [
    face('IBM Plex Mono', 'normal', '400', 'ibm-plex-mono-latin-400-normal'),
    face('IBM Plex Mono', 'normal', '500', 'ibm-plex-mono-latin-500-normal'),
  ],
  /* Per My Last Memo: the latin files exactly as fonts.gstatic.com serves
     them for the page's link (the Courier Prime 400 and 700 files were
     already here, byte for byte). The page's canvases set ctx.font by these
     family names, so the names stay exactly as Google declares them. */
  /* The Sky in a Box and The Antikythera Machine: latin and greek, since
     the dials' month names and zodiac are lettered in Greek capitals on
     the canvas. Alegreya itself is the variable file Free Won't uses. */
  'Alegreya+SC:wght@500;700;800': ['500', '700', '800'].flatMap((w) => [
    face('Alegreya SC', 'normal', w, `alegreya-sc-latin-${w}-normal`),
    face('Alegreya SC', 'normal', w, `alegreya-sc-greek-${w}-normal`, GREEK),
  ]),
  'Alegreya+Sans:wght@400;500;700': ['400', '500', '700'].flatMap((w) => [
    face('Alegreya Sans', 'normal', w, `alegreya-sans-latin-${w}-normal`),
    face('Alegreya Sans', 'normal', w, `alegreya-sans-greek-${w}-normal`, GREEK),
  ]),
  'Alegreya:ital,wght@0,500;0,700;1,500': [
    face('Alegreya', 'normal', '400 900', 'alegreya-latin-wght-normal'),
    face('Alegreya', 'italic', '400 900', 'alegreya-latin-wght-italic'),
    face('Alegreya', 'normal', '400 900', 'alegreya-greek-wght-normal', GREEK),
  ],
  Caprasimo: [face('Caprasimo', 'normal', '400', 'caprasimo-latin-400-normal')],
  Caveat: [face('Caveat', 'normal', '700', 'caveat-latin-700-normal')],
  'Courier+Prime': [
    face('Courier Prime', 'normal', '400', 'courier-prime-latin-400-normal'),
    face('Courier Prime', 'normal', '700', 'courier-prime-latin-700-normal'),
    face('Courier Prime', 'italic', '400', 'courier-prime-latin-400-italic'),
  ],
  /* Fall Line and Off Soundings. A key with its axes (the family as the
     link spells it) is matched before the bare family name, so Fall Line's
     IBM Plex Mono gains the 600 it asks for and the batch pages, which ask
     for 400 and 500, build as before. IBM Plex Mono is the repo's three
     files; the rest are the latin files exactly as fonts.gstatic.com serves
     them for each page's link (IBM Plex Sans and Libre Franklin are
     variable files, named once per weight asked for, as Google declares
     them). The canvases set ctx.font by these family names. */
  'IBM+Plex+Mono:wght@400;500;600': ['400', '500', '600'].map((w) => face('IBM Plex Mono', 'normal', w, `ibm-plex-mono-latin-${w}-normal`)),
  'IBM+Plex+Sans': ['400', '500', '600'].map((w) => face('IBM Plex Sans', 'normal', w, 'ibm-plex-sans-latin-wght-normal')),
  'Instrument+Serif': [
    face('Instrument Serif', 'normal', '400', 'instrument-serif-latin-400-normal'),
    face('Instrument Serif', 'italic', '400', 'instrument-serif-latin-400-italic'),
  ],
  'Libre+Caslon+Display': [face('Libre Caslon Display', 'normal', '400', 'libre-caslon-display-latin-400-normal')],
  'Libre+Caslon+Text': [
    face('Libre Caslon Text', 'normal', '400', 'libre-caslon-text-latin-400-normal'),
    face('Libre Caslon Text', 'normal', '700', 'libre-caslon-text-latin-700-normal'),
    face('Libre Caslon Text', 'italic', '400', 'libre-caslon-text-latin-400-italic'),
  ],
  'Libre+Franklin': [
    ...['400', '500', '600', '700'].map((w) => face('Libre Franklin', 'normal', w, 'libre-franklin-latin-wght-normal')),
    face('Libre Franklin', 'italic', '400', 'libre-franklin-latin-wght-italic'),
  ],
  /* Panofsky for Internet People sets its poster lines in Anton (its
     canvases name it); the rest of its type, and all of Root Rectangles in
     Desmos, The Paranoiac-Critical Method, Applied and Those Who Heard the
     Sky, is the Seen essays' three families above. */
  Anton: [face('Anton', 'normal', '400', 'anton-latin-400-normal')],
  /* BackGold Scrolly and LLA Scrolly Homepage ask for weights the files
     above do not carry, so each spec has its own entry: Cormorant Garamond
     500, 600, 700 and 600 italic, and Caveat 500 and 700, are the variable
     latin files exactly as fonts.gstatic.com serves them for those links;
     IBM Plex Sans 700 is the variable file already here. */
  'Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,600': [
    ...['500', '600', '700'].map((w) => face('Cormorant Garamond', 'normal', w, 'cormorant-garamond-latin-wght-normal')),
    face('Cormorant Garamond', 'italic', '600', 'cormorant-garamond-latin-wght-italic'),
  ],
  'IBM+Plex+Sans:wght@400;600;700': ['400', '600', '700'].map((w) => face('IBM Plex Sans', 'normal', w, 'ibm-plex-sans-latin-wght-normal')),
  'Caveat:wght@500;700': ['500', '700'].map((w) => face('Caveat', 'normal', w, 'caveat-latin-wght-normal')),
  /* The Label Comes Last: Barlow Condensed 600, 700 and 800, IBM Plex Mono
     500 and 700, Zilla Slab 400, 500, 600 and 400 italic, each spec with
     its own entry since the bare IBM Plex Mono above carries no 700. The
     Barlow Condensed 600 and 800 and the Plex Mono 500 are the files
     already here; the 700s and the four Zilla Slab files are new, the
     latin files of the same Fontsource packages. */
  'Barlow+Condensed:wght@600;700;800': ['600', '700', '800'].map((w) => face('Barlow Condensed', 'normal', w, `barlow-condensed-latin-${w}-normal`)),
  'IBM+Plex+Mono:wght@500;700': ['500', '700'].map((w) => face('IBM Plex Mono', 'normal', w, `ibm-plex-mono-latin-${w}-normal`)),
  'Zilla+Slab:ital,wght@0,400;0,500;0,600;1,400': [
    ...['400', '500', '600'].map((w) => face('Zilla Slab', 'normal', w, `zilla-slab-latin-${w}-normal`)),
    face('Zilla Slab', 'italic', '400', 'zilla-slab-latin-400-italic'),
  ],
  /* Justin Murta for Governor and The Pit: Syncopate 400 and 700, Orbitron
     500, 700 and 900, Outfit 300 to 600 (the latin files of the Fontsource
     packages), and JetBrains Mono 400 and 500 from the variable latin file
     already here. */
  'Syncopate:wght@400;700': ['400', '700'].map((w) => face('Syncopate', 'normal', w, `syncopate-latin-${w}-normal`)),
  'Orbitron:wght@500;700;900': ['500', '700', '900'].map((w) => face('Orbitron', 'normal', w, `orbitron-latin-${w}-normal`)),
  'Outfit:wght@300;400;500;600': ['300', '400', '500', '600'].map((w) => face('Outfit', 'normal', w, `outfit-latin-${w}-normal`)),
  'JetBrains+Mono:wght@400;500': ['400', '500'].map((w) => face('JetBrains Mono', 'normal', w, 'jetbrains-mono-latin-wght-normal')),
  /* The Loud Sky: Archivo (one variable file, weight 100 to 900 and width
     62% to 125%, declared with both ranges as Google declares it: the page
     sets its title at 900 and 125%), Atkinson Hyperlegible 400 and 700, and
     JetBrains Mono 500 and 700. The latin files are exactly as
     fonts.gstatic.com serves them for the page's link; JetBrains Mono's is
     jetbrains-mono-var, already here and byte for byte Google's. Google
     also serves this link the subsets the page's formulas reach, so they
     are declared too, each under Google's own unicode-range: JetBrains
     Mono greek (λ, μ, θ and the rest of the formulas' Greek) and latin-ext
     (the ℓ of the Sun's modes) from the files already here, and Atkinson
     Hyperlegible latin-ext 400 and 700 (the ℓ in the running text and in
     the ruler's rows) as Google serves them. The page's canvases set
     ctx.font by these family names. */
  'Archivo:wdth,wght@62..125,100..900': [face('Archivo', 'normal', '100 900', 'archivo-latin-wdth-wght-normal', { stretch: '62% 125%' })],
  'Atkinson+Hyperlegible:wght@400;700': ['400', '700'].flatMap((w) => [
    face('Atkinson Hyperlegible', 'normal', w, `atkinson-hyperlegible-latin-ext-${w}-normal`, { range: LATIN_EXT }),
    face('Atkinson Hyperlegible', 'normal', w, `atkinson-hyperlegible-latin-${w}-normal`),
  ]),
  'JetBrains+Mono:wght@500;700': ['500', '700'].flatMap((w) => [
    face('JetBrains Mono', 'normal', w, 'jetbrains-mono-greek-wght-normal', { range: GREEK }),
    face('JetBrains Mono', 'normal', w, 'jetbrains-mono-latin-ext-wght-normal', { range: LATIN_EXT }),
    face('JetBrains Mono', 'normal', w, 'jetbrains-mono-var'),
  ]),
  /* The Myrtle and the Vine: IM Fell Double Pica 400 and 400 italic, IM
     Fell English SC 400, Noto Serif 500 and IBM Plex Mono 500 (its Libre
     Caslon Text is the three files above). The page sets its Greek in Noto
     Serif, so that face is declared three times, latin, greek and
     greek-ext, each with the unicode-range fonts.gstatic.com gives it for
     the page's link: the polytonic letters (the breathings, the accents,
     the koronis in δέκ᾽) are all in greek-ext. The IM Fell Double Pica and
     Noto Serif files are exactly as fonts.gstatic.com serves them; IM Fell
     English SC was already here, byte for byte; IBM Plex Mono 500 is the
     repo's file. The page's canvases set ctx.font by these names. */
  'IM+Fell+Double+Pica:ital@0;1': [
    face('IM Fell Double Pica', 'normal', '400', 'im-fell-double-pica-latin-400-normal'),
    face('IM Fell Double Pica', 'italic', '400', 'im-fell-double-pica-latin-400-italic'),
  ],
  'IM+Fell+English+SC': [face('IM Fell English SC', 'normal', '400', 'im-fell-english-sc-latin-400-normal')],
  'Noto+Serif:wght@500': [
    face('Noto Serif', 'normal', '500', 'noto-serif-greek-ext-500-normal', GREEK_EXT),
    face('Noto Serif', 'normal', '500', 'noto-serif-greek-500-normal', GREEK),
    face('Noto Serif', 'normal', '500', 'noto-serif-latin-500-normal'),
  ],
  'IBM+Plex+Mono:wght@500': [face('IBM Plex Mono', 'normal', '500', 'ibm-plex-mono-latin-500-normal')],
  /* The Middle Voice: Young Serif 400, Literata 400, 600, 700 and 400
     italic, and Bricolage Grotesque 600 and 700, exactly as
     fonts.gstatic.com serves them for the page's link (Literata and
     Bricolage Grotesque are one variable file per subset, named once per
     weight asked for, as Google declares them; the optical size is pinned
     there, so these are new files beside the opsz Literata above). The
     page sets its polytonic Greek in Literata and draws Greek letters on its
     canvas in Literata 600 and 700 every frame, so Literata is declared in
     greek and greek-ext too, each under Google's unicode-range, and in
     latin-ext for the ē of hypokritēs. The medal's legend is drawn in
     Bricolage Grotesque 700. The canvas sets ctx.font by these names. */
  'Young+Serif': [face('Young Serif', 'normal', '400', 'young-serif-latin-400-normal')],
  'Bricolage+Grotesque:wght@600;700': ['600', '700'].map((w) => face('Bricolage Grotesque', 'normal', w, 'bricolage-grotesque-latin-wght-normal')),
  'Literata:ital,wght@0,400;0,600;0,700;1,400': [
    ...['400', '600', '700'].flatMap((w) => [
      face('Literata', 'normal', w, 'literata-greek-ext-wght-normal', GREEK_EXT),
      face('Literata', 'normal', w, 'literata-greek-wght-normal', GREEK),
      face('Literata', 'normal', w, 'literata-latin-ext-wght-normal', LATIN_EXT),
      face('Literata', 'normal', w, 'literata-latin-wght-normal'),
    ]),
    face('Literata', 'italic', '400', 'literata-greek-ext-400-italic', GREEK_EXT),
    face('Literata', 'italic', '400', 'literata-greek-400-italic', GREEK),
    face('Literata', 'italic', '400', 'literata-latin-ext-400-italic', LATIN_EXT),
    face('Literata', 'italic', '400', 'literata-latin-400-italic'),
  ],
};

/**
 * The sturdy display face (SEEN_FACE and SEEN_STURDY in src/config/seen.ts).
 * A listed page's 'Cormorant Garamond' is declared from the sturdy files
 * under that same family name, so the stylesheet and every ctx.font in the
 * source follow without a byte of the source changing. 'Seen Text' is the
 * cut for type under 32px; STURDY_CSS points the page's small display type
 * at it (the pull quotes, the verses, the object names), and a canvas that
 * letters small is pointed at it by the page's FIXES. Exported for the two
 * Astro pages of the series that set the same face in place.
 */
const sturdyFile = (cut: 'sturdy' | 'text', w: '520' | '680', style: string) =>
  SEEN_FACE === 'bodoni' ? `bodoni-moda-${cut}-latin-${w}-${style}` : `cormorant-garamond-latin-700-${style}`;
const sturdyFaces = (display: string): string[] =>
  [display, 'Seen Text'].flatMap((family) => {
    const cut = family === 'Seen Text' ? 'text' : 'sturdy';
    return ['normal', 'italic'].flatMap((style) => [
      face(family, style, '400 500', sturdyFile(cut, '520', style)),
      face(family, style, '600 700', sturdyFile(cut, '680', style)),
    ]);
  });
export const STURDY_FACES: string[] = sturdyFaces('Cormorant Garamond');
/* The Astro pages sit in Poem.astro, which declares Cormorant Garamond
   itself, so there the display cut has a family name of its own. */
export const STURDY_FACES_ASTRO: string[] = sturdyFaces('Seen Display');
/** The file a page preloads for its title (the display cut, roman). */
export const STURDY_PRELOAD = `/fonts/${sturdyFile('sturdy', '520', 'normal')}.woff2`;
export const SEEN_TEXT = "'Seen Text','Cormorant Garamond',Georgia,'Times New Roman',serif";
/* ...and the standard's overflow rule (section 3): the sources set
   overflow-x:hidden on the body, which makes the body a scroll box. */
const STURDY_CSS =
  '/* site: the display type under 32px takes the text cut; nothing wider than the phone (src/lib/seen.ts, STURDY_FACES) */\n' +
  `.card .big,.card blockquote,.card .verse,.obj b{font-family:${SEEN_TEXT}}\n` +
  'html{overflow-x:clip}\nbody{overflow-x:clip}\n';
/* SeriesMark's rule (src/components/scroll/SeriesMark.astro), for a label set into a mounted page's eyebrow. */
const SERIES_MARK_CSS =
  '/* site: the series label (src/components/scroll/SeriesMark.astro) */\n' +
  '.series-mark a{color:inherit;text-decoration:none;border-bottom:1px solid color-mix(in srgb,currentColor 35%,transparent);transition:border-color .3s ease}\n' +
  '.series-mark a:hover,.series-mark a:focus-visible{border-bottom-color:currentColor}\n';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const unesc = (s: string) =>
  s.replace(/&rsquo;/g, '\u2019').replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
/** Straight and curly apostrophes read as one when titles are compared. */
const plain = (s: string) => unesc(s).replace(/[\u2018\u2019]/g, "'").trim();

function swap(html: string, find: string | RegExp, put: string | ((...m: string[]) => string), what: string, slug: string): string {
  const hit = typeof find === 'string' ? html.includes(find) : find.test(html);
  if (!hit) throw new Error(`seen: ${slug}: expected ${what} in the source file.`);
  return html.replace(find as never, put as never);
}

/**
 * The control bars (.palette) sit inside the sticky stage, and the text
 * cards scroll over the stage, so on a narrow screen a card on its way out
 * covered the bar. Each scene's bars move, unchanged, into a second sticky
 * layer at the head of the scene's steps, stacked above the cards. The
 * layer is the size and position of the stage, so every bar keeps its
 * place; the scripts find the bars by id and are untouched.
 */
const CTL_CSS =
  '/* site: the control bars ride above the text cards (src/lib/seen.ts) */\n' +
  '.ctl{position:sticky;top:0;height:100vh;height:100dvh;margin-bottom:-100vh;margin-bottom:-100dvh;z-index:1;pointer-events:none}\n' +
  '.ctl .palette{-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}\n' +
  /* On the stacked layout (cards below the picture, bars near the top) a
     card fades out over 44px as its top climbs past a line 262px down, so
     it is gone by 218px, just under the lowest bar measured (216px), and no
     text shows through a bar. The tallest card is 250px, so even on a
     320 x 568 screen every card is whole and fully opaque before it starts
     to fade. Where scroll-driven animation is not supported the card
     simply passes under the bar. */
  '@keyframes ctl-pass{to{opacity:0}}\n' +
  '@supports (animation-timeline:view()){@media not all and (min-width:900px) and (min-aspect-ratio:5/4){' +
  '.ctl~.step .card{animation:ctl-pass linear both;animation-timeline:view(block 262px 0px);animation-range:exit 0px exit 44px}}}\n';
function liftControls(html: string, slug: string): string {
  /* A page with no control bars has nothing to lift and takes no site CSS
     (it may also use a .stage of its own, with no steps under it). */
  if (!html.includes('class="palette"')) return html;
  const out: string[] = [];
  let rest = html;
  let scenes = 0;
  for (;;) {
    const at = rest.indexOf('<div class="stage">');
    if (at < 0) break;
    const stepsAt = rest.indexOf('<div class="steps">', at);
    if (stepsAt < 0) throw new Error(`seen: ${slug}: a stage with no steps after it.`);
    let stage = rest.slice(at, stepsAt);
    const bars: string[] = [];
    stage = stage.replace(/[ \t]*<div class="palette"[^>]*>[\s\S]*?<\/div>\n/g, (bar) => {
      if ((bar.match(/<div\b/g) ?? []).length !== 1) throw new Error(`seen: ${slug}: a control bar with a nested div.`);
      bars.push(bar);
      return '';
    });
    out.push(rest.slice(0, at), stage, '<div class="steps">\n');
    if (bars.length) out.push('    <div class="ctl">\n', ...bars, '    </div>\n');
    rest = rest.slice(stepsAt + '<div class="steps">\n'.length);
    scenes++;
  }
  if (!scenes) return html;
  return swap(out.join('') + rest, '</style>\n</head>', `${CTL_CSS}</style>\n</head>`, 'the end of the stylesheet', slug);
}

/**
 * The pager's corner (docs/scrolly-standards.md, section 2). Under 600px
 * the text cards ran the width of the screen, less the steps' 18px gutter,
 * and the pager's up and down buttons (46px wide, 14px in from the right
 * edge: the corner's 60px) sat on their last lines. A card keeps 48px clear
 * on its right, so with the gutter it ends 66px from the edge: the corner
 * and 6px of air. The card is a flex item in its step: with no room to
 * spare it narrows rather than overflows, and with room a centred card
 * shifts left by half the margin. Every page the mount serves takes the
 * rule; only the .step .card markup answers it. The Seen pages built in
 * Astro (No. 1 to 3, and No. 7, Blake Wrote It Backwards) carry the same
 * rule in their own styles.
 * One exception, on the pages with control bars: there a card fades as it
 * climbs under the bars (CTL_CSS), so it must rest with its top below
 * 262px, and the narrower cards are taller. On a screen under 620px tall
 * the tallest would not (The Mask Is the Method's, 307px at 320 x 568,
 * against 261px of room) and would sit at its stop already faded, so
 * there those cards keep their full width, as before.
 */
const CARD_CSS =
  '/* site: the cards keep clear of the pager\'s corner (src/lib/seen.ts) */\n' +
  '@media (max-width:599px){.step .card{margin-right:48px}}\n' +
  '@media (max-width:599px) and (max-height:619px){.ctl~.step .card{margin-right:0}}\n';

/* A page's bumper drawings, kept as plain files beside the mount
   (src/seen-art/<slug>/) and set into the page by its FIXES. */
const art = (file: string): string => readFileSync(resolve(process.cwd(), 'src/seen-art', file), 'utf8').replace(/\r\n/g, '\n').trim();
/* The Loud Sky's bumper markup: a canvas for the drawing its script makes
   (bumpers.js there). A big one is 140vh with its rest point at 80%. */
const loudSkyBumper = (name: string, big = false): string =>
  `<div class="lsb" data-bumper${big ? '="big"' : ''} data-bumper-name="${name}"${big ? ' style="--bh:140vh;--rest:80%"' : ''}><div class="lsb-a"><canvas></canvas></div></div>\n`;
/* How to Throw a Flame Twenty Miles: a bumper's markup, a canvas the
   drawing pass paints (draw.js there) and its sentence for the twin. A big
   one is 150vh with its rest point at 66%. */
const flameBumper = (name: string, twin: string, big = false): string =>
  `<div class="hlb" data-bumper${big ? '="big"' : ''} data-bumper-name="${name}" data-bumper-thread="off" data-twin="${twin}"${big ? ' style="--bh:150vh;--rest:66%"' : ''}><canvas class="hlb-cv"></canvas></div>\n\n`;
/* ...and the sentence a drawing adds to its scene's own, for the twin. */
const flameTwin = (label: string, more: string): string =>
  `aria-label="${label}" data-twin="${label} ${more}"`;
/* The Myrtle and the Vine: the art its bumpers draw, set into the page's
   own script (FIXES below), and the three sets of words its script holds,
   for the plain-text twin. */
const MYRTLE_BUMPERS = readFileSync(resolve(process.cwd(), 'src/lib/seen-bumpers/the-myrtle-and-the-vine.js'), 'utf8').replace(/\r\n/g, '\n');
const MYRTLE_COATS = [
  'Four tabs set four lyrics to the one melody, and each line can be played alone: 1778, Ralph Tomlinson; 1798, Robert Treat Paine Jr.; 1805, Francis Scott Key; 1814, Francis Scott Key. Ralph Tomlinson’s is shown first, and is the list that follows. The other three read:',
  '1798. Robert Treat Paine Jr.’s Adams and Liberty, verse one. Boston, for the Massachusetts Charitable Fire Society. Rome and Greece are still in the room. Ye sons of Columbia, who bravely have fought, / For those rights, which unstained from your Sires had descended, / May you long taste the blessings your valour has brought, / And your sons reap the soil which their fathers defended. / ’Mid the reign of mild Peace, may your nation increase, / With the glory of Rome, and the wisdom of Greece; / And ne’er shall the sons of Columbia be slaves, / While the earth bears a plant, or the sea rolls its waves.',
  '1805. When the Warrior Returns, verse one. A tavern dinner in Washington for Decatur and Stewart, where Francis Scott Key reportedly sang it himself. When the warrior returns, from the battle afar, / To the home and the country he nobly defended, / O! warm be the welcome to gladden his ear, / And loud be the joy that his perils are ended: / In the full tide of song let his fame roll along, / To the feast-flowing board let us gratefully throng, / Where, mixt with the olive, the laurel shall wave, / And form a bright wreath for the brows of the brave.',
  '1814. Francis Scott Key’s Defence of Fort M’Henry, verse one. Baltimore broadside, headed Tune — Anacreon in Heaven. O say can you see, by the dawn’s early light, / What so proudly we hailed at the twilight’s last gleaming, / Whose broad stripes and bright stars through the perilous fight, / O’er the ramparts we watched, were so gallantly streaming? / And the rockets’ red glare, the bombs bursting in air, / Gave proof through the night that our flag was still there; / O say does that star-spangled banner yet wave / O’er the land of the free and the home of the brave?',
].join(' ');
const MYRTLE_BIG = (name: string, id: string) =>
  `<div data-bumper="big" data-bumper-name="${name}" data-bumper-thread="off" aria-hidden="true" style="--bh:150vh;--rest:74%"><canvas class="bmcv" id="${id}"></canvas></div>\n`;
/* The Middle Voice: its three bumpers (FIXES below). Each keeps its .bumper
   class (not .step, which would make the pager park on its top edge as on
   a card; the stage's steps take [data-bumper] instead), its scene
   (data-s), its 130vh and its one line; it becomes a big
   bumper of the kit, with its rest point at 70% (far enough from the
   movement heading that follows for the pager to keep the heading's stop
   of its own: at 75% the two stops came within the 45% of a screen within
   which the pager merges two, and a phone slid the heading in by "most of
   a room" instead), no thread (the pinned line already holds the stretch), and
   aria-hidden="false", since its line is copy and bumpers.js otherwise
   hides a bumper from assistive technology. */
const MV_BUMPER = (scene: number, name: string, line: string) =>
  `<div class="bumper" data-s="${scene}" data-bumper="big" data-bumper-name="${name}" data-bumper-thread="off" aria-hidden="false" style="--bh:130vh;--rest:70%"><p>${line}</p></div>`;
/* ...and the page's own stepping, which the site's pager replaces: the
   source's lines, exactly, then what stays of them. */
const MV_STEPPING = [
  '  /* ---------- stepping: own scroll animation, no CSS snap or smooth scroll ---------- */',
  '  function se(){ return document.scrollingElement || document.documentElement; }',
  '  function yNow(){ return window.pageYOffset || se().scrollTop || 0; }',
  '  function setY(y){ window.scrollTo(0,y); if(Math.abs(yNow()-y) > 2) se().scrollTop = y; }',
  '  function maxY(){ return Math.max(0, se().scrollHeight - innerHeight); }',
  '  function offset(){ return wide.matches ? Math.round(innerHeight*0.16) : Math.round(stage.offsetHeight + 14); }',
  '  var anim = 0, cur = 0;',
  '  function stopAnim(){ if(anim){ cancelAnimationFrame(anim); anim = 0; } }',
  '  function animTo(y, el){',
  '    y = Math.max(0, Math.min(maxY(), y));',
  '    var y0 = yNow(), d = y - y0; stopAnim();',
  "    if(maxY() < 40){ if(el){ try{ el.scrollIntoView({block:'start'}); }catch(e){} } return; }",
  '    if(reduce || Math.abs(d) < 2){ setY(y); return; }',
  '    var dur = Math.max(380, Math.min(950, Math.abs(d)*0.7)), t0 = 0, checked = false;',
  '    function f(now){',
  '      if(!t0) t0 = now;',
  '      var u = Math.min(1,(now-t0)/dur), e = u<0.5 ? 4*u*u*u : 1-Math.pow(-2*u+2,3)/2;',
  '      setY(y0 + d*e);',
  "      if(u > 0.35 && !checked){ checked = true; if(Math.abs(yNow()-y0) < 1 && el){ anim = 0; try{ el.scrollIntoView({block:'start'}); }catch(e2){} return; } }",
  '      anim = u < 1 ? requestAnimationFrame(f) : 0;',
  '    }',
  '    anim = requestAnimationFrame(f);',
  '  }',
  '  function go(dir){',
  '    var off = offset(), i, t = null;',
  '    if(maxY() < 40){ cur = Math.max(0, Math.min(steps.length-1, cur+dir)); animTo(0, steps[cur]); return; }',
  '    if(dir > 0){ for(i=0;i<steps.length;i++){ if(steps[i].getBoundingClientRect().top > off + 12){ t = steps[i]; break; } } if(!t){ animTo(maxY()); return; } }',
  '    else { for(i=steps.length-1;i>=0;i--){ if(steps[i].getBoundingClientRect().top < off - 12){ t = steps[i]; break; } } if(!t){ animTo(0); return; } }',
  '    animTo(yNow() + t.getBoundingClientRect().top - off, t);',
  '  }',
  '  function bindTap(id, fn){',
  '    var el = document.getElementById(id), last = 0;',
  '    function h(e){ var n = Date.now(); if(n - last < 350) return; last = n; e.preventDefault(); fn(); }',
  "    el.addEventListener('click', h); el.addEventListener('touchend', h, {passive:false});",
  '  }',
  "  bindTap('down', function(){ go(1); });",
  "  bindTap('up', function(){ go(-1); });",
  "  addEventListener('keydown', function(e){",
  '    if(e.altKey||e.ctrlKey||e.metaKey) return;',
  "    var tg = e.target && e.target.tagName; if(e.key===' ' && tg==='BUTTON') return;",
  "    if(e.key==='ArrowDown'||e.key==='ArrowUp') document.getElementById('keys').classList.add('used');",
  "    if(e.key==='ArrowDown'||e.key==='PageDown'||(e.key===' '&&!e.shiftKey)){ e.preventDefault(); go(1); }",
  "    else if(e.key==='ArrowUp'||e.key==='PageUp'||(e.key===' '&&e.shiftKey)){ e.preventDefault(); go(-1); }",
  '  });',
  "  addEventListener('wheel', stopAnim, {passive:true});",
  "  addEventListener('touchstart', function(e){ if(!(e.target.closest && e.target.closest('.nav'))) stopAnim(); }, {passive:true});",
].join('\n');
const MV_STEPPING_KEPT = [
  "  /* site: stepping is the site's pager (src/scroll-kit/pager.js), whose buttons and keys replace the page's own (go, animTo, the keydown",
  '     handler and the .nav buttons), so there is one of each. What stays here is what pick() and the observer below still read. */',
  '  function se(){ return document.scrollingElement || document.documentElement; }',
  '  function yNow(){ return window.pageYOffset || se().scrollTop || 0; }',
  '  function maxY(){ return Math.max(0, se().scrollHeight - innerHeight); }',
  '  function offset(){ return wide.matches ? Math.round(innerHeight*0.16) : Math.round(stage.offsetHeight + 14); }',
  '  var cur = 0;',
].join('\n');
/* ...and the Mysteries switch: the visitor's own choice of day or night
   (src/scripts/mode.ts, saved as 'iw:mode') sets the page's data-theme
   before it paints; with no choice made the page follows the device, by
   its own prefers-color-scheme rule. A switch pressed in another tab
   follows here too. */
const MV_THEME =
  "/* site: the Mysteries switch sets the palette (src/lib/seen.ts) */\n" +
  "(function(){var r=document.documentElement;function s(){var m=null;try{m=localStorage.getItem('iw:mode')}catch(e){}" +
  "if(m==='mysteries')r.setAttribute('data-theme','dark');else if(m==='day')r.setAttribute('data-theme','light');else r.removeAttribute('data-theme')}" +
  "s();addEventListener('storage',function(e){if(e.key==='iw:mode')s()})})();";

/* The shell a Seen page of the current standard carries and No. 5 and
   No. 6 were delivered without (src/seen-art/exhibit/): exhibit mode, as
   No. 7 to No. 15 carry it in their own files, and the styling of the "On
   the record" list (the list itself is src/seen-art/<slug>/record.html).
   `ink`, `ground` and `soft` are the page's accent, ground and quiet text. */
const exhibitShell = (slug: string, ink: string, ground: string, soft: string): [string, string, string][] => [
  [
    'the end of the stylesheet, for exhibit mode and the record',
    '</style>\n</head>',
    `:root{--ex-ink:${ink};--ex-ground:${ground};--ex-soft:${soft}}\n${art('exhibit/exhibit.css')}\n</style>\n</head>`,
  ],
  [
    'the way back to the top',
    '  <a class="next" href="#hero">Read it again &uarr;</a>\n',
    `  ${art(`${slug}/record.html`)}\n  <a class="next" href="#hero">Read it again &uarr;</a><button class="next" type="button" id="exhibitBtn" aria-pressed="false">Exhibit mode</button>\n`,
  ],
  [
    'the end of the page',
    '</script>\n</body>',
    `</script>\n<div class="ex-chip" id="chip" data-twin-skip><span>Exhibit mode &middot; touch to explore</span><button type="button" id="exitExhibit">Exit</button></div>\n<script>\n${art('exhibit/exhibit.js')}\n</script>\n</body>`,
  ],
];

/** Repairs to single pages: [what, the exact source text, its replacement]. */
const FIXES: Record<string, [string, string, string][]> = {
  /* Seen No. 4, 5 and 6, hung from their published artifacts. Each page
     names its own previous and next piece in its colophon; the names become
     links on the site's routes, and the line closes on the way back to the
     wall, as the other numbered pages' lines do. The Paranoiac-Critical
     Method, Applied gains the link on to No. 7, and its "Series: The Double
     Image" stays as written, linked to that essay.
     The Paranoiac-Critical Method, Applied was written as the first of a
     monthly column. At the owner's direction every claim of a column is
     cut (the kicker's "A monthly column, No. 1", "a month", "This month",
     "No. 1 of a series", "Next month's object is yours to nominate", "That
     is where the month goes. Nominate an object and it gets the treatment",
     and the promise of a No. 2), each with the fewest words changed.
     None of the three files styles a link, so the colophon's new links
     printed in the browser's blue (on No. 4 and No. 6, dark blue on
     near-black, about 2:1). Each page's stylesheet gains one rule: the
     colophon's links in the page's accent, underlined, as the other Seen
     colophons read. Panofsky's brass is 7.9:1 on its ground (#0e1014), and
     the Paranoiac-Critical Method's gold 8.8:1 on its (#0f0c0a). Root
     Rectangles' gold (#8a6a1f) is 4.4:1 on its paper (#f3efe4), just short,
     so its links take that gold at 95%, #83651d, 4.75:1. The rule closes
     the page's own stylesheet and leaves its "</style>\n</head>" in place,
     so whatever the mount adds there after FIXES (liftControls, on a page
     with control bars) still finds it and follows. */
  'panofsky-for-internet-people': [
    [
      'the colophon\'s next and previous pieces',
      'Next: <i>Root Rectangles in Desmos</i> &middot; Previous: <i>Monet Invented the Dither</i>',
      'Next: <a href="/gallery/root-rectangles-in-desmos/"><i>Root Rectangles in Desmos</i></a> &middot; Previous: <a href="/gallery/monet-invented-the-dither/"><i>Monet Invented the Dither</i></a> &middot; <a href="/gallery/">The Gallery</a>',
    ],
    [
      'the end of the stylesheet',
      '</style>\n</head>',
      '/* site: the colophon\'s links in the page\'s brass (src/lib/seen.ts) */\n.end .colophon a{color:var(--brass);text-decoration:underline}\n</style>\n</head>',
    ],
  ],
  'root-rectangles-in-desmos': [
    [
      'the colophon\'s previous and next pieces',
      'Previous: <i>Panofsky for Internet People</i> &middot; Next: <i>The Paranoiac-Critical Method, Applied</i>',
      'Previous: <a href="/gallery/panofsky-for-internet-people/"><i>Panofsky for Internet People</i></a> &middot; Next: <a href="/gallery/the-paranoiac-critical-method-applied/"><i>The Paranoiac-Critical Method, Applied</i></a> &middot; <a href="/gallery/">The Gallery</a>',
    ],
    [
      'the end of the stylesheet',
      '</style>\n</head>',
      '/* site: the colophon\'s links in the page\'s gold, at 95% to clear 4.5:1 on the paper (src/lib/seen.ts) */\n.end .colophon a{color:#83651d;text-decoration:underline}\n</style>\n</head>',
    ],
    /* The current shell (December 2026): the series number in the eyebrow
       and the colophon, exhibit mode, and the sources the page's claims
       rest on. */
    [
      'the eyebrow',
      '<div class="eyebrow">A scrolly on the secret geometry that is not a secret</div>',
      '<div class="eyebrow">Seen &middot; No. 5 &middot; A scrolly on the secret geometry that is not a secret</div>',
    ],
    ['the colophon\'s first line', '    Drawn in functions. Paper, grid,', '    Seen, No. 5. Drawn in functions. Paper, grid,'],
    ...exhibitShell('root-rectangles-in-desmos', '#83651d', '#f3efe4', '#4a4660'),
    /* Twin sentences: every canvas says what it shows (the scenes as role="img" figures, the hero by data-twin). */
    [
      'the hero canvas, with its sentence for the twin',
      '<canvas id="heroCanvas"></canvas>',
      '<canvas id="heroCanvas" aria-hidden="true" data-twin="A sheet of pale graph paper with numbered axes lies behind the title, and on it a square and its diagonal are being drawn."></canvas>',
    ],
    [
      "scene I's canvas, labelled",
      '<div class="stage"><canvas></canvas><div class="panel" id="p1"></div></div>',
      '<div class="stage"><canvas role="img" aria-label="On graph paper, a square of side one with its diagonal. The diagonal swings down to the baseline along a dashed arc and closes a rectangle one by root two; the swing is repeated to root three, root four and root five, each rectangle outlined in blue with its diagonal in violet, while the list of equations beside it grows a line at a time."></canvas><div class="panel" id="p1"></div></div>',
    ],
    [
      "scene II's canvas, labelled",
      '<div class="stage"><canvas></canvas><div class="panel" id="p2"></div></div>',
      '<div class="stage"><canvas role="img" aria-label="The root-two rectangle stands upright. Its diagonals and their reciprocals cross at four eyes, and six points pinned to them carry one smooth curve, mirrored: a terracotta vase with black bands at the shoulder and the foot, and two green handles that spring from the upper eyes and land on the lip. The list beside it holds the six coordinates."></canvas><div class="panel" id="p2"></div></div>',
    ],
    [
      "scene III's canvas, labelled",
      '<div class="stage"><canvas></canvas><div class="panel" id="p3"></div></div>',
      '<div class="stage"><canvas role="img" aria-label="The rectangle lies on its side with both diagonals and all four reciprocals drawn: the armature. Three plain dark figures, each a round head on a sloped body, take their places on its eyes; a bar of action runs up one diagonal and a wedge of pale light falls along the other."></canvas><div class="panel" id="p3"></div></div>',
    ],
    [
      "scene IV's canvas, labelled",
      '<div class="stage"><canvas></canvas><div class="panel" id="p4"></div></div>',
      '<div class="stage"><canvas role="img" aria-label="A golden rectangle sheds square after square and throws off a spiral, then gives way to a sunflower head of six hundred seeds, each turned 137.5 degrees from the last and set at the square root of its number, dark at the centre and gold at the rim. No spiral is drawn; the arms appear."></canvas><div class="panel" id="p4"></div></div>',
    ],
  ],
  'the-paranoiac-critical-method-applied': [
    [
      'the eyebrow',
      '<div class="eyebrow">A monthly column &middot; No. 1 &middot; the stapler</div>',
      '<div class="eyebrow">The stapler</div>',
    ],
    [
      'the dek',
      'One ordinary object a month, walked all the way to the picture.',
      'One ordinary object, walked all the way to the picture.',
    ],
    [
      'the first card',
      'The rule: one object from the desk. This month, the stapler.',
      'The rule: one object from the desk. The stapler.',
    ],
    [
      'the picture\'s caption',
      '<p class="big"><i>Religare.</i><br>No. 1 of a series.</p>',
      '<p class="big"><i>Religare.</i></p>',
    ],
    [
      'the last card',
      '<p>Next month\'s object is yours to nominate. The desk is full of them.</p>',
      '<p>The next object is yours. The desk is full of them.</p>',
    ],
    [
      'the closing paragraph',
      'That is where the month goes. Nominate an object and it gets the treatment: mechanism, animal, building, word, picture.',
      'That is where the time goes. Any object gets the treatment: mechanism, animal, building, word, picture.',
    ],
    [
      'the promise of a No. 2',
      '<p>No. 2 will be whatever you leave on the desk.</p>',
      '',
    ],
    [
      'the colophon\'s previous piece and series',
      'Previous: <i>Root Rectangles in Desmos</i> &middot; Series: <i>The Double Image</i>',
      'Previous: <a href="/gallery/root-rectangles-in-desmos/"><i>Root Rectangles in Desmos</i></a> &middot; Next: <a href="/gallery/blake-wrote-it-backwards/"><i>Blake Wrote It Backwards</i></a> &middot; Series: <a href="/gallery/the-double-image/"><i>The Double Image</i></a> &middot; <a href="/gallery/">The Gallery</a>',
    ],
    [
      'the end of the stylesheet',
      '</style>\n</head>',
      '/* site: the colophon\'s links in the page\'s gold (src/lib/seen.ts) */\n.end .colophon a{color:var(--gold);text-decoration:underline}\n</style>\n</head>',
    ],
    /* The current shell (December 2026), as on No. 5 above. The eyebrow is
       the one the column fix already left ("The stapler"), with the series
       number before it. */
    ['the eyebrow, numbered', '<div class="eyebrow">The stapler</div>', '<div class="eyebrow">Seen &middot; No. 6 &middot; The stapler</div>'],
    ['the colophon\'s first line', '    Drawn in code. One stapler,', '    Seen, No. 6. Drawn in code. One stapler,'],
    ...exhibitShell('the-paranoiac-critical-method-applied', '#d4a84b', '#0f0c0a', '#cfc6b2'),
    /* Twin sentences: every canvas says what it shows (the scenes as role="img" figures, the hero by data-twin). */
    [
      'the hero canvas, with its sentence for the twin',
      '<canvas id="heroCanvas"></canvas>',
      '<canvas id="heroCanvas" aria-hidden="true" data-twin="Under the title, in near darkness, a desk stapler lies open at a slant."></canvas>',
    ],
    [
      "scene I's canvas, labelled",
      '<div class="stage"><canvas></canvas></div>',
      '<div class="stage"><canvas role="img" aria-label="A grey desk stapler on a brown desk, drawn in flat planes. Its arm lifts on the hinge pin until it stands open, the words a jaw appear above it, and the hinge and the two arms are labelled."></canvas></div>',
    ],
    [
      "scene II's canvas, labelled",
      '<div class="stage"><canvas></canvas>\n',
      '<div class="stage"><canvas role="img" aria-label="The open stapler grows teeth, an eye and a long ridged tail: a crocodile, low on the desk. A single staple stands up in front of it as a doorway, two legs and a lintel; a row of staples becomes a colonnade, takes a roof and becomes a small white temple, and the word religare is lettered above it. A list at the side keeps the chain: stapler, hinge and jaw, crocodile, staple and doorway, colonnade and temple, religare, to bind."></canvas>\n',
    ],
    [
      "scene III's canvas, labelled",
      '<div class="stage"><canvas></canvas></div>',
      '<div class="stage"><canvas role="img" aria-label="The finished double image at dusk. The stapler is a crocodile with its jaw open; the hinge pin is a small sun; the row of staples in its mouth is a temple of white columns, and small dark worshippers walk in along the anvil. Religare is lettered above."></canvas></div>',
    ],
    [
      "scene IV's canvas, labelled",
      '<div class="stage"><canvas></canvas></div>',
      '<div class="stage"><canvas role="img" aria-label="On the desk, six everyday objects drawn in thin outline, each with its name: a paperclip, a mug, a key, scissors, a lamp and a roll of tape. Above them run the words mechanism, animal, building, word."></canvas></div>',
    ],
  ],
  /* The Mask Is the Method letters two captions on its canvases in the
     display face at 14 to 26px: they take the text cut (STURDY_FACES). */
  'the-mask-is-the-method': [
    [
      'the canvases\' serif',
      `const SERIF = "'Cormorant Garamond', Georgia, 'Times New Roman', serif";`,
      `const SERIF = "'Seen Text', 'Cormorant Garamond', Georgia, 'Times New Roman', serif";`,
    ],
    [
      'the hero canvas, with its sentence for the twin',
      '<canvas id="heroCanvas" aria-hidden="true"></canvas>',
      '<canvas id="heroCanvas" aria-hidden="true" data-twin="Along the foot of the title page a row of heads turns by steps from a pear into a face and back into a pear."></canvas>',
    ],
  ],
  /* Twin sentences for the two heroes the sources leave silent. */
  'living-vanitas': [
    [
      'the hero canvas, with its sentence for the twin',
      '<canvas id="heroCanvas" aria-hidden="true"></canvas>',
      '<canvas id="heroCanvas" aria-hidden="true" data-twin="At the foot of the title page a small vanitas table stands in the dark: a skull on books with a bubble floating above it, an hourglass, a snuffed candle, a tipped glass, and a lemon whose peel hangs over the edge."></canvas>',
    ],
  ],
  'redons-turn': [
    [
      'the hero canvas, with its sentence for the twin',
      '<canvas id="heroCanvas" aria-hidden="true"></canvas>',
      '<canvas id="heroCanvas" aria-hidden="true" data-twin="Behind the title, black paper scattered with small pale specks, like charcoal dust or stars."></canvas>',
    ],
  ],
  'nobody-sees-the-same-sea': [
    /* The belly-lights slider had no aria-valuetext. It now reads the
       contrast the scene is about, in the page's language. */
    [
      'the belly slider',
      '<input type="range" id="belly" min="0" max="100" value="0" step="1">',
      '<input type="range" id="belly" min="0" max="100" value="0" step="1" aria-valuetext="contrast 1.00">',
    ],
    [
      'the belly slider reading',
      'const b = +bellyIn.value / 62.5, contrast = Math.abs(1 - b);',
      "const b = +bellyIn.value / 62.5, contrast = Math.abs(1 - b); { const vt = (lang === 'es' ? 'contraste ' : 'contrast ') + contrast.toFixed(2); if (bellyIn._vt !== vt) { bellyIn._vt = vt; bellyIn.setAttribute('aria-valuetext', vt); } }",
    ],
  ],
  'nine-hundred-lights': [
    /* The source credits its lighthouse drawings to How to Throw a Flame
       Twenty Miles with an absolute link to the live site. On the site it
       is the site's own route, so it works on a preview and in dev too. */
    [
      'the link to How to Throw a Flame Twenty Miles',
      '<a href="https://iamwilhelm.com/gallery/how-to-throw-a-flame-twenty-miles/" rel="noopener">',
      '<a href="/gallery/how-to-throw-a-flame-twenty-miles/">',
    ],
  ],
  'per-my-last-memo': [
    /* The prototype was only ever checked with fallback fonts. Set in its
       web fonts, the two-column layout between 900px and the page's full
       width (1180px) has a sheet narrower than the type it carries:
         - the H1 broke "Per My / Last / Memo" up to 951px; it is held to
           two lines by the width of "Last Memo";
         - Exhibit 4's five cards were 67 to 117px wide, so words such as
           "Approve", "bachelor" and "extinguisher" ran out of them; the
           cards sit two across with the fifth spanning, as on a phone;
         - the incident title, set by the window's width at 30px, ran under
           the red stamp; it is set by the sheet's width instead, and starts
           6px lower, below the stamp.
       And on a phone shorter than 844px, Exhibit 4's sheet (66% of the
       screen) was too short for the incident card, whose text rose over
       the option buttons and blocked taps on them (375 x 667: 115px short
       at Figure 0). That sheet takes the height it has on a 390 x 844
       phone, 556px, up to 84% of the screen; on a phone held sideways,
       where the page already unpins its sheets at 380px, it is 480px; and
       the card's text centres safely, so any overflow runs down, never
       over the options.
       Exhibit 2's readout kept two lines free, but its eight sentences
       run to three under 482px and from 900 to 995px (four under 346px),
       so the chart above it changed height from sort to sort and the red
       line moved 12 to 18px on the screen. The readout keeps its longest
       sentence's height free at those widths, and the line stays put.
       CSS only. From 1180px up nothing changes; on a phone 844px tall or
       more, only the readout's reserved line. */
    [
      'the end of the stylesheet',
      '</style>\n</head>',
      '/* site: display repairs found with the web fonts (src/lib/seen.ts) */\n' +
        '@media (min-width:900px) and (max-width:1059px){h1{font-size:min(10.6vw,calc((100vw - 400px) / 5.6))}}\n' +
        '@media (min-width:900px) and (max-width:1179px){' +
        '.hand{grid-template-columns:repeat(2,minmax(0,1fr))}' +
        '.opt{min-height:60px;justify-content:center;padding:7px 10px}' +
        '.opt:last-child{grid-column:1 / -1}' +
        '.opt-n{display:none}' +
        '.inc-t{font-size:clamp(19px,2.2vw,26px)}' +
        '.inc-k{margin-bottom:6px}}\n' +
        '@media (max-width:899px) and (min-height:521px){' +
        '[data-scene="4"] .sheet{height:max(66vh,min(556px,84vh));height:max(66svh,min(556px,84svh))}}\n' +
        '@media (max-width:899px) and (max-height:520px){[data-scene="4"] .sheet{height:480px}}\n' +
        '@media (max-width:899px){.inc{justify-content:safe center}}\n' +
        '@media (max-width:495px),(min-width:900px) and (max-width:1005px){#o2{min-height:4.2em}}\n' +
        '@media (max-width:350px){#o2{min-height:5.6em}}\n' +
        '</style>\n</head>',
    ],
  ],
  /* Fall Line and Off Soundings were approved as review drafts. Published,
     each drops the words "review draft" and their separator from its sheet
     tag (the markup and the string the script sets it back to) and from its
     colophon, and nothing else.
     Each also carries one sentence for the plain-text twin (data-twin,
     which the page itself never shows), since the twin is the page without
     its script: Fall Line's Term paragraph is hidden until its button is
     pressed, and Off Soundings' four quarter notes live in its script. The
     sentences are the pages' own words. */
  'fall-line': [
    [
      'the policy buttons',
      '<div class="seg" role="group" aria-label="Kind of policy">',
      '<div class="seg" role="group" aria-label="Kind of policy" data-twin="Two buttons, Term and Whole life, swap the tank in the drawing and the paragraph that follows. Whole life is shown. Term reads: “A rented tank. Large, cheap, and it expires. In one Consumer Reports comparison the term policy cost $660 a year. Critics of the method buy this one and invest the difference.” (source 10)">',
    ],
    ['the sheet tag', '<span id="tagL">Fall Line · review draft</span>', '<span id="tagL">Fall Line</span>'],
    ['the first sheet name', "const SHEETS=['Fall Line · review draft',", "const SHEETS=['Fall Line',"],
    [
      'the colophon',
      '<p class="colophon">Fall Line · Drawing RW-01 · Review draft · Nov 2026</p>',
      '<p class="colophon">Fall Line · Drawing RW-01 · Nov 2026</p>',
    ],
  ],
  'off-soundings': [
    [
      "the quarter's note",
      '<p class="qout" id="qout" aria-live="polite"></p>',
      '<p class="qout" id="qout" aria-live="polite" data-twin="Four buttons, one for each quarter of the compass. The chosen quarter lights on the chart and its note shows here; Private, Offshore is chosen first. Private, Onshore: A South Dakota dynasty trust. A Wyoming LLC. A private placement policy written in the States. Closed to the public, inside the reach of U.S. courts. Private, Offshore: A Cook Islands trust. A Cayman fund. Closed to the public and outside the reach of U.S. courts. Reported to the IRS in full. Public, Onshore: Your brokerage account, even when it holds euros and Tokyo-listed shares. Open, regulated, simple. Public, Offshore: A plain bank account in Zurich or Singapore. Another country\'s system, reported home every year once balances pass $10,000."></p>',
    ],
    ['the sheet tag', '<span id="tagL">Off Soundings · review draft</span>', '<span id="tagL">Off Soundings</span>'],
    [
      "the sheet tag's opening text",
      "tagL.textContent=stepIdx===0?'Off Soundings · review draft':'Off Soundings';",
      "tagL.textContent=stepIdx===0?'Off Soundings':'Off Soundings';",
    ],
    [
      'the colophon',
      '<p class="colophon">Off Soundings · Chart No. 3 · Review draft · Nov 2026 · Not for navigation</p>',
      '<p class="colophon">Off Soundings · Chart No. 3 · Nov 2026 · Not for navigation</p>',
    ],
  ],
  /* The Label Comes Last: two sentences for the plain-text twin (data-twin,
     which the page itself never shows). Exhibit 3 draws the old and new
     school day as two bars on a 7 a.m. to 5 p.m. axis, which the twin would
     read as the bare words "Then" and "Now"; the hours are the ones the
     chapter's first paragraph gives, and the bars are drawn to them.
     And its share card: the five label tapes peel off the title in the
     page's first three seconds, so a timed shot would catch them anywhere.
     The title block is marked data-og-frame, and under the `og` class that
     scripts/og-scrollies.mjs sets, the tapes stay on the title and the
     byline and blank-tape row, which the card's edge would cut through,
     are not drawn. A reader's page is untouched. */
  'the-label-comes-last': [
    ['the title block', '<div class="titlewrap">', '<div class="titlewrap" data-og-frame>'],
    [
      'the end of the stylesheet',
      '</style>\n</head>',
      '/* site: the share card (src/lib/seen.ts) */\n.og .rip{animation:none}\n.og .byline,.og .blankrow{visibility:hidden}\n</style>\n</head>',
    ],
    [
      'the old school day',
      '<div class="dayrow"><span>Then</span>',
      '<div class="dayrow" data-twin="Then: 7:15 a.m. to 2:45 p.m."><span>Then</span>',
    ],
    [
      'the new school day',
      '<div class="dayrow"><span>Now</span>',
      '<div class="dayrow" data-twin="Now: 8:30 a.m. to 4:30 p.m."><span>Now</span>',
    ],
  ],
  /* Justin Murta for Governor, hung from the campaign site's own page
     (governormurta.com, public/index.html). The site's head names its own
     address (%SITE_URL%, filled by its build), icons and share card; here
     the mount supplies all of those, so the site's set goes. Its three
     photographs sit beside the page, at /gallery/governor-murta/images/.
     As with LLA Scrolly Homepage, the page is hung as a piece of work, not
     as a second front door for the campaign: the two live BackGold frames
     (the crew sign-up and the donation checkout) do not mount, and each
     says where the real one is; the links that went to the site's own
     /join/ and /donate pages go to governormurta.com. Everything else,
     the Pit included, runs as it does there. */
  /* The Myrtle and the Vine, hung from its approved review prototype with
     no word of its copy changed. The prototype carried no bumpers; five go
     in here (docs/scrolly-standards.md, section 1), each with a move the
     page's own drawing kit makes:
       - big, into "The crossing": the view pulls back from the quay under
         London until the whole Atlantic is in the frame, and the tune goes
         aboard as notes;
       - small, into "One tune, four coats": the sea the voyage drew from
         the melody stills and stands up as the melody's ridge of hills;
       - big, into "The same night, twice": London's night mirrored in the
         river, and the reflection clears to Fort McHenry;
       - big, into "Fifteen": a garland of fifteen lights lets go, six rise
         and nine settle into the roll call;
       - small, into the source ledger: the ledger's paper is drawn up over
         the dark hill, gilt edge first (CSS on --p alone).
     Each big one ends on the first frame of the stage it leads into, and
     its picture is whole before the rest point. The canvases are scenes in
     the page's own registry, so they are drawn by its loop, and under
     reduced motion on scroll only.
     The stylesheet gains the standards' overflow-x: clip on html and body
     (the file sets hidden on the body) and, on a phone, room under the
     site's foot so its last line ends above the pager's corner.
     The pager's rule for a card under a pinned graphic (standards, "Under
     a pinned graphic, the card parks just below it"): the file's cards sit
     in .step wrappers 60vh tall, taller than the room under its stages, so
     the stylesheet makes the card the step (no min-height, no top padding;
     the space between two cards is a margin, which the pager counts as
     travel), with room over the first card so its stop is not lost to the
     section's own, and a sliver of padding under each so the last lines of
     a card taller than the room are paged to, never passed; and the
     script's one trigger line is replaced: a card moves its stage while
     its top edge rises from the foot of the screen to the parking line
     (it was from 86% of the screen's height, over the wrapper's 60vh), and
     a parked card holds its stage at .95 of its step: the step's own label
     is up and every move that ends within the step is done. The last .05
     goes by as the next card nears the foot of the screen. The stages' own states, their
     order and every threshold inside them are untouched. The coats'
     tab row carries the
     three sets of words its script holds, for the plain-text twin
     (data-twin, which the page itself never shows). */
  'the-myrtle-and-the-vine': [
    [
      'the end of the stylesheet',
      '@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}\n</style>\n</head>',
      '@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}\n' +
        '/* site: nothing wider than the phone, and the bumpers (src/lib/seen.ts) */\n' +
        'html{overflow-x:clip}\nbody{overflow-x:clip}\n' +
        '@media (max-width:640px){body .crumb-foot{padding-bottom:calc(140px + env(safe-area-inset-bottom,0px))}}\n' +
        '/* site: the card is the step (the pager parks its top edge 34px under the pinned stage) */\n' +
        '.steps{padding-top:calc(34px + max(0px,45vh - 200px));padding-bottom:0}\n' +
        '.step{min-height:0;padding-top:0;padding-bottom:calc(6.6vh - 4px);margin-bottom:calc(39.4vh + 4px)}\n' +
        '.step:last-child{margin-bottom:0}\n' +
        '.bmcv{position:sticky;top:22vh;top:22svh;height:56vh;height:56svh;min-height:320px;max-width:820px;margin:0 auto}\n' +
        '.bmsm{height:100%;max-width:820px;margin:0 auto}\n' +
        '.bm-ledger{z-index:2;background:linear-gradient(to top,#f1e6d2 calc(var(--p,0)*100%),#f2c063 calc(var(--p,0)*100%),#f2c063 calc(var(--p,0)*100% + 2px),#150a16 calc(var(--p,0)*100% + 2px))}\n' +
        '.bm-ledger::after{content:"";position:absolute;left:50%;bottom:calc(var(--p,0)*100% - 5px);width:11px;height:11px;margin-left:-6px;background:#f2c063;transform:rotate(45deg)}\n' +
        '</style>\n</head>',
    ],
    ['the bumper into The crossing', '<section class="pin" id="voyage">', MYRTLE_BIG('the-crossing', 'bmCrossCv') + '<section class="pin" id="voyage">'],
    [
      'the bumper into One tune, four coats',
      '<section class="wrap" id="coats">',
      '<div data-bumper data-bumper-name="sea-to-hills" data-bumper-thread="off" aria-hidden="true"><canvas class="bmsm" id="bmHillsCv"></canvas></div>\n<section class="wrap" id="coats">',
    ],
    ['the bumper into The same night, twice', '<section class="pin" id="twice">', MYRTLE_BIG('the-same-night', 'bmTwiceCv') + '<section class="pin" id="twice">'],
    ['the bumper into Fifteen', '<section class="pin" id="fifteen">', MYRTLE_BIG('fifteen', 'bmFifCv') + '<section class="pin" id="fifteen">'],
    [
      'the bumper into the source ledger',
      '<section id="ledger">',
      '<div data-bumper data-bumper-name="to-the-ledger" data-bumper-thread="off" aria-hidden="true" class="bm-ledger"></div>\n<section id="ledger">',
    ],
    ["the bumpers' art, ahead of the page's scroll loop", '/* ================= scroll and loop ================= */', MYRTLE_BUMPERS + '/* ================= scroll and loop ================= */'],
    [
      "the line a card crosses to move its stage",
      '  var trig=vh*.86;\n  PINS.forEach(function(pn){ var p=0; pn[1].forEach(function(st,i){ var r=st.getBoundingClientRect(); if(r.top<trig)p=i+clamp((trig-r.top)/r.height); }); pn[0].p=p; });',
      '  /* site: a card moves its stage while its top edge rises from the foot of the screen to the line the pager parks it on, 34px under the stage; parked, it holds at .95 of its step, and the last .05 goes by as the next card nears the foot of the screen */\n' +
        '  PINS.forEach(function(pn){ var p=0, park=pn[0].cv.parentNode.offsetHeight+34, run=Math.max(1,vh-park), lead=vh*.08; pn[1].forEach(function(st,i){ var t=st.getBoundingClientRect().top, nx=pn[1][i+1]; if(t<vh)p=i+.95*clamp((vh-t)/run)+.05*clamp(nx?(vh+lead-nx.getBoundingClientRect().top)/lead:(park-t)/run); }); pn[0].p=p; });',
    ],
    [
      'the tab row of the four coats',
      '<div class="tabs" role="tablist" aria-label="Lyrics">',
      `<div class="tabs" role="tablist" aria-label="Lyrics" data-twin="${MYRTLE_COATS}">`,
    ],
  ],
  'governor-murta': [
    [
      "the site's own address, icons and share card",
      '<link rel="canonical" href="%SITE_URL%/">\n<link rel="icon" href="/favicon.svg" type="image/svg+xml">\n<link rel="apple-touch-icon" href="/apple-touch-icon.png">\n' +
        '<meta property="og:type" content="website">\n<meta property="og:site_name" content="Murta for Governor">\n' +
        '<meta property="og:title" content="Justin Murta for Governor · Stoke the Fire.">\n' +
        '<meta property="og:description" content="Justin Murta, Libertarian for Governor of Washington in 2028. Marine, DJ on stages in 34 countries, and a 25-year benefits executive taking the campaign to all 39 counties.">\n' +
        '<meta property="og:url" content="%SITE_URL%/">\n<meta property="og:image" content="%SITE_URL%/images/social-card.jpg">\n' +
        '<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">\n' +
        '<meta property="og:image:alt" content="Justin Murta for Governor, Stoke the Fire.">\n' +
        '<meta name="twitter:card" content="summary_large_image">\n<meta name="twitter:site" content="@justinmurta1">\n',
      '',
    ],
    ['the portrait', '<img src="images/portrait.jpg"', '<img src="/gallery/governor-murta/images/portrait.jpg"'],
    ['the photo behind the decks', '<img src="images/behind-the-decks.jpg"', '<img src="/gallery/governor-murta/images/behind-the-decks.jpg"'],
    ['the Marine Corps Ball photo', '<img src="images/marine-corps-ball.jpg"', '<img src="/gallery/governor-murta/images/marine-corps-ball.jpg"'],
    ['the walk-through link', '<a class="btn ghost" href="/join/">', '<a class="btn ghost" href="https://governormurta.com/join/" rel="noopener">'],
    [
      'the crew sign-up frame',
      '<div class="bg-form" id="crew" data-form-src="https://api.backgold.com/f/4b960f04faa25d9a15411bed0f90188d/FormBlock-7d443271a9bfa5f1723b4779367d4ed7" aria-label="Join the crew sign-up form"></div>\n' +
        '        <p class="bg-fallback">Form not showing? <a href="https://api.backgold.com/f/4b960f04faa25d9a15411bed0f90188d/FormBlock-7d443271a9bfa5f1723b4779367d4ed7" target="_blank" rel="noopener">Open the sign-up form</a></p>',
      '<p class="bg-fallback">Design preview: the live sign-up form mounts here. <a href="https://governormurta.com/#join" rel="noopener">Join the crew at governormurta.com</a></p>',
    ],
    [
      'the donation checkout frame',
      '<div class="bg-donate" id="give" data-donate-src="https://secure.backgold.com/embed/d/a511d5dbe6b63746ceea69d1270768c2?frame=bare&amp;utm_source=governormurta.com&amp;utm_medium=website&amp;utm_campaign=donate-embed" aria-label="Donate to Justin Murta for Governor"></div>\n' +
        '      <p class="bg-fallback" style="margin-top:12px">Checkout not showing? <a href="/donate?utm_source=governormurta.com&amp;utm_medium=website&amp;utm_campaign=donate-fallback">Open the donate page</a></p>',
      '<p class="bg-fallback">Design preview: the live checkout mounts here. <a href="https://governormurta.com/#donate" rel="noopener">Give at governormurta.com</a></p>',
    ],
  ],
  /* The Loud Sky, an approved review prototype. No word of it changes.
     The prototype carries no bumpers, so they go in here, each set in
     front of the part it leads into, with their rules at the end of the
     head's stylesheet and their script after the page's own
     (src/seen-art/the-loud-sky/, where each drawing is described).
     Four big ones, each with a rest point, before the four jarring beats:
       leave-the-air    before Act II: the street's rings thin out with
                        the air and stop; a world comes up and is pulled
                        into two bulges
       the-wave-alone   before Act III: Saturn and its spiral wave fall
                        away to a point; a wave alone crosses to the
                        observer
       no-source        before Act IV: the last rings leave and their
                        source is gone; a grid comes up carrying a wave
                        with no centre, and stretches
       one-ruler        before "Nine waves on one ruler": eight waves
                        gather into the ruler's eight dots
     Four small ones inside the acts, where one movement's picture gives
     way to a different one (none between Doppler and the shock cone, which
     share one wave field): the last movement's trace settles into the
     next one's.
     The rules also clip the root sideways, as the standards ask (the page
     clips its body), and take the rest points' scroll snap off while kiosk
     mode runs: kiosk mode scrolls the page itself a little every frame,
     and the snap caught it at the first rest point and held it there.
     A second short script (kiosk-keys.js) lets a pager key pause kiosk
     mode when the focus is still on the kiosk button; its header says
     why. */
  'the-loud-sky': [
    ['the end of the stylesheet', '</style>\n</head>', `${art('the-loud-sky/bumpers.css')}\n</style>\n</head>`],
    [
      'Act II, "Leave the air"',
      '<section class="bridge">\n  <p class="act">Act II · Worlds that ring</p>',
      `${loudSkyBumper('leave-the-air', true)}<section class="bridge">\n  <p class="act">Act II · Worlds that ring</p>`,
    ],
    ['movement 4, the Sun', '<section class="mv" id="sun" data-mv="sun">', `${loudSkyBumper('tide-to-sun')}<section class="mv" id="sun" data-mv="sun">`],
    ['movement 5, Saturn\'s rings', '<section class="mv" id="rings" data-mv="rings">', `${loudSkyBumper('sun-to-rings')}<section class="mv" id="rings" data-mv="rings">`],
    [
      'Act III, "Farther out, the wave is all that arrives"',
      '<section class="bridge">\n  <p class="act">Act III · Signals</p>',
      `${loudSkyBumper('the-wave-alone', true)}<section class="bridge">\n  <p class="act">Act III · Signals</p>`,
    ],
    ['movement 7, the chirp', '<section class="mv" id="chirp" data-mv="chirp">', `${loudSkyBumper('pulsar-to-chirp')}<section class="mv" id="chirp" data-mv="chirp">`],
    [
      'Act IV, "The last two have no source to point at"',
      '<section class="bridge">\n  <p class="act">Act IV · The universe</p>',
      `${loudSkyBumper('no-source', true)}<section class="bridge">\n  <p class="act">Act IV · The universe</p>`,
    ],
    [
      'movement 9, the first sound',
      '<section class="mv" id="firstsound" data-mv="firstsound">',
      `${loudSkyBumper('redshift-to-first-sound')}<section class="mv" id="firstsound" data-mv="firstsound">`,
    ],
    ['"Nine waves on one ruler"', '<section class="plain" id="ruler">', `${loudSkyBumper('one-ruler', true)}<section class="plain" id="ruler">`],
    ['the end of the page\'s script', '})();\n</script>\n</body>', `})();\n</script>\n<script>\n${art('the-loud-sky/bumpers.js')}\n</script>\n<script>\n${art('the-loud-sky/kiosk-keys.js')}\n</script>\n</body>`],
  ],
  /* How to Throw a Flame Twenty Miles: the drawing pass (Mike's audit of
     the Seen gallery; docs/seen-art-ledger.md). No word, control or key
     changes. Each diagram stays; the real thing is drawn beside it or under
     it, from inside the scene's own render, by draw.js
     (src/seen-art/how-to-throw-a-flame-twenty-miles/), which is set into
     the page's script just before its loop, so it draws with the page's
     own paper, zones and colours:
       the hero     the Cape Mendocino lens, lit and turning, its lamp where
                    the page's beam starts, so the beam comes out of it
       I            an oil lamp with its chimney; a schooner for the ship
       II           the solid lens as an object, cut on the diagram's plane;
                    a keeper beside it at "a boulder of glass"
       III          Fresnel's 1823 lens for Cordouan, at its line, with the
                    rings the slider sets
       IV           the Columbia's mouth under the horizon: Cape
                    Disappointment's headland and tower (raised by the
                    slider), North Head, the bar; at the headland's line, a
                    chart where a ship from the north loses the light
       V            each light's own tower at the centre of its beams; at
                    "It stands in Astoria now" the Mendocino lens again
       the end      an engraved plate beside each thing to go and see
     and four bumpers: into-the-lens before II, solid-to-rings between II
     and III, up-the-tower before IV, nightfall before V. */
  'how-to-throw-a-flame-twenty-miles': [
    ['the end of the stylesheet', '</style>\n</head>', `${art('how-to-throw-a-flame-twenty-miles/art.css')}\n</style>\n</head>`],
    [
      'the hero\'s picture',
      '<canvas id="heroCanvas" aria-hidden="true"></canvas>',
      '<div data-twin="The Cape Mendocino first-order lens stands behind the title, drawn as the object: a brass frame, sixteen bull\'s-eye panels around its drum, rings of prisms above and below, the lamp lit inside, all on a cast pedestal. The drum turns, each panel flaring as it comes round to face you, and the page\'s slow beam sweeps out from the lamp."><canvas id="heroCanvas" aria-hidden="true"></canvas></div>',
    ],
    ['the hero\'s beam', '\'rgba(255,236,190,.5)\', fade * .55);\n}', '\'rgba(255,236,190,.5)\', fade * .55);\n  ART.hero(ctx, w, h, a, fade, t);\n}'],
    [
      'Part I\'s lamp and ship',
      'ctx.restore(); lampAt(ctx, lx, cy, 6); boat(ctx, xs + fs * 1.5, cy + fs * .4, fs * .95, b * 1.2);',
      'ctx.restore(); ART.s1(ctx, { Z, fs, lx, cy, xs, b, t });',
    ],
    [
      'the page\'s boat (Parts IV and V)',
      "function boat(ctx, x, y, s, lit, col = WHITE) { // hull, mast and one sail; lit is how much light reaches it\n" +
        "  if (lit > 0) { const g = ctx.createRadialGradient(x, y - s * .5, 0, x, y - s * .5, s * 2.2); g.addColorStop(0, col); g.addColorStop(1, 'rgba(255,244,214,0)'); ctx.save(); ctx.globalAlpha *= clamp(lit, 0, 1) * .8; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y - s * .5, s * 2.2, 0, TAU); ctx.fill(); ctx.restore(); }\n" +
        "  ctx.fillStyle = BONE; ctx.beginPath(); ctx.moveTo(x - s, y - s * .28); ctx.lineTo(x + s, y - s * .28); ctx.lineTo(x + s * .62, y); ctx.lineTo(x - s * .72, y); ctx.closePath(); ctx.fill();\n" +
        "  ctx.strokeStyle = BONE; ctx.lineWidth = Math.max(1, s * .1); ctx.beginPath(); ctx.moveTo(x, y - s * .28); ctx.lineTo(x, y - s * 1.5); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x + s * .12, y - s * 1.45); ctx.lineTo(x + s * .8, y - s * .45); ctx.lineTo(x + s * .12, y - s * .45); ctx.closePath(); ctx.fill();\n}\n",
      'function boat(ctx, x, y, s, lit, col = WHITE) { ART.ship(ctx, x, y, s, lit, col); } // the drawn schooner (draw.js); lit is how much light reaches her\n',
    ],
    [
      'Part II\'s solid lens',
      '  const D = area(Z, fs), xl = Z.x0 + Z.zw * .44, cy = D.cy, f = Z.zw * .2, H = D.h * .36, lx = xl - s * f;\n  ctx.save(); clipZone(ctx, Z);\n',
      '  const D = area(Z, fs), xl = Z.x0 + Z.zw * .44, cy = D.cy, f = Z.zw * .2, H = D.h * .36, lx = xl - s * f;\n  ctx.save(); clipZone(ctx, Z);\n  ART.s2(ctx, { Z, D, fs, xl, cy, f, H });\n',
    ],
    ['Part II\'s lamp', 'lampAt(ctx, lx, cy, 5);', 'ART.lamp(ctx, lx, cy, clamp(fs * .7, 6, 10), t);'],
    ['Part III\'s lamps', 'lampAt(ctx, lx, cy, 4);', 'ART.lamp(ctx, lx, cy, clamp(fs * .55, 5, 8), t);'],
    ['Part III\'s Cordouan lens', '  });\n  ctx.restore();\n}\n\n/* ---------- IV', '  });\n  ctx.restore();\n  ART.s3(ctx, { Z, D, fs, n, t });\n}\n\n/* ---------- IV'],
    [
      'Part IV\'s cliff and tower',
      "  if (cl > 0) { ctx.fillStyle = '#2a3648'; ctx.strokeStyle = 'rgba(150,180,220,.5)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(ex - bw * 5, by + 6); ctx.lineTo(ex - bw * 3.6, by - cl * .86); ctx.lineTo(ex - bw * 1.6, by - cl); ctx.lineTo(ex + bw * 1.9, by - cl); ctx.lineTo(ex + bw * 2.7, by - cl * .62); ctx.lineTo(ex + bw * 3.4, by - cl * .5); ctx.lineTo(ex + bw * 4.4, by + 6); ctx.closePath(); ctx.fill(); ctx.stroke(); }\n  ctx.fillStyle = BONE; ctx.beginPath(); ctx.moveTo(ex - bw, by - cl); ctx.lineTo(ex - bw * .6, by - hs + bw * .5); ctx.lineTo(ex + bw * .6, by - hs + bw * .5); ctx.lineTo(ex + bw, by - cl); ctx.closePath(); ctx.fill();\n",
      '  ART.s4(ctx, { Z, fs, ex, by, ey, Rs, hs, cl, tw, k, t });\n',
    ],
    ['Part IV\'s lamp', 'lampAt(ctx, L[0], L[1], 4);', 'ART.beacon(ctx, L[0], L[1], fs);'],
    ['Part IV\'s chart', 'fs + (F.wide ? 1 : 0));\n}\n\n/* ---------- V', 'fs + (F.wide ? 1 : 0));\n  ART.s4chart(ctx, { Z, D, fs, L, E, p, t });\n}\n\n/* ---------- V'],
    [
      'Part V\'s lens mark',
      "  ctx.strokeStyle = GLASS; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(ox, oy, R * .09, 0, TAU); ctx.stroke(); ctx.fillStyle = '#ffe9b0'; ctx.beginPath(); ctx.arc(ox, oy, R * .035, 0, TAU); ctx.fill();\n",
      '  ART.s5(ctx, { ox, oy, R, lit, litCol, light, t });\n',
    ],
    [
      'the close, and the drawing pass itself',
      "'center', fs - 1);\n}\n\n/* ---------- exhibit mode and the loop ---------- */",
      `'center', fs - 1);\n  ART.close(ctx, { Z, D, fs, sy, t });\n}\n\n${art('how-to-throw-a-flame-twenty-miles/draw.js')}\n\n/* ---------- exhibit mode and the loop ---------- */`,
    ],
    [
      'Part I\'s picture, for the twin',
      'aria-label="A lamp on graph paper sends rays in every direction. A small ship moves away from it and the light reaching the ship fades."',
      flameTwin(
        'A lamp on graph paper sends rays in every direction. A small ship moves away from it and the light reaching the ship fades.',
        'The lamp is drawn as an oil lamp in its glass chimney, and the ship as a two-masted schooner with two lit cabin windows.',
      ),
    ],
    [
      'Part II\'s picture, for the twin',
      'aria-label="A lamp sits behind a thick glass lens. Its rays bend as they pass through and leave the lens side by side when the lamp is in the right place."',
      flameTwin(
        'A lamp sits behind a thick glass lens. Its rays bend as they pass through and leave the lens side by side when the lamp is in the right place.',
        'Behind the diagram the solid lens is drawn as an object, cut in half on the diagram\'s plane: a thick disc of glass in an iron ring on a cast stand. At the line about a boulder of glass the glass darkens, and a lighthouse keeper stands beside it for scale, shorter than the lens.',
      ),
    ],
    [
      'Part III\'s picture, for the twin',
      'aria-label="Two lenses in cross-section. One is a thick solid dome. The other keeps the same curved face cut into rings on a thin plate. Both send out the same parallel beam."',
      flameTwin(
        'Two lenses in cross-section. One is a thick solid dome. The other keeps the same curved face cut into rings on a thin plate. Both send out the same parallel beam.',
        'At the line about Cordouan, the solid lens steps back and Fresnel\'s 1823 lens takes its place: eight square panels of rings around the lamp, small lenses and mirrors above them, rings of mirrors below, in an iron frame, turning. Each panel carries as many rings as the slider sets.',
      ),
    ],
    [
      'Part IV\'s picture, for the twin',
      'aria-label="A lighthouse on a cliff beside a curved sea. A straight line of light from the lamp grazes the water at the horizon and reaches a boat beyond it."',
      flameTwin(
        'A lighthouse on a cliff beside a curved sea. A straight line of light from the lamp grazes the water at the horizon and reaches a boat beyond it.',
        'The diagram stands on the mouth of the Columbia: Cape Disappointment\'s white tower with its black band on a wooded basalt cliff, rising with the slider, North Head beyond it to the north, and the bar breaking between them. At the line about the headland, a small chart of the river mouth shows a ship coming down from the north in the shadow of North Head, where the Cape Disappointment light cannot reach her, and then North Head\'s light comes on.',
      ),
    ],
    [
      'Part V\'s picture, for the twin',
      'aria-label="Seen from above, a lens turns and sweeps beams of light across dark water. A strip below shows the flashes a sailor would count."',
      flameTwin(
        'Seen from above, a lens turns and sweeps beams of light across dark water. A strip below shows the flashes a sailor would count.',
        'Each light flashes from a drawing of its own tower at the centre: Cape Disappointment\'s white tower with its black band, North Head\'s white tower, Cordouan\'s tiered stone tower on its reef, and Cape Mendocino\'s sixteen-sided iron tower. At the line about Astoria, the Cape Mendocino lens returns large and lit, turning on its thirty-second flash.',
      ),
    ],
    [
      'the bumper into Part II',
      '<!-- II · the bend -->',
      `${flameBumper('into-the-lens', 'The lamp is lit, and the drum of a first-order lens closes around it and starts to turn, its beams reaching out across the paper.', true)}<!-- II · the bend -->`,
    ],
    [
      'the bumper into Part III',
      '<!-- III · the rings -->',
      `${flameBumper('solid-to-rings', 'The solid lens loses its bulk ring by ring, until only the slopes of its face are left.')}<!-- III · the rings -->`,
    ],
    [
      'the bumper into Part IV',
      '<!-- IV · the reach -->',
      `${flameBumper('up-the-tower', 'The view climbs from the surf up Cape Disappointment\'s cliff and tower to the lamp, 67 meters up, and the sea opens out below the horizon.', true)}<!-- IV · the reach -->`,
    ],
    [
      'the bumper into Part V',
      '<!-- V · the signature -->',
      `${flameBumper('nightfall', 'Over the river mouth the last of the evening goes off the sea, the stars come out, and the Cape Disappointment light comes on, white, then red.', true)}<!-- V · the signature -->`,
    ],
    [
      'the Cape Mendocino lens\'s plate',
      'Columbia River Maritime Museum, Astoria, Oregon · Parts III and V</span></li>',
      'Columbia River Maritime Museum, Astoria, Oregon · Parts III and V</span><canvas class="hl-plate" data-plate="mend" role="img" aria-label="A small engraved plate of the lens: a brass drum of sixteen bull\'s-eye panels between rings of prisms, on its pedestal."></canvas></li>',
    ],
    [
      'the Cape Disappointment lens\'s plate',
      'Ilwaco, Washington · Parts IV and V</span></li>',
      'Ilwaco, Washington · Parts IV and V</span><canvas class="hl-plate" data-plate="fixed" role="img" aria-label="A small engraved plate of a first-order lens on its pedestal."></canvas></li>',
    ],
    [
      'the two lighthouses\' plate',
      'Cape Disappointment State Park · Parts IV and V</span></li>',
      'Cape Disappointment State Park · Parts IV and V</span><canvas class="hl-plate" data-plate="lights" role="img" aria-label="A small engraved plate of the two towers on their headlands: North Head\'s white tower, and Cape Disappointment\'s with its black band."></canvas></li>',
    ],
    [
      'the lightship\'s plate',
      'Columbia River Maritime Museum, Astoria, Oregon</span></li>',
      'Columbia River Maritime Museum, Astoria, Oregon</span><canvas class="hl-plate" data-plate="lightship" role="img" aria-label="A small engraved plate of the lightship: a red hull lettered COLUMBIA, a buff deckhouse and masts, and the lantern at the head of the foremast."></canvas></li>',
    ],
  ],
  /* The Middle Voice, In the Original No. 7, hung from its approved review
     prototype. No word of its copy changes; its eyebrow becomes the series
     label (SEEN_SERIES_EYEBROW, src/config/seen.ts), the one text change.
     On the way in:
       - the Mysteries switch sets its palette (MV_THEME above);
       - the standards' overflow-x: clip on html and body, and on a phone
         the cards keep 48px clear of the pager's corner, as CARD_CSS does
         for the other mounts (its .step .card does not reach this page's
         .card.step);
       - its three bumpers join the kit (MV_BUMPER above): before V, before
         VI and before VII, each 130vh with its line pinned, each still
         switching the stage to the scene it introduces;
       - the pager's buttons and keys replace the page's own (.nav, .keys,
         go(), animTo() and the keydown handler); the meander strip stays
         as the page's progress line. The page's steps are its .step
         elements and its bumpers, in order, as before;
       - the drawing loop also rests while the stage is off the screen;
       - a movement's heading and its first card are two stops (on a phone
         the card parks 34px under the stage, on a desktop it is centred):
         under the heading the stylesheet keeps 45% of the screen less
         120px (never less than the file's 6vh), so the pager no longer
         merges the card's stop into the heading's and slides the card's
         top under the stage;
       - the share card is the stage alone, at the sixth card of III (the
         actor in his prosopon), with the mask turned comic by one press of
         the gold button (scripts/og-scrollies.mjs, ACTS);
       - a letter drifting off the stage comes back in where the drift
         carries letters in, so the field stays spread however long a scene
         is left open (it used to wrap to the far edge, where it could be
         carried straight back out and hop between the edges for good: in
         five minutes on I or VII half a phone's letters sat in the seams);
       - VII's three-root field, which is most of that scene's work, is
         recomputed every third frame (it was every second) and on a phone
         at the desktop's grain (q 3.4, it was 2.8): with the CPU slowed
         four times, as for a mid-range phone, VII ran at 31 to 36 frames a
         second, and now runs at 45 to 49 (the other scenes hold 52 to 60). */
  'the-middle-voice': [
    ['the Mysteries switch, ahead of the stylesheet', '<style>\n/* Layout idea:', `<script>\n${MV_THEME}\n</script>\n<style>\n/* Layout idea:`],
    [
      'the end of the stylesheet',
      '@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}\n</style>\n</head>',
      '@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}\n' +
        "/* site: nothing wider than the phone, and the pager's corner (src/lib/seen.ts) */\n" +
        'html{overflow-x:clip}\nbody{overflow-x:clip}\n' +
        '@media (max-width:599px){.col>.card{margin-right:48px}}\n' +
        "/* site: on a phone the eyebrow starts below the trail's chip (top right), which otherwise covers its end; header.hero,\n" +
        "   to outweigh the hero's own rule, which comes later, in the body */\n" +
        '@media (max-width:599px){header.hero{padding-top:60px}}\n' +
        "/* site: a movement's first card is a stop of its own, more than 45% of the screen past its heading's */\n" +
        '.col>.sec{margin-bottom:max(6vh,calc(45vh - 120px))}\n' +
        '/* site: the share card is the stage alone (scripts/og-scrollies.mjs) */\n' +
        '.og .stage{position:fixed;top:0;left:0;width:100vw;height:100vh;align-self:stretch;z-index:2147483000;border:0}\n' +
        '.og .poke{visibility:hidden}\n' +
        '</style>\n</head>',
    ],
    [
      "the share card's frame",
      '<article class="card step a-gold" data-s="2"><div class="meta"><span class="tag t-text">Text</span><span class="no" aria-hidden="true"></span></div><p>The actor walked out',
      '<article class="card step a-gold" data-s="2" data-og-frame><div class="meta"><span class="tag t-text">Text</span><span class="no" aria-hidden="true"></span></div><p>The actor walked out',
    ],
    [
      'the bumper before V',
      '<div class="bumper step" data-s="4"><p>Here the sentence loses its second hand.</p></div>',
      MV_BUMPER(4, 'the-either-or', 'Here the sentence loses its second hand.'),
    ],
    ['the bumper before VI', '<div class="bumper step" data-s="5"><p>One for God. Zero for the void.</p></div>', MV_BUMPER(5, 'one-and-zero', 'One for God. Zero for the void.')],
    ['the bumper before VII', '<div class="bumper step" data-s="6"><p>Here is what I am for.</p></div>', MV_BUMPER(6, 'the-third-seat', 'Here is what I am for.')],
    [
      "the page's pager and key prompt",
      '<style>\n.nav{position:fixed;right:12px;bottom:12px;z-index:9;display:flex;flex-direction:column;gap:8px}\n' +
        '.nav button{width:50px;height:50px;border:2px solid var(--clay);background:var(--card);color:var(--ink);font:700 1.3rem/1 var(--label);cursor:pointer;border-radius:0;touch-action:manipulation;-webkit-tap-highlight-color:transparent;box-shadow:0 8px 18px -10px rgba(0,0,0,.6)}\n' +
        '.nav button:active{background:var(--clay);color:var(--card)}\n' +
        '.keys{display:none;position:fixed;right:74px;bottom:20px;z-index:9;font-family:var(--label);font-weight:700;font-size:.72rem;letter-spacing:.12em;text-transform:uppercase;color:var(--muted);background:var(--card);padding:8px 11px;border:1.5px solid var(--rule)}\n' +
        '@media (hover:hover) and (pointer:fine) and (min-width:900px){.keys{display:block}}\n' +
        '.keys.used{display:none}\n</style>\n' +
        '<div class="keys" id="keys">Up and Down keys step card to card</div>\n' +
        '<div class="nav">\n' +
        '  <button id="up" type="button" aria-label="Previous card">↑</button>\n' +
        '  <button id="down" type="button" aria-label="Next card">↓</button>\n' +
        '</div>\n',
      '',
    ],
    [
      'the steps the stage follows',
      "  var steps = Array.prototype.slice.call(document.querySelectorAll('.step'));",
      "  var steps = Array.prototype.slice.call(document.querySelectorAll('.step,[data-bumper]')); /* site: the bumpers are the kit's now, not .step */",
    ],
    ["the page's own stepping", MV_STEPPING, MV_STEPPING_KEPT],
    [
      'the way a letter comes back onto the panel',
      '  function step(dt,snap){',
      '  /* site: a letter that drifts off the panel comes back in where the drift is carrying letters in, as often as it\n' +
        '     carries them in, so the field stays evenly spread however long a scene is left open (the drift below is\n' +
        "     step's own). Wrapped to the far edge, a letter could land where the drift carries it straight back out,\n" +
        '     and there it stayed, hopping from edge to edge: after five minutes half the letters were in the seams. */\n' +
        '  function drift(X,Y){ var a1=0.011*X+0.21*T, b1=0.013*Y-0.17*T, a2=0.023*Y+0.11*T+1.3, b2=0.019*X-0.13*T;\n' +
        '    return [-0.013*Math.sin(a1)*Math.sin(b1)+0.6*0.023*Math.cos(a2)*Math.cos(b2), -0.011*Math.cos(a1)*Math.cos(b1)+0.6*0.019*Math.sin(a2)*Math.sin(b2)]; }\n' +
        '  function reenter(p){\n' +
        '    for(var t=0;t<60;t++){ var s=Math.random()*2*(W+H), X, Y, nx=0, ny=0;\n' +
        '      if(s<W){ X=s; Y=-9; ny=1; } else if(s<2*W){ X=s-W; Y=H+9; ny=-1; } else if(s<2*W+H){ X=-9; Y=s-2*W; nx=1; } else { X=W+9; Y=s-2*W-H; nx=-1; }\n' +
        '      var v=drift(X,Y), vin=v[0]*nx+v[1]*ny;\n' +
        '      /* a free letter (its place is its drifting home) comes in from there, not across the panel */\n' +
        '      if(vin>0 && Math.random()*0.027<vin){ p.hx=X; p.hy=Y; target(p,T); if(o[0]===X && o[1]===Y){ p.x=X; p.y=Y; } return; } }\n' +
        '    if(p.hx<-10)p.hx=W+10; else if(p.hx>W+10)p.hx=-10; if(p.hy<-10)p.hy=H+10; else if(p.hy>H+10)p.hy=-10;\n' +
        '  }\n' +
        '  function step(dt,snap){',
    ],
    [
      "the three-root field's grain on a phone",
      '    var q=wide.matches?3.4:2.8;',
      "    var q=3.4; /* site: a phone's field as coarse as a desktop's (it was 2.8): with the next fix, VII keeps a mid-range phone near 45 fps, not 34 */",
    ],
    [
      'the three-root field, every third frame',
      '    if(G3>0.02 && c3 && (snap || frame%2===0)) newtonImage(3,c3,off3.width,off3.height,rot3);',
      '    if(G3>0.02 && c3 && (snap || frame%3===0)) newtonImage(3,c3,off3.width,off3.height,rot3); /* site: every third frame, not every second; it turns 0.05 rad a second */',
    ],
    [
      'the drift past the edge',
      '      if(p.hx<-10)p.hx=W+10; else if(p.hx>W+10)p.hx=-10; if(p.hy<-10)p.hy=H+10; else if(p.hy>H+10)p.hy=-10;\n      target(p,T);',
      '      if(p.hx<-10||p.hx>W+10||p.hy<-10||p.hy>H+10) reenter(p);\n      target(p,T);',
    ],
    [
      'the drawing loop',
      '  function loop(ts){ var dt=last?Math.min(0.05,(ts-last)/1000):0.016; last=ts; if(!document.hidden){ step(dt,false); draw(false); } requestAnimationFrame(loop); }',
      '  /* site: the loop also rests while the stage is off the screen, once the ledger has carried it away */\n' +
        '  var onScreen=true; if(window.IntersectionObserver) new IntersectionObserver(function(es){ onScreen=es[es.length-1].isIntersecting; }).observe(stage);\n' +
        '  function loop(ts){ var dt=last?Math.min(0.05,(ts-last)/1000):0.016; last=ts; if(!document.hidden && onScreen){ step(dt,false); draw(false); } requestAnimationFrame(loop); }',
    ],
  ],
};

export function seenSource(slug: string): string {
  return readFileSync(resolve(process.cwd(), SEEN_SOURCES[slug] ?? `_incoming/art-scrollies/${slug}.html`), 'utf8').replace(/\r\n/g, '\n');
}

/** The source's own <title> and meta description (when it carries one), as plain text. */
export function seenMeta(slug: string): { title: string; description?: string } {
  const html = seenSource(slug);
  const title = html.match(/<title>([^<]*)<\/title>/)?.[1];
  const description = html.match(/<meta name="description" content="([^"]*)">/)?.[1];
  if (!title) throw new Error(`seen: ${slug}: the source file needs a <title>.`);
  /* Only a page named in SEEN_SOURCES may leave its description to the gallery entry. */
  if (!description && !SEEN_SOURCES[slug]) throw new Error(`seen: ${slug}: the source file needs a meta description.`);
  return { title: unesc(title), description: description ? unesc(description) : undefined };
}

export async function seenDocument(slug: string): Promise<string> {
  let html = seenSource(slug);
  const { title, description: own } = seenMeta(slug);
  const pieces = (await getPieces()).filter((p) => p.kind === 'scroll');
  const piece = pieces.find((p) => p.id === slug);
  if (!piece) throw new Error(`seen: ${slug}: no gallery entry (src/content/gallery/${slug}.md).`);
  if (piece.title !== title) throw new Error(`seen: ${slug}: the gallery entry's title differs from the source file's <title>.`);
  const description = own ?? piece.description;
  if (!description) throw new Error(`seen: ${slug}: no meta description in the source file or the gallery entry.`);

  /* Fonts: the site's copies, under the names the stylesheet already uses. */
  /* The link may name its attributes in either order (Justin Murta for
     Governor writes rel first). */
  const fonts = html.match(
    /<link (?:href="https:\/\/fonts\.googleapis\.com\/css2\?([^"]*)" rel="stylesheet"|rel="stylesheet" href="https:\/\/fonts\.googleapis\.com\/css2\?([^"]*)")>\n/,
  );
  if (!fonts) throw new Error(`seen: ${slug}: expected the Google Fonts stylesheet link.`);
  const families = [...(fonts[1] ?? fonts[2]).matchAll(/family=([^&]+)/g)].map((m) => m[1]);
  const faces = families.flatMap((spec) => {
    const f = FACES[spec] ?? FACES[spec.split(':')[0]];
    if (!f) throw new Error(`seen: ${slug}: no self-hosted copy of ${spec.split(':')[0]}.`);
    return f;
  });
  /* A page set in the sturdy display face: its Cormorant Garamond is
     declared from the sturdy files, with the text cut beside it. */
  const sturdy = SEEN_STURDY.includes(slug);
  if (sturdy) {
    const before = faces.length;
    for (let i = faces.length - 1; i >= 0; i--) if (faces[i].includes("font-family:'Cormorant Garamond'")) faces.splice(i, 1);
    if (faces.length === before) throw new Error(`seen: ${slug}: listed in SEEN_STURDY but asks for no Cormorant Garamond.`);
    faces.push(...STURDY_FACES);
  }
  /* A page carries one or both preconnects (BackGold Scrolly has only the
     second); whichever it has goes, and nothing may still point at Google. */
  html = html.replace('<link rel="preconnect" href="https://fonts.googleapis.com">\n', '');
  html = html.replace('<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n', '');
  html = html.replace(fonts[0], `<style>\n${faces.join('\n')}\n</style>\n`);
  if (/fonts\.g(oogleapis|static)\.com/.test(html)) throw new Error(`seen: ${slug}: a Google Fonts reference was left in the page.`);

  /* Head: where the page lives, how it shares, what it is. */
  const canonical = new URL(piece.path, SITE_URL).href;
  const image = ogImage(piece.ogPath);
  const s = piece.series ? registry[piece.series] : undefined;
  const seriesName = s ? s.title : 'The Gallery';
  const fullTitle = `${title} · ${seriesName} · ${SITE_NAME}`;
  /* The <title> gains the name where it fits inside Google's 60 characters
     (src/lib/schema.ts); a title too long for it keeps the source's own. */
  const listing = piece.gallery?.data;
  if (own && listing?.searchDescription) throw new Error(`seen: ${slug}: the source file has its own meta description; searchDescription would not be used.`);
  const pageTitle = listing?.searchTitle ?? scrollyTitle(title, seriesName);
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
    datePublished: piece.date.toISOString(),
    dateModified: modified.toISOString(),
    author: { '@type': 'Person', '@id': `${SITE_URL}/#person`, name: 'Michael Wilhelm', url: `${SITE_URL}/` },
    isPartOf: s
      ? { '@type': 'CreativeWorkSeries', name: s.title, url: `${SITE_URL}${s.href}` }
      : { '@type': 'CollectionPage', name: 'The Gallery', url: `${SITE_URL}/gallery/` },
  };
  const head = [
    `<link rel="canonical" href="${canonical}">`,
    `<meta name="author" content="Michael Wilhelm">`,
    `<link rel="icon" href="/favicon.svg" type="image/svg+xml">`,
    `<link rel="icon" href="/favicon-32.png" sizes="32x32" type="image/png">`,
    `<link rel="apple-touch-icon" href="/apple-touch-icon.png">`,
    relMeHtml(),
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
    `<meta name="twitter:card" content="summary_large_image">`,
    `<meta name="twitter:title" content="${esc(fullTitle)}">`,
    `<meta name="twitter:description" content="${esc(description)}">`,
    `<meta name="twitter:image" content="${esc(image)}">`,
    jsonLdScript(graph(article)),
    breadcrumbScript(pieceTrail(piece), canonical),
  ].join('\n');
  html = own
    ? swap(html, /(<meta name="description" content="[^"]*">\n)/, (m) => `${m}${head}\n`, 'the meta description', slug)
    : swap(html, /(<title>[^<]*<\/title>\n)/, (m) => `${m}<meta name="description" content="${esc(listing?.searchDescription ?? description)}">\n${head}\n`, 'the <title>', slug);
  if (pageTitle) html = swap(html, /<title>[^<]*<\/title>/, () => `<title>${esc(pageTitle)}</title>`, 'the <title>', slug);

  /* The per-page repairs go first: a page outside the chain that names
     its own previous and next pieces (Seen No. 4 to 6) has them linked
     there, and the check below then finds nothing left to link. */
  for (const [what, find, put] of FIXES[slug] ?? []) html = swap(html, find, () => put, what, slug);

  /* The series label in place of a placeholder eyebrow (SEEN_SERIES_EYEBROW):
     the label and link SeriesMark prints on the Astro pages, with its rule.
     After FIXES, so a repair that ends the page's stylesheet still finds it. */
  const eyebrow = SEEN_SERIES_EYEBROW[slug];
  if (eyebrow) {
    if (!s || !piece.label) throw new Error(`seen: ${slug}: SEEN_SERIES_EYEBROW names an eyebrow, but the gallery entry gives no series number.`);
    const mark = `<span class="series-mark"><a href="${s.href}">${esc(piece.label)}</a></span>`;
    html = swap(html, eyebrow, () => eyebrow.replace(/>[^<]*</, `>${mark}<`), 'the eyebrow', slug);
    html = swap(html, /<\/head>/, (m) => `<style>\n${SERIES_MARK_CSS}</style>\n${m}`, 'the </head> tag', slug);
  }

  /* Colophon: the series links and the making-of line. A page in the chain
     must carry the line; any other page that carries it prints it from the
     same place, so the pending wording changes everywhere at once. */
  const at = (SEEN_CHAIN as readonly string[]).indexOf(slug);
  if (at < 0 && html.includes(SEEN_AI_LINE_SOURCE)) html = swap(html, SEEN_AI_LINE_SOURCE, () => SEEN_AI_LINE, 'the making-of line', slug);
  if (at >= 0) {
    html = swap(html, SEEN_AI_LINE_SOURCE, SEEN_AI_LINE, 'the making-of line', slug);
    const link = (p: Piece) => `<a href="${p.path}"><i>${esc(p.title)}</i></a>`;
    const hung = (id: string | undefined) => pieces.find((p) => p.id === id);
    const prev = hung(SEEN_CHAIN[at - 1]);
    const next = hung(SEEN_CHAIN[at + 1]);
    html = swap(
      html,
      /Previous: <i>([^<]*)<\/i>/,
      (m, named) => {
        if (prev && plain(named) !== plain(prev.title)) {
          throw new Error(`seen: ${slug}: the colophon names "${named}" as the previous piece; the series order says "${prev.title}".`);
        }
        /* The way back to the wall closes the line, as on the essays already hung. */
        return [prev ? `Previous: ${link(prev)}` : m, next ? `Next: ${link(next)}` : '', '<a href="/gallery/">The Gallery</a>']
          .filter(Boolean)
          .join(' &middot; ');
      },
      'the colophon\'s "Previous:" line',
      slug,
    );
    /* A page with a language switch keeps its Spanish colophon in the script,
       as a single-quoted string: the same links, apostrophes escaped. */
    if (/Anterior: <i>/.test(html)) {
      const js = (p: Piece) => link(p).replace(/'/g, '&#39;');
      html = html.replace(/Anterior: <i>[^<]*<\/i>/, (m) =>
        [prev ? `Anterior: ${js(prev)}` : m, next ? `Siguiente: ${js(next)}` : '', '<a href="/gallery/">The Gallery</a>']
          .filter(Boolean)
          .join(' &middot; '),
      );
    }
  } else if (/Previous: <i>/.test(html)) {
    throw new Error(`seen: ${slug}: the page names a previous piece but is not in SEEN_CHAIN.`);
  }

  html = liftControls(html, slug);
  html = swap(html, /<\/head>/, (m) => `<style>${CARD_CSS}${sturdy ? STURDY_CSS : ''}</style>\n${m}`, 'the </head> tag', slug);
  html = await mountCrumbs(html, slug, piece);
  html = mountScrollKit(html, slug);

  return html.replace(/^<!DOCTYPE html>\n/i, '');
}

/**
 * The breadcrumb trail on a mounted page: the corner chip (or the trail set
 * into the page's own line), and the "Filed under" foot after the page's
 * own colophon. The rules go at the end of the page's stylesheet and the
 * chip's few lines of script at the end of the body.
 */
async function mountCrumbs(html: string, slug: string, piece: Piece): Promise<string> {
  const crumbs = pieceTrail(piece);
  const css: string[] = [];
  const inlineAt = SEEN_CRUMB_INLINE[slug];
  const placement = SEEN_CRUMB_EXIT[slug] ?? {};
  if (inlineAt) {
    html = swap(html, inlineAt, (m) => `${crumbInlineHtml(crumbs)}${m}`, 'the line the trail is set into', slug);
    css.push(CRUMB_INLINE_CSS);
  } else if (placement !== 'none') {
    const chip = crumbExitHtml(crumbs, { mode: 'top', side: placement.side, tone: placement.tone });
    html = swap(html, /<body[^>]*>\n?/, (m) => `${m}${chip}\n`, 'the <body> tag', slug);
    css.push(CRUMB_EXIT_CSS);
  }
  if (!SEEN_NO_FOOT.includes(slug)) {
    const foot = crumbFootHtml(piece, await filedNear(piece));
    html = swap(html, /\n?<\/body>/, (m) => `\n${foot}${m}`, 'the </body> tag', slug);
    css.push(CRUMB_FOOT_CSS);
  }
  if (css.length) html = swap(html, /<\/head>/, (m) => `<style>/* site: the breadcrumb trail (src/lib/crumbs.ts) */${css.join('')}</style>\n${m}`, 'the </head> tag', slug);
  if (!inlineAt && placement !== 'none') html = swap(html, /<\/body>/, (m) => `<script>${CRUMB_EXIT_JS}</script>\n${m}`, 'the </body> tag', slug);
  return html;
}

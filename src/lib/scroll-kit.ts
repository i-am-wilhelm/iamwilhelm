/**
 * The scroll kit: what every scroll page carries besides its own design.
 *
 *   - the pager, on every page of the site: up and down buttons in a
 *     bottom corner on a touch screen; with a keyboard, the Up and Down
 *     keys (and Page Up, Page Down, Space, Home, End) on a spring glide,
 *     a short prompt, and Left, Right and Enter for a piece's own
 *     animations where it marks a key stage;
 *   - bumpers: stretches of scroll with no text that slow the reader into a
 *     jarring part (inert on a page that has none).
 *
 * The kit itself is five plain files in src/scroll-kit/ (pager.js,
 * pager.css, pager.html, bumpers.js, bumpers.css), read here as text so
 * every mount ships the same bytes: Poem.astro, Museum.astro and the
 * pages that stand alone through ScrollKit.astro, and the whole-document
 * mounts (src/lib/seen.ts, src/lib/futurist.ts) through `mountScrollKit`. `npm run kit` prints the
 * same kit for a prototype to paste. Settings by piece are in
 * src/config/scroll-kit.ts; the rules for a new scrolly are in
 * docs/scrolly-standards.md.
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { KEYS, PAGER, type KeyStage, type PagerOptions } from '../config/scroll-kit.ts';

const read = (name: string): string => readFileSync(resolve(process.cwd(), 'src/scroll-kit', name), 'utf8').replace(/\r\n/g, '\n').trim();

export const PAGER_CSS = read('pager.css');
export const PAGER_JS = read('pager.js');
export const BUMPERS_CSS = read('bumpers.css');
export const BUMPERS_JS = read('bumpers.js');

const PAGER_HTML = read('pager.html');

const attr = (v: string): string => v.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

/** What the prompt says where there is a keyboard: on a piece, and on any other page of the site. */
export const pagerHint = (page = false): string => `Up and Down keys step through the ${page ? 'page' : 'piece'} · hold to glide`;

export interface PagerMarkup extends PagerOptions {
  /** True on a page that is not a piece (the foyer, the gallery, a services page): the prompt says "the page". */
  page?: boolean;
  /** Key stages for a page mounted from a source file (src/config/scroll-kit.ts, KEYS). */
  stages?: KeyStage[];
}

/**
 * The pager's markup (src/scroll-kit/pager.html, filled in). It ships
 * hidden; the script shows it on a page long enough to need it. Kept out
 * of the share card, the previews (data-og-hide) and the plain-text twin
 * (data-twin-skip).
 */
export function pagerHtml({ side = 'right', page = false, stages }: PagerMarkup = {}): string {
  return PAGER_HTML.replace('{{side}}', side === 'left' ? ' iw-pager--left' : '')
    .replace(/\{\{noun\}\}/g, page ? 'page' : 'piece')
    .replace('{{stages}}', stages?.length ? ` data-iw-stages="${attr(JSON.stringify(stages))}"` : '');
}

/** The block `npm run kit` prints for a prototype, between its two markers. */
const PASTED_KIT = /<!--scroll-kit-->[\s\S]*?<!--\/scroll-kit-->\n?/g;

/** A script's text made safe to sit inside a <script> element. */
const inline = (js: string): string => js.replace(/<\/(script)/gi, '<\\/$1');

export interface ScrollKit {
  /** The pager's markup, or '' for a piece that takes none. */
  html: string;
  css: string;
  js: string;
}

/**
 * The kit for one page: bumpers always (inert without markup), the pager
 * unless the piece opts out. `page` is true for a page that is not a piece.
 */
export function scrollKit(slug: string | undefined, page = false): ScrollKit {
  const opts = slug && !page ? PAGER[slug] : undefined;
  const pager = opts !== false;
  return {
    html: pager ? pagerHtml({ ...(opts || {}), page, stages: slug && !page ? KEYS[slug] : undefined }) : '',
    css: `/* site: the scroll kit (src/scroll-kit/) */\n${BUMPERS_CSS}${pager ? `\n${PAGER_CSS}` : ''}`,
    js: inline(`${BUMPERS_JS}${pager ? `\n${PAGER_JS}` : ''}`),
  };
}

/**
 * The kit set into a whole document: its rules at the end of the head, its
 * markup and script at the end of the body, in place of any copy a
 * prototype pasted in (npm run kit). Throws when the document has
 * no </head> or </body> to take them, so a page cannot ship without it.
 */
export function mountScrollKit(html: string, slug: string): string {
  const kit = scrollKit(slug);
  /* A prototype's pasted copy (npm run kit) comes out; the current kit goes in. */
  html = html.replace(PASTED_KIT, '');
  if (!/<\/head>/.test(html) || !/<\/body>/.test(html)) throw new Error(`scroll kit: ${slug}: the document needs a </head> and a </body>.`);
  return html
    .replace(/<\/head>/, () => `<style>${kit.css}</style>\n</head>`)
    .replace(/<\/body>(?![\s\S]*<\/body>)/, () => `${kit.html}<script>${kit.js}</script>\n</body>`);
}

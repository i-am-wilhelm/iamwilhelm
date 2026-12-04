/**
 * The scroll kit: what every scroll page carries besides its own design.
 *
 *   - the pager: up and down buttons in a bottom corner on a touch screen,
 *     the Up and Down keys and a short prompt where there is a keyboard;
 *   - bumpers: stretches of scroll with no text that slow the reader into a
 *     jarring part (inert on a page that has none).
 *
 * The kit itself is four plain files in src/scroll-kit/ (pager.js,
 * pager.css, bumpers.js, bumpers.css), read here as text so the three
 * mounts ship the same bytes: Poem.astro and the Descent page through
 * ScrollKit.astro, and the whole-document mounts (src/lib/seen.ts,
 * src/lib/futurist.ts) through `mountScrollKit`. `npm run kit` prints the
 * same kit for a prototype to paste. Settings by piece are in
 * src/config/scroll-kit.ts; the rules for a new scrolly are in
 * docs/scrolly-standards.md.
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { PAGER, type PagerOptions } from '../config/scroll-kit.ts';

const read = (name: string): string => readFileSync(resolve(process.cwd(), 'src/scroll-kit', name), 'utf8').replace(/\r\n/g, '\n').trim();

export const PAGER_CSS = read('pager.css');
export const PAGER_JS = read('pager.js');
export const BUMPERS_CSS = read('bumpers.css');
export const BUMPERS_JS = read('bumpers.js');

const ARROW_UP = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 19V5M5.5 11.5 12 5l6.5 6.5"/></svg>';
const ARROW_DOWN = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 5v14M5.5 12.5 12 19l6.5-6.5"/></svg>';

/** What the prompt says where there is a keyboard. */
export const PAGER_HINT = 'Up and Down keys step through the piece';

/**
 * The pager's markup. It ships hidden; the script shows it on a page long
 * enough to need it. Kept out of the share card, the previews
 * (data-og-hide) and the plain-text twin (data-twin-skip).
 */
export function pagerHtml({ side = 'right' }: PagerOptions = {}): string {
  return [
    `<nav class="iw-pager${side === 'left' ? ' iw-pager--left' : ''}" data-iw-pager aria-label="Step through the piece" data-og-hide data-twin-skip hidden>`,
    `<span class="iw-pager__hint" aria-hidden="true">${PAGER_HINT}</span>`,
    `<span class="iw-pager__keys">`,
    `<button type="button" class="iw-pager__btn" aria-label="Previous part" aria-keyshortcuts="ArrowUp">${ARROW_UP}</button>`,
    `<button type="button" class="iw-pager__btn" aria-label="Next part" aria-keyshortcuts="ArrowDown">${ARROW_DOWN}</button>`,
    `</span>`,
    `</nav>`,
  ].join('');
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

/** The kit for one piece: bumpers always (inert without markup), the pager unless the piece opts out. */
export function scrollKit(slug: string | undefined): ScrollKit {
  const opts = slug ? PAGER[slug] : undefined;
  const pager = opts !== false;
  return {
    html: pager ? pagerHtml(opts || {}) : '',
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

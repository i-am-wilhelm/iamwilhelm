/**
 * Prints the scroll kit (src/scroll-kit/) as one paste-ready block for a
 * prototype built outside the repo: the pager's markup, the rules and the
 * script, exactly as the site mounts them. Paste it before </body>, with
 * its two marker comments: when the file is hung, the mount takes the
 * pasted block out and sets the current kit in its place.
 *
 *   npm run kit            the pager and the bumpers
 *   npm run kit -- left    the pager in the bottom-left corner
 *
 * docs/scrolly-standards.md says how a page uses them.
 */
import { readFileSync } from 'node:fs';

const read = (name) => readFileSync(new URL(`../src/scroll-kit/${name}`, import.meta.url), 'utf8').trim();
const left = process.argv.includes('left');

const up = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 19V5M5.5 11.5 12 5l6.5 6.5"/></svg>';
const down = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 5v14M5.5 12.5 12 19l6.5-6.5"/></svg>';

process.stdout.write(
  [
    '<!--scroll-kit-->',
    '<!-- The scroll kit (iamwilhelm.com, src/scroll-kit/): the pager and the bumpers. The site\'s mount replaces this block with its own copy. -->',
    `<style>\n${read('bumpers.css')}\n${read('pager.css')}\n</style>`,
    `<nav class="iw-pager${left ? ' iw-pager--left' : ''}" data-iw-pager aria-label="Step through the piece" data-og-hide data-twin-skip hidden><span class="iw-pager__hint" aria-hidden="true">Up and Down keys step through the piece</span><span class="iw-pager__keys"><button type="button" class="iw-pager__btn" aria-label="Previous part" aria-keyshortcuts="ArrowUp">${up}</button><button type="button" class="iw-pager__btn" aria-label="Next part" aria-keyshortcuts="ArrowDown">${down}</button></span></nav>`,
    `<script>\n${read('bumpers.js')}\n${read('pager.js')}\n</script>`,
    '<!--/scroll-kit-->',
    '',
  ].join('\n'),
);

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

const nav = read('pager.html').replace('{{side}}', left ? ' iw-pager--left' : '').replace(/\{\{noun\}\}/g, 'piece').replace('{{stages}}', '');

process.stdout.write(
  [
    '<!--scroll-kit-->',
    '<!-- The scroll kit (iamwilhelm.com, src/scroll-kit/): the pager and the bumpers. The site\'s mount replaces this block with its own copy. -->',
    `<style>\n${read('bumpers.css')}\n${read('pager.css')}\n</style>`,
    nav,
    `<script>\n${read('bumpers.js')}\n${read('pager.js')}\n</script>`,
    '<!--/scroll-kit-->',
    '',
  ].join('\n'),
);

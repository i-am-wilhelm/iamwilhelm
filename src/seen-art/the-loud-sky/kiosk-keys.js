/* The Loud Sky: a pager key while kiosk mode runs. Plain script, set into
   the page by src/lib/seen.ts (FIXES); the source file ships as delivered.

   Kiosk mode stands aside for twelve seconds at any key, except one aimed
   at its own buttons, so that Enter or Space on "Kiosk mode" can switch it
   without pausing it. After a click on that button the focus is still on
   it, so the site's Up, Down, Page and Home/End keys were aimed at it too:
   kiosk mode kept scrolling under the pager's glide and cut it short part
   of the way to the next stop. Here those keys, and only those, are passed
   on to the page as a key pressed anywhere else, which is the pause the
   page already makes. Nothing of the page's is rewritten. */
(() => {
  'use strict';
  const KEYS = ['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End'];
  addEventListener('keydown', (e) => {
    if (!e.isTrusted || e.altKey || e.ctrlKey || e.metaKey || KEYS.indexOf(e.key) < 0) return;
    if (!document.body.classList.contains('kiosk')) return;
    const t = e.target;
    if (!(t && t.closest && t.closest('[data-kiosk],#kx'))) return;
    document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'Unidentified', bubbles: true }));
  }, true);
})();

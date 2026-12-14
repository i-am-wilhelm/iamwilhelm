/* site: exhibit mode for a Seen page whose source has none (src/seen-art/exhibit/).
   The button in the end section turns it on (and "#exhibit" in the address
   opens the page in it): the type grows, outbound links go quiet, and after
   20 s without a touch the page tours itself slowly, rests at the end, and
   starts over. Under reduced motion it never moves by itself. */
(() => {
  'use strict';
  const root = document.documentElement, btn = document.getElementById('exhibitBtn'), exit = document.getElementById('exitExhibit');
  if (!btn || !exit) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let exhibit = false, lastInput = 0, lastT = 0, endHold = 0;
  function setExhibit(on) {
    exhibit = on; root.classList.toggle('exhibit', on); btn.setAttribute('aria-pressed', String(on)); lastInput = performance.now();
    try { if (on) location.hash = 'exhibit'; else if (location.hash === '#exhibit') history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
    if (on) window.scrollTo(0, 0);
    if (on && !reduce) requestAnimationFrame(tour);
  }
  btn.addEventListener('click', () => setExhibit(!exhibit));
  exit.addEventListener('click', () => setExhibit(false));
  for (const ev of ['pointerdown', 'wheel', 'keydown', 'touchstart']) addEventListener(ev, () => { lastInput = performance.now(); }, { passive: true });
  function tour(t) {
    if (!exhibit) return;
    const dt = Math.min(64, t - lastT); lastT = t;
    if (t - lastInput > 20000) {
      const max = root.scrollHeight - innerHeight;
      if (scrollY >= max - 2) { endHold += dt; if (endHold > 9000) { endHold = 0; window.scrollTo(0, 0); } }
      else window.scrollBy(0, Math.max(1, dt * 0.07));
    }
    requestAnimationFrame(tour);
  }
  if (location.hash === '#exhibit') setExhibit(true);
})();

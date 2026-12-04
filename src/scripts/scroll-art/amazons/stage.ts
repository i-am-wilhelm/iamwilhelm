/**
 * True Amazons: nothing animates off stage. The page has a dozen small
 * loops (the glint and the drip on each blade plate, the hearth's flames,
 * the pot, the Gorgon's veins); each one that runs out of sight still
 * costs a style pass a frame. Anything not near the screen is given
 * `.offstage`, and the CSS pauses it there.
 */
export function stage(selector: string) {
  if (!('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) e.target.classList.toggle('offstage', !e.isIntersecting);
  }, { rootMargin: '20% 0px 20% 0px' });
  document.querySelectorAll(selector).forEach((el) => io.observe(el));
}

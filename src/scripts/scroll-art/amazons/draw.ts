/**
 * True Amazons: drawings that draw themselves in. Each one is an svg whose
 * `.ink` strokes carry pathLength 1; when it comes up the page it is given
 * `.drawn`, and the CSS runs the strokes in and fades the filled parts up
 * after them. Without a script, or with reduced motion, nothing is hidden
 * to begin with: the drawing is simply there, whole.
 */
import { reduce } from '../kit';

export function drawIn(selector: string) {
  const els = Array.from(document.querySelectorAll(selector));
  if (reduce || !els.length || !('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) { e.target.classList.add('drawn'); io.unobserve(e.target); }
  }, { rootMargin: '0px 0px -16% 0px', threshold: 0.12 });
  for (const el of els) { el.classList.add('will-draw'); io.observe(el); }
}

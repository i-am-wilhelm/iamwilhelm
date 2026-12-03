/**
 * True Amazons, step V: the bow bends as the page's meter fills. The
 * page's own script owns the test; this only watches `#bowfill` and
 * redraws.
 */
import { bowShape } from './bow';

const fill = document.getElementById('bowfill');
const limbs = document.getElementById('bowlimbs'), grip = document.getElementById('bowgrip');
const cord = document.getElementById('bowcord'), shaft = document.getElementById('bowshaft');
if (fill && limbs && grip && cord && shaft) {
  const sync = () => {
    const v = parseFloat(fill.style.width);
    const b = bowShape((isFinite(v) ? v : 0) / 100);
    limbs.setAttribute('d', b.limbs); grip.setAttribute('d', b.grip); cord.setAttribute('d', b.cord);
    shaft.setAttribute('transform', 'translate(' + b.dx.toFixed(1) + ',0)');
  };
  new MutationObserver(sync).observe(fill, { attributes: true, attributeFilter: ['style'] });
  sync();
}

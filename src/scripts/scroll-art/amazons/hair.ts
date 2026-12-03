/**
 * True Amazons, step VIII: the dye goes into the hair strand by strand,
 * root to tip, as the slider moves. Each strand starts a little earlier or
 * later than its neighbours, so the colour creeps rather than wipes.
 */
const slider = document.querySelector<HTMLInputElement>('input#hair'), dye = document.getElementById('dye');
if (slider && dye) {
  const strands = Array.from(dye.querySelectorAll<SVGPathElement>('.strand'));
  const sync = () => {
    const v = parseFloat(slider.value), t = Math.max(0, Math.min(1, (isFinite(v) ? v : 0) / 100));
    for (const s of strands) {
      const k = parseFloat(s.dataset.k || '0') || 0;
      const f = Math.max(0, Math.min(1, t * 1.35 - k * 0.35));
      s.style.strokeDasharray = f.toFixed(3) + ' 2';
      s.style.opacity = f < 0.01 ? '0' : '1';
    }
  };
  slider.addEventListener('input', sync);
  sync();
}

// Virtual clock: performance.now, Date.now and requestAnimationFrame advance only when __tick(ms) is called,
// so every frame of the trailer is drawn at an exact time, however long the browser takes to draw it.
(() => {
  let vt = 1000; const realDateNow = Date.now.bind(Date); const d0 = realDateNow();
  let q = [], id = 0;
  performance.now = () => vt;
  Date.now = () => d0 + vt;
  window.requestAnimationFrame = (cb) => { q.push([++id, cb]); return id; };
  window.cancelAnimationFrame = (k) => { q = q.filter((x) => x[0] !== k); };
  window.__vt = () => vt;
  window.__tick = (ms) => { vt += ms; const run = q; q = []; for (const [, cb] of run) { try { cb(vt); } catch (e) { console.error(e); } } };
})();

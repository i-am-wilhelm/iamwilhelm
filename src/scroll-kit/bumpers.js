/* Bumpers: the script half (the dress is bumpers.css). Plain script, no
   build step. For every [data-bumper] on the page it
     - adds the thread, and in a big bumper the rest point, when the markup
       leaves them out (data-bumper-thread="off" on the bumper leaves the
       thread out; write your own [data-bumper-rest] to place the rest);
     - writes how far the middle of the screen has come through it to --p
       (0 to 1) and data-bumper-state (before, in, after);
     - sends an `iw:bumper` event from the bumper, bubbling, with
       { name, p, state } in detail, so a page's art can make its move:

         document.addEventListener('iw:bumper', (e) => {
           if (e.detail.name === 'lights-down') room.dim(e.detail.p);
         });

   `name` is the bumper's data-bumper-name. Nothing here touches a page
   with no bumpers. */
(function () {
  if (typeof document === 'undefined' || window.__iwBumpers) return;
  var list = [].slice.call(document.querySelectorAll('[data-bumper]'));
  if (!list.length) return;
  window.__iwBumpers = 1;

  var rests = 0;
  list.forEach(function (b) {
    if (b.getAttribute('data-bumper-thread') !== 'off' && !b.querySelector('[data-bumper-thread]')) {
      var t = document.createElement('span');
      t.setAttribute('data-bumper-thread', '');
      t.setAttribute('aria-hidden', 'true');
      b.insertBefore(t, b.firstChild);
    }
    if (b.getAttribute('data-bumper') === 'big' && !b.querySelector('[data-bumper-rest]')) {
      var r = document.createElement('span');
      r.setAttribute('data-bumper-rest', '');
      r.setAttribute('aria-hidden', 'true');
      b.appendChild(r);
    }
    if (b.querySelector('[data-bumper-rest]')) rests++;
    if (!b.hasAttribute('aria-hidden')) b.setAttribute('aria-hidden', 'true');
  });
  if (rests) document.documentElement.classList.add('iw-bumpers-rest');

  var last = [], raf = 0;
  function tick() {
    raf = 0;
    var h = window.innerHeight || document.documentElement.clientHeight;
    for (var i = 0; i < list.length; i++) {
      var b = list[i], r = b.getBoundingClientRect();
      if (!r.height) continue;
      var p = (h / 2 - r.top) / r.height;
      p = p < 0 ? 0 : p > 1 ? 1 : p;
      if (last[i] === p) continue;
      last[i] = p;
      var state = p <= 0 ? 'before' : p >= 1 ? 'after' : 'in';
      b.style.setProperty('--p', p.toFixed(4));
      b.setAttribute('data-bumper-state', state);
      b.dispatchEvent(new CustomEvent('iw:bumper', { bubbles: true, detail: { name: b.getAttribute('data-bumper-name') || '', p: p, state: state } }));
    }
  }
  function ask() { if (!raf) raf = requestAnimationFrame(tick); }
  window.addEventListener('scroll', ask, { passive: true });
  window.addEventListener('resize', ask);
  window.addEventListener('load', ask);
  tick();
})();

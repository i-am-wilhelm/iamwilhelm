// The reel's own layer, added to the page once it has loaded: the page's cards and nav put away, and the caption,
// the end card, the tag and the touch ring laid over it. No copy lives here: every caption is read from the page's
// card by number (window.__reel.read), and the title and series mark from the page's head.
(() => {
  const css = document.createElement('style');
  /* Frame sizes are CSS px; the film is twice that. Clear of the apps' chrome: 125 at the top, 210 at the foot. */
  css.textContent = `
    :root{--reel-stage:607px}
    body.song{--foot:var(--reel-stage)!important}
    ::-webkit-scrollbar{display:none}
    .song-slot>*,.song-foot,.song-act,.song-spiral,.song-toggle,.song-chip,.song-plus,.poem-exit,[class^=iw-pager],body.song>:not(main,#reel){visibility:hidden!important}
    [data-song] body.song .song-stage{border-width:0 0 1.5px}
    body.song .song-read{top:125px!important;left:20px!important;font-size:16px!important;gap:8px}
    body.song #song-panel{padding:.3rem .6rem}
    #reel{position:fixed;inset:0;z-index:99;pointer-events:none;color:#f3ead8;font-family:'Literata',Georgia,serif;font-variation-settings:'opsz' 18}
    #reel>*{position:absolute}
    #reel .say{left:28px;right:28px;top:624px;height:126px;font-weight:600;font-size:30px;line-height:1.27;text-wrap:balance;opacity:0}
    #reel .say.long{font-size:24px;line-height:1.28}
    #reel .tag{right:20px;top:125px;height:40px;padding:0 14px;display:grid;place-items:center;font:600 16px/1 'IBM Plex Mono',monospace;color:#15130f;background:#f1eadc;border-radius:3px;opacity:0}
    #reel .ring{width:58px;height:58px;margin:-29px 0 0 -29px;left:0;top:0;border-radius:50%;border:3px solid rgba(255,255,255,.9);background:rgba(255,255,255,.2);opacity:0}
    #reel .end{inset:0;opacity:0;text-align:center}
    #reel .end>*{position:absolute;left:0;right:0;margin:0}
    #reel .end h1{top:391px;font:700 34px/1.16 'Literata',Georgia,serif;letter-spacing:-.01em;padding:0 118px;text-wrap:balance}
    #reel .end p{font:600 18px/1.4 'IBM Plex Mono',monospace;color:#c9c2b4}
    #reel .end .mark{top:640px}
    #reel .end .site{top:674px;color:#f3ead8;font-size:22px}
    body.reel-end .song-read,body.reel-end .song-plate{visibility:hidden}
    body.reel-end{--reel-stage:750px;background:#07080b!important}
    body.reel-end .song-stage{border:0!important}`;
  document.head.append(css);
  const box = document.createElement('div'); box.id = 'reel'; box.setAttribute('aria-hidden', 'true');
  box.innerHTML = '<div class="say"></div><div class="tag"></div><div class="ring"></div><div class="end"><h1></h1><p class="mark"></p><p class="site"></p></div>';
  document.body.append(box);
  const q = (s) => box.querySelector(s), page = (s) => document.querySelector(s);
  const plain = (s) => s.replace(/\s+/g, ' ').trim();
  q('.end h1').textContent = plain(page('.song-head h1').textContent);
  q('.end .mark').textContent = plain(page('.song-head .song-eyebrow').textContent).match(/^(\S+)\W+(No\. \d+)/).slice(1).join(' ');
  q('.end .site').textContent = 'iamwilhelm.com';
  const step = (id) => document.querySelector(`[data-card="${id}"]`);
  window.__reel = {
    /** A card's essay text, less its movement heading and its buttons; no-break spaces kept as the page sets them. */
    read: (id) => [...step(id).querySelectorAll(':scope > p:not(.song-eyebrow)')].map((p) => p.textContent.trim()).join(' '),
    prompt: () => plain(page('.song-keep a').textContent),
    end: () => ['h1', '.mark', '.site'].map((s) => q(`.end ${s}`).textContent),
    set({ say, sayAt, tag, tagAt, ring, end }) {
      /* A sentence of three words or fewer never breaks across lines, and no line ends on "I". */
      say = (say ?? '').replace(/(?<=^|[.?!] )[^ .?!]+(?:[ \u00a0][^ .?!]+){1,2}[.?!](?= |$)/g, (x) => x.replaceAll(' ', '\u00a0')).replaceAll(' I ', ' I\u00a0');
      const s = q('.say'); if (s.textContent !== say) { s.textContent = say; s.classList.toggle('long', say.length > 84); } s.style.opacity = sayAt;
      q('.tag').textContent = tag ?? ''; q('.tag').style.opacity = tagAt;
      const r = q('.ring'); r.style.opacity = ring ? ring.a : 0; if (ring) r.style.transform = `translate(${ring.x}px,${ring.y}px) scale(${ring.k})`;
      q('.end').style.opacity = end;
    },
    /** Where the caption's ink ends, so a line that runs under the apps' chrome stops the film. */
    foot: () => { const s = q('.say'); if (!s.textContent) return 0; const r = document.createRange(); r.selectNodeContents(s); return r.getBoundingClientRect().bottom; },
  };
})();

/* PULSE site v5. No inline styles anywhere: dynamic values go through the CSSOM (CSP-safe). */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const root = document.documentElement;
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- the whole page takes its hue from the cover ---------- */
  const swatches = $$('.sw');
  swatches.forEach(b => b.style.setProperty('--sh', b.dataset.h));
  function setHue(h) {
    root.style.setProperty('--h', String(h));
    swatches.forEach(b => b.setAttribute('aria-pressed', String(Number(b.dataset.h) === Number(h))));
  }

  /* ---------- cover picker: hero phone + widget mock follow the cover ---------- */
  const art = ['art-0', 'art-1', 'art-2', 'art-3'];
  const swapArt = (el, i) => { if (!el) return; art.forEach(c => el.classList.remove(c)); el.classList.add(art[i]); };
  const names = { npTitle: $('#npTitle'), npArtist: $('#npArtist'), wTitle: $('#wTitle'), wArtist: $('#wArtist') };
  $$('input[name="cover"]').forEach(inp => {
    inp.addEventListener('change', () => {
      if (!inp.checked) return;
      const i = Number(inp.value);
      setHue(inp.dataset.h);
      swapArt($('#npArt'), i); swapArt($('#wArt'), i);
      names.npTitle.textContent = names.wTitle.textContent = inp.dataset.title;
      names.npArtist.textContent = names.wArtist.textContent = inp.dataset.artist;
    });
  });

  /* ---------- lyric loop: Now Playing demo + widget mock ---------- */
  const lines = $$('.ld');
  const wL = $('#wLyr'), wL2 = $('#wLyr2');
  const text = lines.map(l => ({ t: l.textContent, rtl: l.getAttribute('dir') === 'rtl' }));
  let cur = 0;
  function showLine(i) {
    lines.forEach((l, k) => l.classList.toggle('on', k === i));
    const a = text[i], b = text[(i + 1) % text.length];
    [[wL, a], [wL2, b]].forEach(([el, v]) => {
      if (!el) return;
      el.textContent = v.t;
      if (v.rtl) { el.setAttribute('dir', 'rtl'); el.setAttribute('lang', 'fa'); } else { el.removeAttribute('dir'); el.removeAttribute('lang'); }
    });
  }
  showLine(0);
  if (!calm && lines.length) {
    setInterval(() => {
      if (document.hidden) return;
      cur = (cur + 1) % lines.length;
      if (wL) wL.style.setProperty('opacity', '0');
      if (wL2) wL2.style.setProperty('opacity', '0');
      setTimeout(() => { showLine(cur); if (wL) wL.style.removeProperty('opacity'); if (wL2) wL2.style.removeProperty('opacity'); }, 260);
    }, 2600);
  }

  /* ---------- assistant demo: type, think, answer, card ---------- */
  const body = $('#chatBody');
  const script = [
    { me: 'chill mix for 45 minutes', ai: 'Made “Chill mix · 45m” with 12 songs.', card: ['Chill mix · 45m', '12 songs · 46 min'] },
    { me: 'ترکیب سه خواننده برای رانندگی', fa: true, ai: 'ساختم: «رانندگی» با ۱۸ آهنگ.', card: ['رانندگی', '18 songs · 1 h 12 min'] },
    { me: 'something like this song', ai: 'Found 15 songs with the same feel. Saved as “Like Blue Hour Static”.', card: ['Like Blue Hour Static', '15 songs · 55 min'] }
  ];
  const faces = ['🎧', '🎵', '🌙', '✨'];
  const phrases = ['Listening…', 'Digging through your songs…', 'Mixing it up…', 'Almost there…'];
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };

  function cardNode(c) {
    const card = el('div', 'pl-card');
    const a = el('span', 'pl-art'); for (let i = 0; i < 4; i++) a.appendChild(el('i'));
    const m = el('div'); m.appendChild(el('b', null, c[0])); m.appendChild(el('small', null, c[1]));
    const bt = el('span', 'pl-btns'); bt.appendChild(el('em', null, 'Play')); bt.appendChild(el('em', null, 'Shuffle'));
    card.append(a, m, bt); return card;
  }
  function thinking() {
    const t = el('div', 'think');
    const f = el('span', 'face', faces[0]); const s = el('span', 'txt', phrases[0]);
    const eq = el('span', 'eq'); for (let i = 0; i < 4; i++) eq.appendChild(el('i'));
    t.append(f, s, eq);
    let k = 0; t._timer = setInterval(() => { k++; f.textContent = faces[k % faces.length]; s.textContent = phrases[k % phrases.length]; }, 650);
    return t;
  }
  let running = false, stop = false;
  async function play() {
    if (running) return; running = true; stop = false; let n = 0;
    while (!stop) {
      const s = script[n % script.length]; n++;
      body.replaceChildren();
      await wait(500); if (stop) break;
      const me = el('div', 'msg me' + (s.fa ? ' fa' : ''), s.me); if (s.fa) { me.setAttribute('dir', 'rtl'); me.setAttribute('lang', 'fa'); }
      body.appendChild(me);
      await wait(350);
      const th = thinking(); body.appendChild(th);
      await wait(1900); clearInterval(th._timer); th.remove(); if (stop) break;
      const ai = el('div', 'msg ai' + (s.fa ? ' fa' : ''), s.ai); if (s.fa) { ai.setAttribute('dir', 'rtl'); ai.setAttribute('lang', 'fa'); }
      body.appendChild(ai);
      await wait(450); body.appendChild(cardNode(s.card));
      await wait(4200);
    }
    running = false;
  }
  const chat = $('#chat');
  if (chat && body && !calm && 'IntersectionObserver' in window) {
    new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) play(); else stop = true; }), { threshold: .35 }).observe(chat);
  }

  /* ---------- looks demo ---------- */
  swatches.forEach(b => b.addEventListener('click', () => setHue(b.dataset.h)));
  const stage = $('.looks-stage');
  const corners = $$('.seg [data-r]');
  corners.forEach(b => b.addEventListener('click', () => {
    corners.forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    if (stage) stage.style.setProperty('--lr', b.dataset.r + 'px');
  }));
  const glass = $('#glass');
  if (glass) glass.addEventListener('input', () => root.style.setProperty('--glass-a', String(glass.value / 100)));
})();

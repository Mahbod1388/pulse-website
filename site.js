/* PULSE site v6. No inline styles: dynamic values go through the CSSOM (CSP-safe). */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const root = document.documentElement;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* mobile menu */
  const btn = $('.menu'), nav = $('#nav');
  const setMenu = o => { nav.classList.toggle('open', o); btn.setAttribute('aria-expanded', String(o)); btn.setAttribute('aria-label', o ? 'Close navigation' : 'Open navigation'); };
  btn.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  $$('a', nav).forEach(a => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); btn.focus(); } });
  document.addEventListener('click', e => { if (nav.classList.contains('open') && !nav.contains(e.target) && !btn.contains(e.target)) setMenu(false); });

  /* reveal on scroll (content is only hidden while JS runs) */
  $$('.cell, .exp-list li, .get-card, .steps li, .faq-list details, .head, .big, .idea-text').forEach(el => el.classList.add('rv'));
  const rvs = $$('.rv');
  if ('IntersectionObserver' in window && !calm) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12 });
    rvs.forEach((el, i) => { el.style.setProperty('transition-delay', (i % 3) * 70 + 'ms'); io.observe(el); });
  } else rvs.forEach(el => el.classList.add('in'));

  /* scroll progress + hero parallax */
  if (!calm) {
    let t = false;
    const upd = () => {
      t = false;
      const max = root.scrollHeight - innerHeight;
      root.style.setProperty('--sp', max > 0 ? (scrollY / max).toFixed(4) : '0');
      root.style.setProperty('--hp', Math.min(1, scrollY / Math.max(1, innerHeight)).toFixed(3));
    };
    addEventListener('scroll', () => { if (!t) { t = true; requestAnimationFrame(upd); } }, { passive: true });
    upd();
  }

  /* Set the vibe: the picked song recolors the whole page and speeds the bars up or down */
  const songs = $$('.song');
  const spec = $('#spectrum');
  const phone = innerWidth < 760;
  const N = phone ? 32 : 72;
  const gap = phone ? 33 : 0;                  // ~30 fps on phones, they have less to spare
  let last = 0;
  const bars = [];
  for (let i = 0; i < N; i++) { const b = document.createElement('i'); spec.appendChild(b); bars.push(b); }
  let speed = 1;
  songs.forEach(s => s.addEventListener('click', () => {
    songs.forEach(x => x.setAttribute('aria-pressed', String(x === s)));
    root.style.setProperty('--vh', s.dataset.h);
    speed = Number(s.dataset.bpm);
  }));
  let tick = 0, visible = true;
  new IntersectionObserver(es => { visible = es[0].isIntersecting; }, { threshold: 0 }).observe(spec);
  const draw = now => {
    if (visible && !document.hidden && now - last >= gap) {
      last = now;
      tick += 0.035 * speed;
      for (let i = 0; i < N; i++) {
        const x = i / N;
        const env = 0.55 + 0.45 * Math.sin(x * Math.PI);                       // taller in the middle
        const v = (Math.sin(tick * 3 + i * .55) + Math.sin(tick * 1.7 - i * .23) + 2) / 4;
        bars[i].style.setProperty('height', (6 + 94 * env * v * v).toFixed(1) + '%');
      }
    }
    requestAnimationFrame(draw);
  };
  if (calm) bars.forEach((b, i) => b.style.setProperty('height', (20 + 60 * Math.abs(Math.sin(i * .4))).toFixed(0) + '%'));
  else requestAnimationFrame(draw);

  /* lyric line in the Synced lyrics tile */
  const lyr = $$('.lyr');
  if (lyr.length) {
    let k = 0; lyr[0].classList.add('on');
    if (!calm) setInterval(() => { if (document.hidden) return; lyr[k].classList.remove('on'); k = (k + 1) % lyr.length; lyr[k].classList.add('on'); }, 2200);
  }
})();

/* PULSE site v6. No inline styles: dynamic values go through the CSSOM (CSP-safe). */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const root = document.documentElement;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* mobile menu */
  const btn = $('.menu'), nav = $('#nav');
  if (btn && nav) {
  const setMenu = o => { nav.classList.toggle('open', o); btn.setAttribute('aria-expanded', String(o)); btn.setAttribute('aria-label', o ? 'Close navigation' : 'Open navigation'); };
  btn.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  $$('a', nav).forEach(a => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); btn.focus(); } });
  document.addEventListener('click', e => { if (nav.classList.contains('open') && !nav.contains(e.target) && !btn.contains(e.target)) setMenu(false); });
  }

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

  const songs = $$('.song');
  const spec = $('#spectrum');
  /* Set the vibe: the picked song recolors the whole page and speeds the bars up or down */
  if (spec) {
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
    document.dispatchEvent(new CustomEvent('vibe', { detail: Number(s.dataset.h) }));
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

  }

  /* lyric line in the Synced lyrics tile */
  const lyr = $$('.lyr');
  if (lyr.length) {
    let k = 0; lyr[0].classList.add('on');
    if (!calm) setInterval(() => { if (document.hidden) return; lyr[k].classList.remove('on'); k = (k + 1) % lyr.length; lyr[k].classList.add('on'); }, 2200);
  }

  /* hue holders: any [data-hue] element carries its own color */
  $$('[data-hue]').forEach(el => el.style.setProperty('--vh', el.dataset.hue));

  /* counters */
  const nums = $$('.stats b');
  if (nums.length) {
    const run = el => {
      const to = Number(el.dataset.to); if (calm || !to) { el.textContent = to; return; }
      const t0 = performance.now();
      const f = n => { const k = Math.min(1, (n - t0) / 900); el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(f); };
      requestAnimationFrame(f);
    };
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { run(e.target); io.unobserve(e.target); } }), { threshold: .6 });
      nums.forEach(n => { n.textContent = '0'; io.observe(n); });
    }
  }

  /* live phone demo */
  const ph = $('#ph');
  if (ph) {
    const list = [
      { t: 'Citrus Radio', a: 'Salt Radio', h: 72, ly: ['I keep driving through the night', 'Neon lights are painting my face', 'Every mile is a memory'] },
      { t: 'Midnight Drive', a: 'Aria Vale', h: 16, ly: ['Take the long road home', 'Engine hum, a radio glow', 'Nobody knows where we go'] },
      { t: 'Glass Tide', a: 'Low Flame', h: 176, ly: ['Waves are folding into light', 'Say it slow, say it twice', 'Let the water have the night'] },
      { t: 'Blue Hour', a: 'Quiet Arcade', h: 268, ly: ['Hold the silence a little longer', 'The sky is turning blue', 'Stay until the stars come through'] },
      { t: 'Paper Planes', a: 'Echo Row', h: 330, ly: ['Fold the morning into wings', 'Throw it high above the street', 'Watch it find its way'] }
    ];
    const el = id => document.getElementById(id);
    const rows = el('rows'), pp = el('pl-pp'), bar = el('pl-p');
    let cur = 0, line = 0, prog = .3, timer = 0, playing = false;
    list.forEach((x, i) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'row'; b.dataset.i = i; b.dataset.hue = x.h;
      b.style.setProperty('--vh', x.h);
      b.innerHTML = '<span class="art"><b></b></span><span><strong></strong><span></span></span>';
      b.querySelector('b').textContent = x.t[0]; b.querySelector('strong').textContent = x.t; b.querySelector('span span').textContent = x.a;
      b.addEventListener('click', () => { pick(i); tab('s-player'); setPlay(true); });
      rows.appendChild(b);
    });
    const paint = () => { el('pl-ly').textContent = list[cur].ly[line % 3]; };
    function pick(i) {
      cur = (i + list.length) % list.length; line = 0; prog = 0;
      const x = list[cur];
      ph.style.setProperty('--vh', x.h);
      el('pl-t').textContent = x.t; el('pl-a').textContent = x.a; el('pl-l').textContent = x.t[0]; paint();
      $$('.row', rows).forEach((r, k) => r.setAttribute('aria-current', String(k === cur)));
      bar.style.setProperty('--p', String(prog));
    }
    function setPlay(on) {
      playing = on; ph.classList.toggle('playing', on); pp.setAttribute('aria-label', on ? 'Pause' : 'Play');
      clearInterval(timer);
      if (on) timer = setInterval(() => {
        if (document.hidden) return;
        prog += .012; if (prog >= 1) { pick(cur + 1); return; }
        bar.style.setProperty('--p', prog.toFixed(3));
        const l = Math.floor(prog * 12) % 3; if (l !== line % 3) { line = l; paint(); }
      }, 400);
    }
    function tab(id) {
      $$('.scr', ph).forEach(x => x.classList.toggle('on', x.id === id));
      $$('.ph-tabs button', ph).forEach(b => b.setAttribute('aria-selected', String(b.dataset.s === id)));
    }
    pp.addEventListener('click', () => setPlay(!playing));
    $('.pv', ph).addEventListener('click', () => pick(cur - 1));
    $('.nx', ph).addEventListener('click', () => pick(cur + 1));
    $$('.ph-tabs button', ph).forEach(b => b.addEventListener('click', () => tab(b.dataset.s)));
    $$('.setc button', $('#s-set')).forEach(b => b.addEventListener('click', () => b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true'))));
    $$('.setc button', $('#s-set')).forEach(b => b.setAttribute('role', 'switch'));
    $$('.setc button', $('#s-set')).forEach(b => b.setAttribute('aria-checked', b.getAttribute('aria-pressed')));
    pick(0); bar.style.setProperty('--p', '.3');
  }

  /* share card builder */
  const cv = $('#c-cv');
  if (cv) {
    const ctx = cv.getContext('2d'), W = 1080, H = 1350;
    const tIn = $('#c-title'), aIn = $('#c-artist'), hIn = $('#c-hue');
    let style = 'card';
    const fam = '"Space Grotesk", system-ui, sans-serif';
    const fit = (txt, maxW, px, min, wt) => { do { ctx.font = wt + ' ' + px + 'px ' + fam; px -= 4; } while (ctx.measureText(txt).width > maxW && px > min); return px + 4; };
    const wrap = (txt, maxW) => { const out = []; let cl = ''; txt.split(/\s+/).forEach(w => { const t = cl ? cl + ' ' + w : w; if (ctx.measureText(t).width > maxW && cl) { out.push(cl); cl = w; } else cl = t; }); if (cl) out.push(cl); return out; };
    const rr = (x, y, w, h, r) => { ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, w, h, r) : ctx.rect(x, y, w, h); };
    const tag = (c) => { ctx.fillStyle = c; ctx.font = '500 34px ' + fam; ctx.textAlign = 'left'; ctx.fillText('PULSE', 90, H - 90); };
    const cover = (x, y, s, h, ch) => {
      const g = ctx.createLinearGradient(x, y, x + s, y + s);
      g.addColorStop(0, `hsl(${h} 90% 64%)`); g.addColorStop(.55, `hsl(${h + 50} 80% 42%)`); g.addColorStop(1, `hsl(${h - 40} 90% 26%)`);
      ctx.fillStyle = g; rr(x, y, s, s, s * .08); ctx.fill();
      const r = ctx.createRadialGradient(x + s * .7, y + s * .2, 0, x + s * .7, y + s * .2, s * .5);
      r.addColorStop(0, 'rgba(255,255,255,.4)'); r.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = r; rr(x, y, s, s, s * .08); ctx.fill();
      ctx.fillStyle = 'rgba(7,8,6,.5)'; ctx.font = '700 ' + s * .4 + 'px ' + fam; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(ch, x + s / 2, y + s / 2 + s * .02); ctx.textBaseline = 'alphabetic';
    };
    const draw = () => {
      const h = Number(hIn.value), t = tIn.value.trim() || 'Untitled', a = aIn.value.trim() || 'Unknown artist';
      ctx.clearRect(0, 0, W, H); ctx.textAlign = 'left';
      if (style === 'card') {
        ctx.fillStyle = '#0b0c09'; ctx.fillRect(0, 0, W, H);
        const bg = ctx.createRadialGradient(W / 2, 0, 0, W / 2, 0, 1100); bg.addColorStop(0, `hsl(${h} 70% 24%)`); bg.addColorStop(1, '#0b0c09'); ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
        cover(120, 130, 840, h, t[0].toUpperCase());
        const px = fit(t, 840, 84, 40, 700); ctx.fillStyle = '#f0f1e9'; ctx.fillText(t, 120, 1090);
        ctx.font = '500 ' + Math.min(px * .6, 48) + 'px ' + fam; ctx.fillStyle = '#a3a79b'; ctx.fillText(a, 120, 1160);
        [[h, 80, 60], [h + 60, 70, 45], [h - 50, 80, 28]].forEach((c, i) => { ctx.fillStyle = `hsl(${c[0]} ${c[1]}% ${c[2]}%)`; ctx.beginPath(); ctx.arc(960 - i * 60, 1136, 22, 0, 7); ctx.fill(); });
        tag(`hsl(${h} 100% 64%)`);
      } else if (style === 'glass') {
        ctx.fillStyle = `hsl(${h} 60% 10%)`; ctx.fillRect(0, 0, W, H);
        [[200, 300, 700, h, 60], [900, 1000, 800, h + 70, 55], [800, 200, 500, h - 60, 50]].forEach(b => { const g = ctx.createRadialGradient(b[0], b[1], 0, b[0], b[1], b[2]); g.addColorStop(0, `hsl(${b[3]} 80% ${b[4] / 1.6}% / .9)`); g.addColorStop(1, `hsl(${b[3]} 80% 20% / 0)`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); });
        ctx.fillStyle = 'rgba(255,255,255,.12)'; rr(80, 260, 920, 760, 56); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,.28)'; ctx.lineWidth = 3; ctx.stroke();
        ctx.fillStyle = '#fff'; ctx.font = '700 76px ' + fam; wrap('I keep driving through the night', 780).forEach((l, i) => ctx.fillText(l, 140, 430 + i * 96));
        const px = fit(t, 780, 56, 32, 700); ctx.fillStyle = '#fff'; ctx.fillText(t, 140, 880);
        ctx.font = '500 38px ' + fam; ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.fillText(a, 140, 940);
        tag('rgba(255,255,255,.85)');
      } else {
        ctx.fillStyle = `hsl(${h} 100% 62%)`; ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = '#0b0d08'; ctx.font = '700 150px ' + fam; const px = fit(t.toUpperCase(), 900, 190, 70, 700);
        const lines = wrap(t.toUpperCase(), 900).slice(0, 5); const lh = px * .95;
        lines.forEach((l, i) => ctx.fillText(l, 90, 220 + px * .8 + i * lh));
        ctx.font = '500 52px ' + fam; ctx.fillText(a, 90, Math.min(1150, 260 + px * .8 + lines.length * lh));
        tag('#0b0d08');
      }
    };
    const run = () => { draw(); };
    [tIn, aIn, hIn].forEach(i => i.addEventListener('input', run));
    $$('#c-style button').forEach(b => b.addEventListener('click', () => { style = b.dataset.v; $$('#c-style button').forEach(x => x.setAttribute('aria-pressed', String(x === b))); run(); }));
    document.addEventListener('vibe', e => { hIn.value = e.detail; run(); });
    $('#c-dl').addEventListener('click', () => cv.toBlob(bl => {
      if (!bl) return; const u = URL.createObjectURL(bl), a = document.createElement('a');
      a.href = u; a.download = 'pulse-' + (tIn.value.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'card') + '.png';
      document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000);
    }, 'image/png'));
    run(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(run);
  }
})();

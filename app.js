/* Home page. No inline styles (CSP): values go through the CSSOM. */
(() => {
  'use strict';
  const $ = (s) => document.querySelector(s), $$ = (s) => Array.from(document.querySelectorAll(s));
  const root = document.documentElement, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  // the lens over the big word
  const word = $('#word'), lens = $('#lens');
  const size = () => word.style.setProperty('--h', word.clientHeight + 'px');
  size(); addEventListener('resize', size);
  const move = (x, y) => { word.style.setProperty('--x', x.toFixed(4)); word.style.setProperty('--y', y.toFixed(4)); };
  let held = false;
  lens.addEventListener('pointerdown', (e) => { held = true; lens.setPointerCapture(e.pointerId); });
  lens.addEventListener('pointermove', (e) => { if (!held) return; const r = word.getBoundingClientRect(); move(clamp((e.clientX - r.left) / r.width, 0, 1), clamp((e.clientY - r.top) / r.height, 0, 1)); });
  ['pointerup', 'pointercancel'].forEach((n) => lens.addEventListener(n, () => { held = false; }));

  // the icon leans toward the pointer
  const art = $('#tilt img');
  if (!calm) addEventListener('pointermove', (e) => {
    art.style.setProperty('--ry', ((e.clientX / innerWidth - .5) * 16).toFixed(2) + 'deg');
    art.style.setProperty('--rx', ((.5 - e.clientY / innerHeight) * 12).toFixed(2) + 'deg');
  }, { passive: true });

  // songs, lyrics and bars
  const speed = { citrus: 1, drive: 1.35, tide: .8, blue: 1.1 };
  let song = 'blue', playing = false, line = 0, timer = 0;
  const lines = $$('#lyrics p'), play = $('#play');
  const light = (i) => lines.forEach((p, k) => p.classList.toggle('on', k === i));
  const run = () => { clearInterval(timer); if (playing) timer = setInterval(() => light(line = (line + 1) % lines.length), 2200 / speed[song]); };
  play.addEventListener('click', () => { playing = !playing; play.textContent = playing ? play.dataset.pause : play.dataset.play; run(); });
  $$('.songs button').forEach((b) => b.addEventListener('click', () => {
    $$('.songs button').forEach((o) => o.setAttribute('aria-pressed', String(o === b)));
    song = b.dataset.v; root.dataset.vibe = song; line = 0; light(0); run();
  }));
  const blob = $('.blob'), place = () => { const b = $('.songs button[aria-pressed=true]'); ['x', 'y', 'w', 'h'].forEach((k, i) => blob.style.setProperty('--b' + k, [b.offsetLeft, b.offsetTop, b.offsetWidth, b.offsetHeight][i] + 'px')); };
  $$('.songs button').forEach((b) => b.addEventListener('click', () => { place(); blob.classList.remove('go'); void blob.offsetWidth; blob.classList.add('go'); }));
  addEventListener('resize', place); place(); document.fonts.ready.then(place);
  const cv = $('#bars'), g = cv.getContext('2d');
  let seen = false, t = 0;
  const draw = () => {
    const w = cv.width = cv.clientWidth, h = cv.height = cv.clientHeight, css = getComputedStyle(root);
    const grad = g.createLinearGradient(0, 0, w, 0);
    grad.addColorStop(0, css.getPropertyValue('--a').trim()); grad.addColorStop(1, css.getPropertyValue('--b').trim());
    g.fillStyle = grad;
    const n = Math.floor(w / 14);
    for (let i = 0; i < n; i++) {
      const v = .18 + .5 * Math.abs(Math.sin(i * .37 + t)) * Math.abs(Math.cos(i * .11 - t * .6)) * (playing ? 1.5 : .6);
      g.beginPath(); const bh = Math.min(h, v * h); if (g.roundRect) g.roundRect(i * 14, h - bh, 9, bh, 5); else g.rect(i * 14, h - bh, 9, bh); g.fill();
    }
  };
  const loop = () => { if (!seen) return; t += (playing ? .06 : .012) * speed[song]; draw(); if (!calm) requestAnimationFrame(loop); };
  new IntersectionObserver(([e]) => { const was = seen; seen = e.isIntersecting; if (seen && !was) loop(); }).observe(cv);

  // equalizer: three draggable points and a smooth curve through them
  const svg = $('#eq'), knobs = $$('.knob'), curve = $('#curve'), fill = $('#fill');
  const gain = [5, -3, 4];
  const plot = () => {
    const p = [[0, 100], ...knobs.map((k, i) => [+k.getAttribute('cx'), 100 - gain[i] * 6.5]), [600, 100]];
    let d = 'M' + p[0];
    for (let i = 1; i < p.length; i++) { const mx = (p[i - 1][0] + p[i][0]) / 2; d += `C${mx},${p[i - 1][1]} ${mx},${p[i][1]} ${p[i]}`; }
    curve.setAttribute('d', d); fill.setAttribute('d', d + 'L600,200 L0,200Z');
    knobs.forEach((k, i) => { k.setAttribute('cy', 100 - gain[i] * 6.5); k.setAttribute('aria-valuenow', Math.round(gain[i])); });
  };
  knobs.forEach((k, i) => {
    let on = false;
    k.addEventListener('pointerdown', (e) => { on = true; k.setPointerCapture(e.pointerId); });
    k.addEventListener('pointermove', (e) => { if (!on) return; const r = svg.getBoundingClientRect(); gain[i] = clamp((100 - (e.clientY - r.top) / r.height * 200) / 6.5, -12, 12); plot(); });
    ['pointerup', 'pointercancel'].forEach((n) => k.addEventListener(n, () => { on = false; }));
    k.addEventListener('keydown', (e) => { const s = e.key === 'ArrowUp' ? 1 : e.key === 'ArrowDown' ? -1 : 0; if (s) { e.preventDefault(); gain[i] = clamp(gain[i] + s, -12, 12); plot(); } });
  });
  $('#flat').addEventListener('click', () => { gain.fill(0); plot(); });
  plot();

  // cinema: the rest of the page goes dark
  const lights = $('#lights');
  const setLights = (off) => { document.body.classList.toggle('lights-off', off); lights.setAttribute('aria-pressed', String(off)); lights.textContent = off ? lights.dataset.off : lights.dataset.on; };
  lights.addEventListener('click', () => setLights(lights.getAttribute('aria-pressed') !== 'true'));
  addEventListener('keydown', (e) => { if (e.key === 'Escape') setLights(false); });

  // newest Android version, from the same file the app checks for updates
  const latest = $('#latest');
  if (latest) fetch('/app/version.json', { cache: 'no-store' }).then((r) => r.json()).then((v) => {
    $('#l-ver').textContent = v.version;
    (v.notes || []).forEach((n) => { const li = document.createElement('li'); li.textContent = n; $('#l-notes').append(li); });
    $('#l-get').href = new URL(v.apk).pathname;
    latest.hidden = false;
  }).catch(() => {});

  // screenshot gallery
  const strip = $('#strip');
  if (strip) [['#g-prev', -1], ['#g-next', 1]].forEach(([id, d]) => $(id).addEventListener('click', () => strip.scrollBy({ left: d * 278, behavior: calm ? 'auto' : 'smooth' })));
})();

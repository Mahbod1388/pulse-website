// Draws a PULSE profile: the same card is used on the public page and in the account preview.
(function () {
  function h(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  var fmt = function (n) { return Number(n || 0).toLocaleString('en-US'); };

  function countUp(el, to) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || to < 2) { el.textContent = fmt(to); return; }
    var t0 = performance.now(), dur = 1400;
    (function step(now) { var p = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - p, 3); el.textContent = fmt(Math.round(to * e)); if (p < 1) requestAnimationFrame(step); })(t0);
  }
  function barList(items, max, cls) {
    var ul = h('ol', 'rank ' + (cls || ''));
    items.forEach(function (x, i) {
      var li = h('li'), top = h('div', 'rk-top');
      top.append(h('span', 'rk-n', String(i + 1)));
      var tx = h('span', 'rk-t'); tx.append(h('b', null, x.t)); if (x.a) tx.append(h('small', null, x.a));
      top.append(tx, h('span', 'rk-c', fmt(x.n) + (x.n === 1 ? ' play' : ' plays')));
      var bar = h('div', 'rk-bar'), fill = h('i'); fill.style.width = Math.max(6, Math.round(100 * x.n / max)) + '%'; fill.style.transitionDelay = (i * 80 + 200) + 'ms';
      bar.append(fill); li.append(top, bar); ul.append(li);
      requestAnimationFrame(function () { requestAnimationFrame(function () { li.classList.add('in'); }); });
    });
    return ul;
  }

  // p = { name, handle, bio, stats }
  function render(root, p) {
    root.textContent = '';
    var st = p.stats, wrap = h('div', 'prof');
    var head = h('header', 'p-head');
    var disc = h('div', 'mini-disc'); disc.append(h('div', 'mini-label')); 
    var who = h('div', 'p-who');
    who.append(h('h2', null, p.name), h('p', 'p-handle', '@' + p.handle));
    if (p.bio) who.append(h('p', 'p-bio', p.bio));
    if (st && st.persona) who.append(h('span', 'chip', st.persona));
    head.append(disc, who);
    var sig = h('canvas', 'p-sig'); sig.setAttribute('aria-hidden', 'true');
    wrap.append(head, sig);

    if (!st || !st.minutes && !st.plays) {
      var e = h('div', 'empty'); e.append(h('b', null, 'No listening shared yet'), h('span', null, 'Stats appear here when this person turns on “Share my listening” in the PULSE app.'));
      wrap.append(e);
    } else {
      var big = h('section', 'big'), num = h('div', 'big-n'), val = h('b', null, '0');
      num.append(val, h('span', null, 'minutes listened'));
      var hours = Math.round(st.minutes / 60);
      big.append(num, h('p', null, hours >= 1 ? 'That is about ' + fmt(hours) + (hours === 1 ? ' hour' : ' hours') + ' of music.' : 'Just getting started.'));
      wrap.append(big); countUp(val, st.minutes);

      var tiles = h('section', 'tiles');
      [[st.plays, 'plays'], [st.days, 'active days'], [st.streak, 'day streak']].forEach(function (k) {
        var d = h('div'); d.append(h('b', null, fmt(k[0])), h('span', null, k[1])); tiles.append(d);
      });
      wrap.append(tiles);

      var ta = (st.topArtists || [])[0], ts = (st.topSongs || [])[0];
      if (ta || ts) {
        var feat = h('section', 'feat');
        if (ta) { var a = h('div', 'ft ft-a'); a.append(h('small', null, 'Top artist'), h('b', null, ta.t), h('span', null, fmt(ta.n) + ' plays')); feat.append(a); }
        if (ts) { var s = h('div', 'ft ft-s'); s.append(h('small', null, 'Top song'), h('b', null, ts.t), h('span', null, ts.a ? ts.a : fmt(ts.n) + ' plays')); feat.append(s); }
        wrap.append(feat);
      }
      if ((st.topArtists || []).length > 1) {
        var sa = h('section', 'blk'); sa.append(h('h3', null, 'Top artists'));
        sa.append(barList(st.topArtists, st.topArtists[0].n || 1)); wrap.append(sa);
      }
      if ((st.topSongs || []).length) {
        var ss = h('section', 'blk'); ss.append(h('h3', null, 'Top songs'));
        ss.append(barList(st.topSongs, st.topSongs[0].n || 1)); wrap.append(ss);
      }
    }
    root.append(wrap);
    if (window.PulseWave) PulseWave.signature(sig, p.handle || p.name);
  }
  window.PulseProfile = { render: render };
})();

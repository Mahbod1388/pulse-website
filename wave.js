// The PULSE record. It turns slowly, spins up while you type, and the needle drops when you are active.
// Also draws a person's own "signature": bars that always come out the same for the same name.
(function () {
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function Disc(platter, arm) {
    var ang = 0, speed = 14, target = 14, armA = -24, armT = -24, last = performance.now(), raf = 0;
    function tick(now) {
      var dt = Math.min(.05, (now - last) / 1000); last = now;
      speed += (target - speed) * Math.min(1, dt * 3.2); armA += (armT - armA) * Math.min(1, dt * 4);
      ang = (ang + speed * dt) % 360;
      platter.style.transform = 'rotate(' + ang.toFixed(2) + 'deg)';
      if (arm) arm.style.transform = 'rotate(' + armA.toFixed(2) + 'deg)';
      if (!document.hidden) raf = requestAnimationFrame(tick);
    }
    if (reduce) { if (arm) arm.style.transform = 'rotate(-44deg)'; return { kick: function () {}, play: function () {}, burst: function () {} }; }
    raf = requestAnimationFrame(tick);
    document.addEventListener('visibilitychange', function () { if (!document.hidden) { last = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(tick); } });
    var timer = 0;
    function boost(sp, ms) { target = sp; clearTimeout(timer); timer = setTimeout(function () { target = playing ? 60 : 14; }, ms); }
    var playing = false;
    return {
      kick: function () { boost(150, 450); },
      play: function (on) { playing = on; armT = on ? -44 : -24; target = on ? 60 : 14; },
      burst: function () { armT = -44; playing = true; boost(380, 900); }
    };
  }

  function hue(h) { return h; }
  function signature(canvas, text) {
    var r = canvas.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.round(r.width * d)); canvas.height = Math.max(1, Math.round(r.height * d));
    var ctx = canvas.getContext('2d'), h = 2166136261, w = canvas.width, hh = canvas.height;
    for (var i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 16777619); }
    function rnd() { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 1000) / 1000; }
    var bw = 4 * d, gap = 3 * d, n = Math.floor(w / (bw + gap));
    var g = ctx.createLinearGradient(0, 0, w, 0); g.addColorStop(0, '#8b5cff'); g.addColorStop(.55, '#ff5cc8'); g.addColorStop(1, '#5cd6ff');
    ctx.clearRect(0, 0, w, hh); ctx.fillStyle = g;
    for (var k = 0; k < n; k++) { var v = .16 + .84 * rnd(), bh = v * hh, x = k * (bw + gap), rr = bw / 2; ctx.beginPath(); ctx.moveTo(x, hh); ctx.lineTo(x, hh - bh + rr); ctx.arc(x + rr, hh - bh + rr, rr, Math.PI, 0); ctx.lineTo(x + bw, hh); ctx.fill(); }
  }
  window.PulseWave = { Disc: Disc, signature: signature, hue: hue };
})();

// The PULSE waveform. It idles softly, jumps when you type and rises when you sign in. A second helper draws a person's own "signature" bars from their name.
(function () {
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function hue() { var v = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--vh')); return isNaN(v) ? 72 : v; }
  function fit(c) { var r = c.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 2); c.width = Math.max(1, Math.round(r.width * d)); c.height = Math.max(1, Math.round(r.height * d)); return { w: c.width, h: c.height, d: d }; }

  function Wave(canvas) {
    var ctx = canvas.getContext('2d'), s = fit(canvas), e = 0, t0 = performance.now(), raf = 0, grow = 0, focus = 0;
    window.addEventListener('resize', function () { s = fit(canvas); if (reduce) frame(performance.now()); });
    function frame(now) {
      var t = (now - t0) / 1000, bw = 7 * s.d, gap = 5 * s.d, n = Math.ceil(s.w / (bw + gap)), x0 = (s.w - n * (bw + gap) + gap) / 2, hh = hue();
      ctx.clearRect(0, 0, s.w, s.h);
      grow = Math.min(1, grow + .018); e = Math.max(focus, e * .93);
      var rise = 1 - Math.pow(1 - grow, 3);
      for (var i = 0; i < n; i++) {
        var p = i / (n - 1), env = .35 + .65 * Math.sin(p * Math.PI);
        var idle = .16 + .09 * Math.sin(t * 1.3 + i * .45) + .06 * Math.sin(t * .7 + i * .17);
        var live = e * env * (.45 + .55 * Math.abs(Math.sin(t * 9 + i * 1.7))) * .8;
        var h = Math.min(.96, (idle * (.6 + .4 * env) + live)) * s.h * rise;
        var a = .22 + .78 * (h / s.h);
        ctx.fillStyle = 'hsla(' + hh + ',100%,64%,' + a.toFixed(3) + ')';
        var x = x0 + i * (bw + gap), y = s.h - h, r = bw / 2;
        ctx.beginPath(); ctx.moveTo(x, s.h); ctx.lineTo(x, y + r); ctx.arc(x + r, y + r, r, Math.PI, 0); ctx.lineTo(x + bw, s.h); ctx.closePath(); ctx.fill();
      }
      if (!reduce && !document.hidden) raf = requestAnimationFrame(frame);
    }
    if (reduce) { grow = 1; frame(performance.now()); } else raf = requestAnimationFrame(frame);
    document.addEventListener('visibilitychange', function () { if (!document.hidden && !reduce) { cancelAnimationFrame(raf); raf = requestAnimationFrame(frame); } });
    return { kick: function (v) { e = Math.min(1, e + (v || .35)); }, focus: function (on) { focus = on ? .16 : 0; }, burst: function () { e = 1; } };
  }

  // Bars that belong to one name: the same name always draws the same bars.
  function signature(canvas, text) {
    var ctx = canvas.getContext('2d'), s = fit(canvas), h = 2166136261;
    for (var i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 16777619); }
    function rnd() { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 1000) / 1000; }
    var bw = 4 * s.d, gap = 3 * s.d, n = Math.floor(s.w / (bw + gap)), hh = hue();
    ctx.clearRect(0, 0, s.w, s.h); ctx.fillStyle = 'hsl(' + hh + ',100%,64%)';
    for (var k = 0; k < n; k++) { var v = .18 + .82 * rnd(), bh = v * s.h; ctx.fillRect(k * (bw + gap), s.h - bh, bw, bh); }
  }
  window.PulseWave = { Wave: Wave, signature: signature };
})();

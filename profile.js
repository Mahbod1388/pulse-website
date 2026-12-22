// Public PULSE profile at /u/<handle>. Only people who turned the page on are shown.
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var h = decodeURIComponent((location.pathname.split('/').filter(Boolean).pop() || '')).toLowerCase();
  fetch('/api/u/' + encodeURIComponent(h)).then(function (r) { return r.ok ? r.json() : Promise.reject(); }).then(function (p) {
    document.title = p.name + ' on PULSE';
    $('av').textContent = (p.name || '?')[0]; $('name').textContent = p.name; $('handle').textContent = '@' + p.handle; $('bio').textContent = p.bio || '';
    var s = p.stats; if (s && typeof s === 'object') {
      var box = $('stats'); box.hidden = false;
      [['minutes', 'Minutes'], ['plays', 'Plays'], ['days', 'Days']].forEach(function (k) {
        if (typeof s[k[0]] !== 'number') return;
        var d = document.createElement('div'), b = document.createElement('b'), sp = document.createElement('span');
        b.textContent = s[k[0]].toLocaleString(); sp.textContent = k[1]; d.append(b, sp); box.append(d);
      });
    }
  }).catch(function () { $('av').textContent = '?'; $('name').textContent = 'Profile not found'; $('note').textContent = 'This page does not exist, or its owner keeps it private.'; });
})();

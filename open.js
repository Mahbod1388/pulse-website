(function () {
  var t = new URLSearchParams(location.search).get('t') || '';
  var go = document.getElementById('go');
  if (!/^[A-Za-z0-9_-]{20,64}$/.test(t)) { document.getElementById('msg').textContent = 'This link is not valid.'; go.hidden = true; return; }
  go.href = 'pulse://auth?t=' + encodeURIComponent(t);
  if (!/Android/i.test(navigator.userAgent)) document.getElementById('desk').hidden = false;
})();

// PULSE account page. Talks to the same API as the app. The session token stays in this browser only.
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var KEY = 'pulse_tok', register = false, user = null;
  var tok = function () { try { return localStorage.getItem(KEY); } catch (e) { return null; } };
  var setTok = function (t) { try { t ? localStorage.setItem(KEY, t) : localStorage.removeItem(KEY); } catch (e) {} };

  function api(method, path, body, auth) {
    var h = { 'accept': 'application/json' };
    if (body) h['content-type'] = 'application/json';
    if (auth && tok()) h.authorization = 'Bearer ' + tok();
    return fetch(path, { method: method, headers: h, body: body ? JSON.stringify(body) : undefined })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok, status: r.status, j: j }; }); });
  }
  var offline = 'No connection. Check the internet and try again.';
  function show(id) {
    ['v-auth', 'v-me'].forEach(function (v) { var el = $(v); el.hidden = v !== id; if (v === id) { el.classList.remove('swap'); void el.offsetWidth; el.classList.add('swap'); } });
  }
  function say(el, text, ok) { el.textContent = text || ''; el.classList.toggle('ok', !!ok); }
  function shake() { var c = $('card'); c.classList.remove('shake'); void c.offsetWidth; c.classList.add('shake'); }
  function busy(btn, on) { btn.disabled = on; }

  function mode(reg) {
    register = reg;
    $('t-title').textContent = reg ? 'Create your account' : 'Welcome back';
    $('t-sub').textContent = reg ? 'Pick a username and a password' : 'Sign in to your account';
    $('b-go-t').textContent = reg ? 'Create account' : 'Sign in';
    $('t-sw').textContent = reg ? 'Already have one?' : 'New here?';
    $('b-sw').textContent = reg ? 'Sign in' : 'Create account';
    $('i-pass').autocomplete = reg ? 'new-password' : 'current-password';
    say($('msg'), '');
  }
  $('b-sw').addEventListener('click', function () { mode(!register); });
  $('b-eye').addEventListener('click', function () {
    var p = $('i-pass'), s = p.type === 'password';
    p.type = s ? 'text' : 'password'; this.textContent = s ? 'Hide' : 'Show'; this.setAttribute('aria-label', s ? 'Hide password' : 'Show password');
  });
  $('i-user').addEventListener('input', function () { this.value = this.value.toLowerCase().replace(/[^a-z0-9_]/g, ''); });
  $('p-handle').addEventListener('input', function () { this.value = this.value.toLowerCase().replace(/[^a-z0-9_]/g, ''); });

  $('f-auth').addEventListener('submit', function (e) {
    e.preventDefault();
    var u = $('i-user').value.trim(), p = $('i-pass').value, m = $('msg'), b = $('b-go');
    if (u.length < 3) { say(m, 'Username needs at least 3 characters.'); return shake(); }
    if (p.length < 8) { say(m, 'Password needs at least 8 characters.'); return shake(); }
    busy(b, true); say(m, '');
    api('POST', '/api/auth/password', { action: register ? 'register' : 'login', username: u, password: p })
      .then(function (r) {
        if (r.ok && r.j.token) { setTok(r.j.token); $('i-pass').value = ''; fill(r.j.user); show('v-me'); }
        else { say(m, r.j.error || 'Something went wrong. Try again.'); shake(); }
      }).catch(function () { say(m, offline); shake(); }).then(function () { busy(b, false); });
  });

  function fill(u) {
    user = u;
    var name = u.name || u.username || 'You';
    $('av').textContent = (name[0] || 'P');
    $('m-name').textContent = name;
    $('m-user').textContent = u.username ? '@' + u.username : 'Signed in';
    $('p-name').value = u.name || ''; $('p-handle').value = u.handle || ''; $('p-bio').value = u.bio || '';
    $('p-pub').checked = !!u.public; pubText();
    var l = $('m-link');
    if (u.public && u.handle) { l.hidden = false; l.href = '/u/' + u.handle; } else l.hidden = true;
  }
  function pubText() { $('p-pub-t').textContent = $('p-pub').checked ? 'Anyone with your link can see your name, handle and bio.' : 'Private. Only you can see it.'; }
  $('p-pub').addEventListener('change', pubText);

  $('f-me').addEventListener('submit', function (e) {
    e.preventDefault();
    var m = $('m-msg');
    api('POST', '/api/me', { name: $('p-name').value, handle: $('p-handle').value, bio: $('p-bio').value, public: $('p-pub').checked }, true)
      .then(function (r) {
        if (r.ok) { fill(r.j.user); say(m, 'Saved.', true); }
        else { say(m, r.j.error || 'Could not save.'); shake(); if (r.status === 401) out(); }
      }).catch(function () { say(m, offline); });
  });
  function out() { setTok(null); user = null; show('v-auth'); mode(false); }
  $('b-out').addEventListener('click', function () { api('POST', '/api/auth/logout', null, true).catch(function () {}).then(out); });
  var armed = null;
  $('b-del').addEventListener('click', function () {
    var b = this;
    if (!armed) { b.textContent = 'Tap again to delete'; b.classList.add('sure'); armed = setTimeout(function () { armed = null; b.textContent = 'Delete account'; b.classList.remove('sure'); }, 4000); return; }
    clearTimeout(armed); armed = null;
    api('DELETE', '/api/me', null, true).then(function (r) { if (r.ok) out(); else say($('m-msg'), r.j.error || 'Could not delete.'); }).catch(function () { say($('m-msg'), offline); });
  });

  if (tok()) api('GET', '/api/me', null, true).then(function (r) { if (r.ok) { fill(r.j.user); show('v-me'); } else if (r.status === 401) setTok(null); }).catch(function () {});
  mode(false);
})();

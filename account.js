// PULSE account page. Talks to the same API as the app. The session token stays in this browser only.
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var KEY = 'pulse_tok', register = false, user = null;
  var tok = function () { try { return localStorage.getItem(KEY); } catch (e) { return null; } };
  var setTok = function (t) { try { t ? localStorage.setItem(KEY, t) : localStorage.removeItem(KEY); } catch (e) {} };
  var offline = 'No connection. Check the internet and try again.';
  var disc = PulseWave.Disc($('platter'), $('arm'));

  function api(method, path, body, auth) {
    var h = { 'accept': 'application/json' };
    if (body) h['content-type'] = 'application/json';
    if (auth && tok()) h.authorization = 'Bearer ' + tok();
    return fetch(path, { method: method, headers: h, body: body ? JSON.stringify(body) : undefined })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok, status: r.status, j: j }; }); });
  }
  function headline(t, sub) { $('h-title').textContent = t; $('h-sub').textContent = sub; }
  function show(id) {
    ['v-auth', 'v-me'].forEach(function (v) { var el = $(v); el.hidden = v !== id; if (v === id) { el.style.animation = 'none'; void el.offsetWidth; el.style.animation = ''; } });
    $('shell').classList.toggle('signed', id === 'v-me');
  }
  function say(el, text, ok) { el.textContent = text || ''; el.classList.toggle('ok', !!ok); }
  function shake() { var c = document.querySelector('.view:not([hidden])'); if (!c) return; c.classList.remove('shake'); void c.offsetWidth; c.classList.add('shake'); }

  function moveInd() { var b = register ? $('tab-up') : $('tab-in'), i = $('seg-ind'); i.style.width = b.offsetWidth + 'px'; i.style.transform = 'translateX(' + b.offsetLeft + 'px)'; }
  function mode(reg) {
    register = reg;
    $('tab-in').setAttribute('aria-selected', String(!reg)); $('tab-up').setAttribute('aria-selected', String(reg));
    headline(reg ? 'Make it yours.' : 'Pick up where you left off.', reg ? 'A username and a password is all it takes. No email, no phone number.' : 'Your profile and your listening, on every device you use PULSE on.');
    $('b-go-t').textContent = reg ? 'Create account' : 'Sign in';
    $('i-pass').autocomplete = reg ? 'new-password' : 'current-password';
    $('hint').hidden = !reg; say($('msg'), ''); moveInd();
  }
  $('tab-in').addEventListener('click', function () { mode(false); });
  $('tab-up').addEventListener('click', function () { mode(true); });
  window.addEventListener('resize', moveInd);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(moveInd);

  $('b-eye').addEventListener('click', function () {
    var p = $('i-pass'), s = p.type === 'password';
    p.type = s ? 'text' : 'password'; this.textContent = s ? 'Hide' : 'Show'; this.setAttribute('aria-label', s ? 'Hide password' : 'Show password');
  });
  var lower = function () { this.value = this.value.toLowerCase().replace(/[^a-z0-9_]/g, ''); };
  $('i-user').addEventListener('input', lower); $('p-handle').addEventListener('input', lower);
  ['i-user', 'i-pass'].forEach(function (id) {
    var el = $(id);
    el.addEventListener('input', function () { disc.kick(); });
    el.addEventListener('focus', function () { disc.play(true); });
    el.addEventListener('blur', function () { disc.play(false); });
  });

  $('f-auth').addEventListener('submit', function (e) {
    e.preventDefault();
    var u = $('i-user').value.trim(), p = $('i-pass').value, m = $('msg'), b = $('b-go');
    if (u.length < 3) { say(m, 'Username needs at least 3 characters.'); return shake(); }
    if (p.length < 8) { say(m, 'Password needs at least 8 characters.'); return shake(); }
    b.disabled = true; say(m, '');
    api('POST', '/api/auth/password', { action: register ? 'register' : 'login', username: u, password: p })
      .then(function (r) {
        if (r.ok && r.j.token) { setTok(r.j.token); $('i-pass').value = ''; disc.burst(); enter(r.j.user, true); }
        else { say(m, r.j.error || 'Something went wrong. Try again.'); shake(); }
      }).catch(function () { say(m, offline); shake(); }).then(function () { b.disabled = false; });
  });

  function enter(u, fresh) {
    headline(fresh ? "You're in." : 'Welcome back.', 'This is how your profile looks. Edit it below.');
    show('v-me'); fill(u);
    api('GET', '/api/me/stats', null, true).then(function (r) { preview(r.ok ? r.j.stats : null); }).catch(function () { preview(null); });
  }
  function preview(stats) {
    if (!user) return;
    PulseProfile.render($('me-card'), { name: user.name || user.username, handle: user.handle || user.username || 'you', bio: user.bio, stats: stats });
  }
  function fill(u) {
    user = u;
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
        if (r.ok) { fill(r.j.user); disc.burst(); say(m, 'Saved.', true); api('GET', '/api/me/stats', null, true).then(function (x) { preview(x.ok ? x.j.stats : null); }); }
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

  mode(false);
  if (tok()) api('GET', '/api/me', null, true).then(function (r) { if (r.ok) enter(r.j.user, false); else if (r.status === 401) setTok(null); }).catch(function () {});
})();

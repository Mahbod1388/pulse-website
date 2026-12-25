// Public profile page at /u/<handle> (also /u/<handle>/). Built on the server so it does not depend on redirects or relative paths.
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function page({ found, name, handle, bio, stats }) {
  const data = found ? esc(JSON.stringify({ name, handle, bio, stats })) : '';
  return `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#0a0b22"><meta name="color-scheme" content="dark"><meta name="robots" content="noindex">
<title>${found ? esc(name) + ' on PULSE' : 'Profile not found'}</title>
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500;12..96,700;12..96,800&family=Instrument+Sans:wght@400;500;600;700&family=Vazirmatn:wght@400;600;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/style.css?v=9">
</head><body>
<div class="sky" aria-hidden="true"><i></i><i></i><i></i></div>
<a class="skip" href="#main">Skip to content</a>
<header class="dock glass"><a class="brand" href="/"><img src="/logo.png" width="34" height="34" alt="">PULSE</a><nav aria-label="Main"><a href="/#features">Features</a><a href="/#get">Download</a><a href="/faq.html">FAQ</a><a href="/account.html">Account</a><a href="/fa/">فارسی</a></nav></header>
<main id="main" class="acct">
  <div id="root" data-p="${data}">${found ? '' : '<div class="empty glass"><b>Profile not found</b><span>This page does not exist, or its owner keeps it private.</span></div>'}</div>
  <p class="acts center"><a class="btn main" href="/#get">Get PULSE</a></p>
</main>
<script src="/profile-ui.js?v=9"></script><script src="/profile.js?v=9"></script>
</body></html>`;
}

export async function onRequestGet({ params, env }) {
  const seg = Array.isArray(params.path) ? params.path[0] : params.path;
  const h = String(seg || '').toLowerCase();
  const headers = { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' };
  if (/^[a-z0-9_]{3,20}$/.test(h)) {
    const u = await env.DB.prepare('SELECT id,name,handle,bio FROM users WHERE handle=? AND is_public=1').bind(h).first();
    if (u) {
      const st = await env.DB.prepare('SELECT json FROM stats WHERE user_id=?').bind(u.id).first();
      let stats = null; try { stats = st ? JSON.parse(st.json) : null; } catch {}
      return new Response(page({ found: true, name: u.name, handle: u.handle, bio: u.bio, stats }), { headers });
    }
  }
  return new Response(page({ found: false }), { status: 404, headers });
}

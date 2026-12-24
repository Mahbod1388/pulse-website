// Public profile page at /u/<handle> (also /u/<handle>/). Built on the server so it does not depend on redirects or relative paths.
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function page({ found, name, handle, bio, stats }) {
  const data = found ? esc(JSON.stringify({ name, handle, bio, stats })) : '';
  return `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#0a0614"><meta name="color-scheme" content="dark"><meta name="robots" content="noindex">
<title>${found ? esc(name) + ' on PULSE' : 'Profile not found'}</title>
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&family=Manrope:wght@400;600;700;800&family=Space+Grotesk:wght@500;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/site.css?v=7.0.2"><link rel="stylesheet" href="/account.css?v=4">
<script src="/boot.js"></script>
</head><body class="acct">
<div class="mesh" aria-hidden="true"><i></i><i></i><i></i></div>
<main class="pub">
  <a class="home" href="/" aria-label="PULSE"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>PULSE</a>
  <div id="root" data-p="${data}">${found ? '' : '<div class="empty"><b>Profile not found</b><span>This page does not exist, or its owner keeps it private.</span></div>'}</div>
  <p class="get"><a class="cta" href="/#get"><span>Get PULSE</span><em><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></em></a></p>
</main>
<script src="/wave.js?v=4"></script><script src="/profile-ui.js?v=4"></script><script src="/profile.js?v=5"></script>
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

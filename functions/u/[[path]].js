// Public profile page at /u/<handle> (also /u/<handle>/). Built on the server so it does not depend on redirects or relative paths.
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function page({ found, name, handle, bio, stats }) {
  const tiles = stats ? [['minutes', 'Minutes'], ['plays', 'Plays'], ['days', 'Days']].filter(([k]) => typeof stats[k] === 'number')
    .map(([k, l]) => `<div><b>${esc(Number(stats[k]).toLocaleString('en-US'))}</b><span>${l}</span></div>`).join('') : '';
  return `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#070806"><meta name="color-scheme" content="dark"><meta name="robots" content="noindex">
<title>${found ? esc(name) + ' on PULSE' : 'Profile not found'}</title>
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&family=Manrope:wght@400;600;700&family=Space+Grotesk:wght@500;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/site.css?v=7.0.2"><link rel="stylesheet" href="/account.css?v=3">
<script src="/boot.js"></script>
</head><body class="acct">
<main class="pub">
  <a class="brand" href="/"><span class="brand-mark" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>PULSE<sup>®</sup></a>
  <article class="pass">
    <div class="pass-top"><span>PULSE member</span><span>${found ? 'Public' : '404'}</span></div>
    <h2>${found ? esc(name) : 'Profile not found'}</h2>
    ${found ? `<p class="pass-user">@${esc(handle)}</p>${bio ? `<p class="bio">${esc(bio)}</p>` : ''}<canvas id="sig" data-s="${esc(handle)}" aria-hidden="true"></canvas>` : `<p class="bio">This page does not exist, or its owner keeps it private.</p>`}
  </article>
  ${tiles ? `<div class="pub-stats">${tiles}</div>` : ''}
  <p class="get"><a class="cta" href="/#get"><span>Get PULSE</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="square"/></svg></a></p>
</main>
<script src="/wave.js?v=3"></script><script src="/profile.js?v=4"></script>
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

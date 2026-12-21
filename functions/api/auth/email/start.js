import { json, bad, now, token, sha, readJson, validEmail, limit, clientIp } from '../../../_lib/core.js';

// Sends a 6-digit code and a one-time link. The answer never says whether the address already has an account.
export async function onRequestPost({ request, env }) {
  if (!env.RESEND_API_KEY || !env.MAIL_FROM) return bad('Email sign-in is not set up yet.', 503);
  let body; try { body = await readJson(request, 2000); } catch { return bad('Bad request'); }
  const email = String(body.email || '').trim().toLowerCase();
  if (!validEmail(email)) return bad('Enter a valid email.');
  if (!(await limit(env, 'ip:' + clientIp(request), 20, 3600)) || !(await limit(env, 'em:' + email, 5, 3600))) return bad('Too many tries. Wait a little and try again.', 429);

  const ch = String(body.challenge || '');
  if (!/^[A-Za-z0-9_-]{43}$/.test(ch)) return bad('Update PULSE to sign in.');
  const code = String(crypto.getRandomValues(new Uint32Array(1))[0] % 1000000).padStart(6, '0');
  const link = token(24);
  await env.DB.prepare('INSERT OR REPLACE INTO login_codes(email,code_h,link_h,ch,expires,tries) VALUES(?,?,?,?,?,0)')
    .bind(email, await sha(env, 'c:' + email + ':' + code), await sha(env, 'l:' + link), ch, now() + 600).run();

  const origin = new URL(request.url).origin;
  const html = `<div style="font-family:system-ui,sans-serif;max-width:420px;margin:auto;padding:24px">
<h2 style="margin:0 0 8px">Your PULSE code</h2>
<p style="font-size:34px;letter-spacing:6px;font-weight:800;margin:12px 0">${code}</p>
<p>Type this code in PULSE, or <a href="${origin}/open?t=${link}">open the app from this link</a> on your phone.</p>
<p style="color:#666;font-size:13px">It works for 10 minutes. If you did not ask for it, ignore this email.</p></div>`;
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { authorization: 'Bearer ' + env.RESEND_API_KEY, 'content-type': 'application/json' },
    body: JSON.stringify({ from: env.MAIL_FROM, to: [email], subject: 'Your PULSE code: ' + code, html }),
  });
  if (!r.ok) return bad('Could not send the email. Try again later.', 502);
  return json({ ok: true });
}

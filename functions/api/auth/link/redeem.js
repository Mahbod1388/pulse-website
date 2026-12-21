import { json, bad, now, sha, safeEq, b64u, readJson, limit, clientIp, upsertUser, newSession, publicUser } from '../../../_lib/core.js';

// The app calls this with the token from the email link (pulse://auth?t=...). One use only.
export async function onRequestPost({ request, env }) {
  let body; try { body = await readJson(request, 1000); } catch { return bad('Bad request'); }
  const t = String(body.t || '');
  const v = String(body.v || '');
  if (!/^[A-Za-z0-9_-]{20,64}$/.test(t)) return bad('This link is not valid.');
  if (!(await limit(env, 'rip:' + clientIp(request), 40, 3600))) return bad('Too many tries. Wait a little.', 429);
  const h = await sha(env, 'l:' + t);
  const row = await env.DB.prepare('SELECT * FROM login_codes WHERE link_h=?').bind(h).first();
  if (!row || row.expires < now()) return bad('This link expired. Ask for a new one.');
  // The link only works in the app that asked for it: another app that grabs the link has no secret to go with it.
  const mine = b64u(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(v))));
  if (!/^[A-Za-z0-9_-]{20,80}$/.test(v) || !safeEq(row.ch, mine)) return bad('Open this link on the phone where you asked for the code.');
  await env.DB.prepare('DELETE FROM login_codes WHERE link_h=?').bind(h).run();
  const user = await upsertUser(env, { email: row.email });
  return json({ token: await newSession(env, user.id, request), user: publicUser(user) });
}

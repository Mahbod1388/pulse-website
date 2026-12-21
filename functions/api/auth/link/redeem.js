import { json, bad, now, sha, readJson, limit, clientIp, upsertUser, newSession, publicUser } from '../../../_lib/core.js';

// The app calls this with the token from the email link (pulse://auth?t=...). One use only.
export async function onRequestPost({ request, env }) {
  let body; try { body = await readJson(request, 1000); } catch { return bad('Bad request'); }
  const t = String(body.t || '');
  if (!/^[A-Za-z0-9_-]{20,64}$/.test(t)) return bad('This link is not valid.');
  if (!(await limit(env, 'rip:' + clientIp(request), 40, 3600))) return bad('Too many tries. Wait a little.', 429);
  const h = await sha(env, 'l:' + t);
  const row = await env.DB.prepare('SELECT * FROM login_codes WHERE link_h=?').bind(h).first();
  if (!row || row.expires < now()) return bad('This link expired. Ask for a new one.');
  await env.DB.prepare('DELETE FROM login_codes WHERE link_h=?').bind(h).run();
  const user = await upsertUser(env, { email: row.email });
  return json({ token: await newSession(env, user.id, request), user: publicUser(user) });
}

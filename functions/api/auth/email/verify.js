import { json, bad, now, sha, safeEq, readJson, validEmail, limit, clientIp, upsertUser, newSession, publicUser } from '../../../_lib/core.js';

export async function onRequestPost({ request, env }) {
  let body; try { body = await readJson(request, 2000); } catch { return bad('Bad request'); }
  const email = String(body.email || '').trim().toLowerCase();
  const code = String(body.code || '').trim();
  if (!validEmail(email) || !/^\d{6}$/.test(code)) return bad('Wrong or expired code.');
  if (!(await limit(env, 'vip:' + clientIp(request), 40, 3600))) return bad('Too many tries. Wait a little.', 429);
  const row = await env.DB.prepare('SELECT * FROM login_codes WHERE email=?').bind(email).first();
  if (!row || row.expires < now()) return bad('Wrong or expired code.');
  if (row.tries >= 5) { await env.DB.prepare('DELETE FROM login_codes WHERE email=?').bind(email).run(); return bad('Too many wrong codes. Ask for a new one.', 429); }
  await env.DB.prepare('UPDATE login_codes SET tries=tries+1 WHERE email=?').bind(email).run();
  if (!safeEq(row.code_h, await sha(env, 'c:' + email + ':' + code))) return bad('Wrong or expired code.');
  await env.DB.prepare('DELETE FROM login_codes WHERE email=?').bind(email).run();
  const user = await upsertUser(env, { email });
  return json({ token: await newSession(env, user.id, request), user: publicUser(user) });
}

import { json, bad, now, b64u, unb64u, safeEq, readJson, limit, clientIp, token, newSession, publicUser, clean } from '../../_lib/core.js';

// Sign in with a username and password. No email and no outside service: the password is hashed with PBKDF2 and only the hash is kept.
const ITER = 100000; // the most Cloudflare Workers allow
async function hash(env, password, salt) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode((env.AUTH_PEPPER || '') + '|' + password), 'PBKDF2', false, ['deriveBits']);
  return b64u(new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: ITER }, key, 256)));
}

export async function onRequestPost({ request, env }) {
  let b; try { b = await readJson(request, 1000); } catch { return bad('Bad request'); }
  const action = b.action === 'register' ? 'register' : 'login';
  const username = String(b.username || '').trim().toLowerCase();
  const password = String(b.password || '');
  if (!/^[a-z0-9_]{3,20}$/.test(username)) return bad('Username: 3 to 20 letters, numbers or _.');
  if (password.length < 8 || password.length > 100) return bad('Password must be 8 to 100 characters.');
  const ip = clientIp(request);

  if (action === 'register') {
    if (!(await limit(env, 'reg:' + ip, 6, 3600))) return bad('Too many new accounts from this network. Try later.', 429);
    if (await env.DB.prepare('SELECT 1 FROM pw WHERE username=?').bind(username).first()) return bad('That username is taken.', 409);
    const salt = new Uint8Array(16); crypto.getRandomValues(salt);
    const id = token(9);
    try {
      await env.DB.batch([
        env.DB.prepare('INSERT INTO users(id,email,name,created) VALUES(?,?,?,?)').bind(id, username + '@pw.pulse.invalid', clean(username, 40), now()),
        env.DB.prepare('INSERT INTO pw(username,user_id,salt,hash) VALUES(?,?,?,?)').bind(username, id, b64u(salt), await hash(env, password, salt)),
      ]);
    } catch { return bad('That username is taken.', 409); }
    const u = await env.DB.prepare('SELECT * FROM users WHERE id=?').bind(id).first();
    return json({ token: await newSession(env, id, request), user: publicUser(u) });
  }

  if (!(await limit(env, 'lip:' + ip, 40, 3600)) || !(await limit(env, 'liu:' + username, 10, 900))) return bad('Too many tries. Wait a few minutes.', 429);
  const row = await env.DB.prepare('SELECT * FROM pw WHERE username=?').bind(username).first();
  // Do the same work when the user does not exist so the answer time does not reveal it.
  const salt = row ? unb64u(row.salt) : new Uint8Array(16);
  const h = await hash(env, password, salt);
  if (!row || !safeEq(row.hash, h)) return bad('Wrong username or password.', 401);
  const u = await env.DB.prepare('SELECT * FROM users WHERE id=?').bind(row.user_id).first();
  return json({ token: await newSession(env, row.user_id, request), user: publicUser(u) });
}

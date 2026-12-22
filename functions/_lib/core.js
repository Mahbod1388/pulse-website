// Shared helpers for the PULSE account API. Secrets come from Cloudflare settings, never from this repo.
const enc = new TextEncoder();

export const json = (data, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
export const bad = (msg, status = 400) => json({ error: msg }, status);
export const now = () => Math.floor(Date.now() / 1000);
export const clientIp = (r) => r.headers.get('CF-Connecting-IP') || '0';

export function b64u(bytes) {
  let s = ''; for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
export function unb64u(s) {
  s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '=';
  const bin = atob(s); const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}
export const token = (n = 32) => { const a = new Uint8Array(n); crypto.getRandomValues(a); return b64u(a); };
export async function sha(env, s) {
  const d = await crypto.subtle.digest('SHA-256', enc.encode((env.AUTH_PEPPER || '') + '|' + s));
  return b64u(new Uint8Array(d));
}
export function safeEq(a, b) {
  if (a.length !== b.length) return false;
  let r = 0; for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}
export async function readJson(request, max = 20000) {
  const t = await request.text();
  if (t.length > max) throw new Error('too big');
  try { return JSON.parse(t); } catch { throw new Error('bad json'); }
}
export const validEmail = (e) => typeof e === 'string' && e.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e);
export const clean = (s, max) => String(s ?? '').replace(/[\u0000-\u001f\u007f<>]/g, '').trim().slice(0, max);

/** Fixed-window rate limit kept in D1. Returns false when the caller must slow down. */
export async function limit(env, key, max, windowSec) {
  const t = now();
  const row = await env.DB.prepare('SELECT n, reset FROM rl WHERE k=?').bind(key).first();
  if (!row || row.reset <= t) {
    await env.DB.prepare('INSERT OR REPLACE INTO rl(k,n,reset) VALUES(?,?,?)').bind(key, 1, t + windowSec).run();
    return true;
  }
  if (row.n >= max) return false;
  await env.DB.prepare('UPDATE rl SET n=n+1 WHERE k=?').bind(key).run();
  return true;
}

export async function newSession(env, userId, request) {
  const tok = token(32), t = now();
  await env.DB.prepare('INSERT INTO sessions(h,user_id,created,expires,ua) VALUES(?,?,?,?,?)')
    .bind(await sha(env, 's:' + tok), userId, t, t + 90 * 86400, (request.headers.get('user-agent') || '').slice(0, 120)).run();
  return tok;
}
export async function authUser(env, request) {
  const m = /^Bearer ([A-Za-z0-9_-]{20,80})$/.exec(request.headers.get('authorization') || '');
  if (!m) return null;
  return (await env.DB.prepare('SELECT u.* FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.h=? AND s.expires>?')
    .bind(await sha(env, 's:' + m[1]), now()).first()) || null;
}
export const publicUser = (u) => ({ id: u.id, email: u.email, name: u.name, handle: u.handle, public: !!u.is_public, bio: u.bio, google: !!u.google_sub,
  username: u.email.endsWith('@pw.pulse.invalid') ? u.email.split('@')[0] : '' });

/** Finds the person by Google id or email (creating them on first sign-in). */
export async function upsertUser(env, { email, name, googleSub }) {
  let u = googleSub ? await env.DB.prepare('SELECT * FROM users WHERE google_sub=?').bind(googleSub).first() : null;
  if (!u) u = await env.DB.prepare('SELECT * FROM users WHERE email=?').bind(email).first();
  if (u) {
    if (googleSub && !u.google_sub) {
      await env.DB.prepare('UPDATE users SET google_sub=? WHERE id=?').bind(googleSub, u.id).run();
      u.google_sub = googleSub;
    }
    return u;
  }
  const id = token(9);
  await env.DB.prepare('INSERT INTO users(id,email,name,google_sub,created) VALUES(?,?,?,?,?)')
    .bind(id, email, clean(name || email.split('@')[0], 40), googleSub || null, now()).run();
  return await env.DB.prepare('SELECT * FROM users WHERE id=?').bind(id).first();
}

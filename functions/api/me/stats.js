import { json, bad, now, readJson, clean, authUser, limit } from '../../_lib/core.js';

const num = (v, max) => Math.max(0, Math.min(max, Math.floor(Number(v) || 0)));
const list = (a, n) => (Array.isArray(a) ? a : []).slice(0, n).map((x) => ({ t: clean(x && x.t, 80), a: clean(x && x.a, 60), n: num(x && x.n, 1e6) })).filter((x) => x.t);

// The app uploads a small summary (never the songs themselves). Only these fields are kept.
export async function onRequestPut({ request, env }) {
  const u = await authUser(env, request);
  if (!u) return bad('Sign in again.', 401);
  if (!(await limit(env, 'st:' + u.id, 60, 3600))) return bad('Too many updates.', 429);
  let b; try { b = await readJson(request, 8000); } catch { return bad('Bad request'); }
  const s = {
    minutes: num(b.minutes, 1e7), plays: num(b.plays, 1e7), days: num(b.days, 366), streak: num(b.streak, 3660),
    persona: clean(b.persona, 30), peak: clean(b.peak, 12), topSongs: list(b.topSongs, 5), topArtists: list(b.topArtists, 5),
  };
  await env.DB.prepare('INSERT OR REPLACE INTO stats(user_id,json,updated) VALUES(?,?,?)').bind(u.id, JSON.stringify(s), now()).run();
  return json({ ok: true });
}

// The person can read back exactly what is stored, and remove it.
export async function onRequestGet({ request, env }) {
  const u = await authUser(env, request);
  if (!u) return bad('Sign in again.', 401);
  const st = await env.DB.prepare('SELECT json FROM stats WHERE user_id=?').bind(u.id).first();
  let stats = null; try { stats = st ? JSON.parse(st.json) : null; } catch {}
  return json({ stats });
}
export async function onRequestDelete({ request, env }) {
  const u = await authUser(env, request);
  if (!u) return bad('Sign in again.', 401);
  await env.DB.prepare('DELETE FROM stats WHERE user_id=?').bind(u.id).run();
  return json({ ok: true });
}

import { json, bad } from '../../_lib/core.js';

// Public profile: only for people who switched it on. Never returns the email.
export async function onRequestGet({ params, env }) {
  const h = String(params.handle || '').toLowerCase();
  if (!/^[a-z0-9_]{3,20}$/.test(h)) return bad('Not found', 404);
  const u = await env.DB.prepare('SELECT id,name,handle,bio FROM users WHERE handle=? AND is_public=1').bind(h).first();
  if (!u) return bad('Not found', 404);
  const st = await env.DB.prepare('SELECT json FROM stats WHERE user_id=?').bind(u.id).first();
  return json({ name: u.name, handle: u.handle, bio: u.bio, stats: st ? JSON.parse(st.json) : null });
}

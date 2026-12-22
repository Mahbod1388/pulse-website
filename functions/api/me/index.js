import { json, bad, readJson, clean, authUser, publicUser } from '../../_lib/core.js';

export async function onRequestGet({ request, env }) {
  const u = await authUser(env, request);
  return u ? json({ user: publicUser(u) }) : bad('Sign in again.', 401);
}

// Name, handle, bio and whether the profile is public. A profile is private until the person turns it on.
export async function onRequestPatch({ request, env }) {
  const u = await authUser(env, request);
  if (!u) return bad('Sign in again.', 401);
  let b; try { b = await readJson(request, 2000); } catch { return bad('Bad request'); }
  const name = b.name === undefined ? u.name : clean(b.name, 40);
  const bio = b.bio === undefined ? u.bio : clean(b.bio, 140);
  let handle = u.handle;
  if (b.handle !== undefined) {
    handle = b.handle === null || b.handle === '' ? null : String(b.handle).toLowerCase();
    if (handle !== null && !/^[a-z0-9_]{3,20}$/.test(handle)) return bad('Handle: 3 to 20 letters, numbers or _.');
  }
  const pub = b.public === undefined ? !!u.is_public : !!b.public;
  if (pub && !handle) return bad('Choose a handle before making your profile public.');
  if (!name) return bad('Name cannot be empty.');
  try {
    await env.DB.prepare('UPDATE users SET name=?, bio=?, handle=?, is_public=? WHERE id=?').bind(name, bio, handle, pub ? 1 : 0, u.id).run();
  } catch { return bad('That handle is taken.', 409); }
  const fresh = await env.DB.prepare('SELECT * FROM users WHERE id=?').bind(u.id).first();
  return json({ user: publicUser(fresh) });
}

// Deletes the account and everything stored for it.
export async function onRequestDelete({ request, env }) {
  const u = await authUser(env, request);
  if (!u) return bad('Sign in again.', 401);
  await env.DB.batch([
    env.DB.prepare('DELETE FROM sessions WHERE user_id=?').bind(u.id),
    env.DB.prepare('DELETE FROM stats WHERE user_id=?').bind(u.id),
    env.DB.prepare('DELETE FROM pw WHERE user_id=?').bind(u.id),
    env.DB.prepare('DELETE FROM login_codes WHERE email=?').bind(u.email),
    env.DB.prepare('DELETE FROM users WHERE id=?').bind(u.id),
  ]);
  return json({ ok: true });
}

// Some phones cannot send PATCH, so POST does the same thing.
export const onRequestPost = onRequestPatch;

import { json, sha } from '../../_lib/core.js';
export async function onRequestPost({ request, env }) {
  const m = /^Bearer ([A-Za-z0-9_-]{20,80})$/.exec(request.headers.get('authorization') || '');
  if (m) await env.DB.prepare('DELETE FROM sessions WHERE h=?').bind(await sha(env, 's:' + m[1])).run();
  return json({ ok: true });
}

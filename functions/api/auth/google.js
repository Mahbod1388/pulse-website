import { json, bad, now, unb64u, readJson, limit, clientIp, upsertUser, newSession, publicUser } from '../../_lib/core.js';

let jwks = null, jwksAt = 0;
async function keys() {
  if (jwks && Date.now() - jwksAt < 3600e3) return jwks;
  const r = await fetch('https://www.googleapis.com/oauth2/v3/certs');
  if (!r.ok) throw new Error('certs');
  jwks = (await r.json()).keys; jwksAt = Date.now();
  return jwks;
}

// Checks a Google ID token ourselves: signature, audience (our client id), issuer, expiry and verified email.
async function verifyGoogle(idToken, clientId) {
  const parts = String(idToken).split('.');
  if (parts.length !== 3) throw new Error('shape');
  const header = JSON.parse(new TextDecoder().decode(unb64u(parts[0])));
  if (header.alg !== 'RS256') throw new Error('alg');
  const jwk = (await keys()).find((k) => k.kid === header.kid);
  if (!jwk) throw new Error('kid');
  const key = await crypto.subtle.importKey('jwk', jwk, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
  const ok = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, unb64u(parts[2]), new TextEncoder().encode(parts[0] + '.' + parts[1]));
  if (!ok) throw new Error('sig');
  const p = JSON.parse(new TextDecoder().decode(unb64u(parts[1])));
  if (p.aud !== clientId) throw new Error('aud');
  if (p.iss !== 'accounts.google.com' && p.iss !== 'https://accounts.google.com') throw new Error('iss');
  if (!p.exp || p.exp < now()) throw new Error('exp');
  if (!p.email || p.email_verified !== true || !p.sub) throw new Error('email');
  return p;
}

export async function onRequestPost({ request, env }) {
  if (!env.GOOGLE_CLIENT_ID) return bad('Google sign-in is not set up yet.', 503);
  let body; try { body = await readJson(request, 6000); } catch { return bad('Bad request'); }
  if (!(await limit(env, 'gip:' + clientIp(request), 40, 3600))) return bad('Too many tries. Wait a little.', 429);
  let p; try { p = await verifyGoogle(body.idToken, env.GOOGLE_CLIENT_ID); } catch { return bad('Google sign-in failed.', 401); }
  const user = await upsertUser(env, { email: String(p.email).toLowerCase(), name: p.name, googleSub: p.sub });
  return json({ token: await newSession(env, user.id, request), user: publicUser(user) });
}

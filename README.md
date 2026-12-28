# PULSE website

Static site for PULSE (Windows; Android APK and update feed in app/), hosted on Cloudflare Pages. No build step.

- `index.html`, `fa/index.html`, `style.css`, `app.js`: the home page (English and Persian). Colors are CSS variables set per song with `data-vibe` on `<html>`.
- `_headers`: strict CSP (`script-src 'self'`, `style-src 'self'` + Google Fonts). So: **no inline `<style>`, `style=""`, inline scripts or `onclick=`**. Dynamic styling goes through `el.style.setProperty(...)` in `app.js`.
- `404.html`, `robots.txt`, `sitemap.xml`, `site.webmanifest`, `og-image.png`, icons.

## Run locally
`node site-serve.mjs 8788` serves the folder and applies `_headers`, so CSP problems show up in the browser console.

## Update the download link
Change the release URL and version number in `index.html` and `fa/index.html`.

## Accounts (optional sign-in for the app)
API lives in `functions/` (Cloudflare Pages Functions) and keeps data in a D1 database. Nothing here holds secrets.

One-time setup in the Cloudflare dashboard:
1. **D1**: create a database `pulse-db`, then run `schema.sql` in its Console.
2. **Pages project > Settings > Bindings**: add a D1 binding named `DB` pointing to `pulse-db`.
3. **Pages project > Settings > Variables and Secrets** (encrypt the secrets):
   - `AUTH_PEPPER`: any long random string (secret)
   - `GOOGLE_CLIENT_ID`: the Web OAuth client id from Google Cloud (for Google sign-in)
   - `RESEND_API_KEY` (secret) and `MAIL_FROM` such as `PULSE <login@yourdomain.com>` (for email codes; the sending domain must be verified in Resend)
4. Redeploy.

Endpoints: `POST /api/auth/email/start|verify`, `POST /api/auth/link/redeem`, `POST /api/auth/google`, `POST /api/auth/logout`, `GET|PATCH|DELETE /api/me`, `PUT /api/me/stats`, `GET /api/u/:handle`. Email links open `/open?t=...` which hands the token to the app through `pulse://auth`.

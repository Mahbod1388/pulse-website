# PULSE website

Static site for PULSE (Windows; mobile shown as coming soon), hosted on Cloudflare Pages. No build step.

- `index.html`, `site.css`, `site.js`, `boot.js`: the page. The accent color is one CSS variable, `--vh` (a hue); the "Set the vibe" picker changes it.
- `_headers`: strict CSP (`script-src 'self'`, `style-src 'self'` + Google Fonts). So: **no inline `<style>`, `style=""`, inline scripts or `onclick=`**. Dynamic styling goes through `el.style.setProperty(...)` in `site.js`.
- `404.html`, `robots.txt`, `sitemap.xml`, `site.webmanifest`, `og-image.png`, icons.

## Run locally
`node site-serve.mjs 8788` serves the folder and applies `_headers`, so CSP problems show up in the browser console.

## Update the download link
The Windows card links to the PULSE_Installer release page. Change the version in `index.html` (card, JSON-LD) when a new release is out. The mobile card is "coming soon" in the `#mobile` and `#get` sections; replace it when the phone version ships.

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

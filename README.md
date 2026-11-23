# PULSE — landing page (v4.3)

**Flat layout:** every file sits in one folder. No sub-folders.

## What changed in v4.3 (level-up)
- New **Features** section (Vibe Colors, Synced Lyrics, Cinema mode, Parametric EQ, local library) · 3-step **install guide** in Get it · new **FAQ** (pure HTML, works without JS, FAQPage JSON-LD) · reading-progress bar · nav + numbering updated.
- "Free download" wording removed (not confirmed) — it now says "Windows · v2.44.15".

## What changed in v4.2
- Steam and Microsoft Store cards removed. One **GitHub** card now links to
  https://github.com/Mahbod1388/PULSE_Installer/releases/tag/v2.44.15
- Countdown, "add launch day to calendar" and every "launching November 22" text removed (page, meta tags, JSON-LD, manifest, link-preview image).
- New **Mobile** section: "Mobile version — coming soon / keep an eye out" with a link to the official Instagram.
- The product screenshot had a glow layer that stopped short of the window edges (hard square edge top-left, dark band right/bottom). It is repaired.

## Section tags
Every section has an `id`, a `data-section="…"` attribute and an `<!-- [SECTION: …] -->` comment in `index.html`:
`header · hero · ticker · manifesto · features · experience · mobile · get · faq · social · footer`.
Files that belong to one section carry its name: `features-styles.css` (Features), `faq-styles.css` (FAQ), `get-styles.css` (Get it), `mobile-styles.css` (Mobile), `experience-shot-*.webp` (Experience screenshot).
Shared files stay generic: `index.html`, `404.html`, `styles.css`, `script.js`, `boot.js`, `site-*`

## Files
`index.html` `404.html` `styles.css` `get-styles.css` `mobile-styles.css` `script.js` `boot.js` · `experience-shot-800/1600.<hash>.webp` · `site-noise.png`
`og-image.png` `favicon.svg` `apple-touch-icon.png` `icon-192.png` `icon-512.png` · `_headers` `robots.txt` `sitemap.xml` `site.webmanifest` `security.txt`
`site-check.mjs` (regression gate) · `site-serve.mjs` (local server that applies `_headers`)

## Deploy (Cloudflare Pages)
Framework preset: None · Build command: empty · Output directory: `.`

## Notes
- `security.txt` now lives in the root (the standard location is `/.well-known/security.txt`; that needs a folder, so tell me if you want it back).
- The screenshot shows PULSE 2.44.9 (sidebar label). Retake it with 2.44.15 when convenient.
- To change the download link: edit the `href` of `data-get="github"` in `index.html`, and `GH` in `site-check.mjs`.

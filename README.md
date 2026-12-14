# PULSE website

Static site for PULSE (Windows; mobile shown as coming soon), hosted on Cloudflare Pages. No build step.

- `index.html`, `site.css`, `site.js`, `boot.js`: the page. The accent color is one CSS variable, `--vh` (a hue); the "Set the vibe" picker changes it.
- `_headers`: strict CSP (`script-src 'self'`, `style-src 'self'` + Google Fonts). So: **no inline `<style>`, `style=""`, inline scripts or `onclick=`**. Dynamic styling goes through `el.style.setProperty(...)` in `site.js`.
- `404.html`, `robots.txt`, `sitemap.xml`, `site.webmanifest`, `og-image.png`, icons.

## Run locally
`node site-serve.mjs 8788` serves the folder and applies `_headers`, so CSP problems show up in the browser console.

## Update the download link
The Windows card links to the PULSE_Installer release page. Change the version in `index.html` (card, JSON-LD) when a new release is out. The mobile card is "coming soon" in the `#mobile` and `#get` sections; replace it when the phone version ships.

# PULSE website

Static site for PULSE (Android + Windows), hosted on Cloudflare Pages. No build step.

- `index.html`, `site.css`, `site.js`, `boot.js`: the page. The page takes its color from one CSS variable, `--h` (a hue); the cover picker and the Looks demo just change it.
- `_headers`: strict CSP (`script-src 'self'`, `style-src 'self'` + Google Fonts). So: **no inline `<style>`, `style=""`, inline scripts or `onclick=`**. Dynamic styling goes through `el.style.setProperty(...)` in `site.js`.
- `404.html`, `robots.txt`, `sitemap.xml`, `site.webmanifest`, `og-image.png`, icons.

## Run locally
`node site-serve.mjs 8788` serves the folder and applies `_headers`, so CSP problems show up in the browser console.

## Update the download link
The Android button is `#apkLink` in `index.html` (it points at the PULSE_Installer releases page). Upload each new APK to a public release there and the link keeps working.

// Zero-dependency regression gate for the PULSE site (flat layout).  usage: node site-check.mjs
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto'; import { fileURLToPath } from 'node:url';
const root = path.dirname(fileURLToPath(import.meta.url));
const read = f => fs.readFileSync(path.join(root, f), 'utf8'), exists = f => fs.existsSync(path.join(root, f));
let fails = 0; const ok = (c, m) => { if (!c) fails++; console.log((c ? '  ok    ' : '  FAIL  ') + m); };
const GH = 'https://github.com/Mahbod1388/PULSE_Installer/releases/tag/v2.44.15';
const allowed = ['www.instagram.com', 'fonts.googleapis.com', 'fonts.gstatic.com', 'pulse-website-d0n.pages.dev', 'schema.org', 'www.w3.org', 'www.sitemaps.org', 'github.com'];
const idx = read('index.html');
for (const page of ['index.html', '404.html']) {
  console.log('\n' + page); const h = read(page);
  const refs = [...h.matchAll(/(?:href|src)="([^"]+)"/g)].map(m => m[1]).filter(u => !/^(https?:|mailto:|data:|#)/.test(u));
  const missing = refs.filter(u => { const p = u.split('?')[0].split('#')[0]; return p && !exists(p === '/' ? 'index.html' : p.replace(/^\//, '')); });
  ok(!missing.length, `all ${refs.length} local references exist` + (missing.length ? ': ' + missing.join(', ') : ''));
  ok(![...h.matchAll(/(?:href|src)="([^"]+)"/g)].some(m => /\//.test(m[1].replace(/^\//, '')) && !/^(https?:|mailto:|#)/.test(m[1]) && m[1] !== '/'), 'flat layout: no local path contains a folder');
  ok(!/\sstyle="/.test(h) && !/\son[a-z]+="/.test(h), 'no inline style / handlers (CSP)');
  const bad = [...new Set([...h.matchAll(/https?:\/\/([^/"'\s)]+)/g)].map(m => m[1]))].filter(x => !allowed.includes(x));
  ok(!bad.length, 'only allow-listed external hosts' + (bad.length ? ': ' + bad.join(', ') : ''));
  ok(!/<a [^>]*target="_blank"(?![^>]*rel="[^"]*noopener)/.test(h), 'every target=_blank has rel=noopener');
  ok(!/steam|microsoft store|countdown|november 22|22 nov|launching|free download|launch day|release day/i.test(h), 'no store / countdown / launch-day wording');
}
const ids = new Set([...idx.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]));
ok([...idx.matchAll(/href="#([^"]+)"/g)].every(m => ids.has(m[1])), 'all #anchors resolve');
ok((idx.match(/<h1\b/g) || []).length === 1, 'exactly one <h1>');
try { JSON.parse(idx.match(/application\/ld\+json">([\s\S]*?)<\/script>/)[1]); ok(true, 'JSON-LD valid'); } catch { ok(false, 'JSON-LD valid'); }
console.log('\nsections: each has a tag (data-section + comment), and own files carry the section name');
for (const s of ['header', 'hero', 'ticker', 'manifesto', 'features', 'experience', 'mobile', 'get', 'faq', 'social', 'footer']) ok(idx.includes(`data-section="${s}"`) && idx.includes(`[SECTION: ${s}]`), `section "${s}" is tagged`);
ok(/href="get-styles\.css/.test(idx) && exists('get-styles.css'), 'get-styles.css (Get it)');
ok(/href="features-styles\.css/.test(idx) && exists('features-styles.css'), 'features-styles.css (Features)');
ok(/href="faq-styles\.css/.test(idx) && exists('faq-styles.css'), 'faq-styles.css (FAQ)');
ok(/href="mobile-styles\.css/.test(idx) && exists('mobile-styles.css'), 'mobile-styles.css (Mobile)');
const css = read('styles.css'), js = read('script.js');
ok(!/\.get-|\.mobile-|\.feature|\.faq-/.test(css) && !/countdown/.test(css + js), 'shared styles.css / script.js hold no section code and no countdown');
console.log('\nGitHub card');
const card = (idx.match(/<a\b[^>]*data-get="github"[^>]*>/) || [])[0] || '';
ok(card.includes(`href="${GH}"`), 'GitHub card links to ' + GH);
ok(/target="_blank"/.test(card) && /rel="noopener noreferrer"/.test(card), 'GitHub card opens safely');
ok(idx.includes('id="mobile"') && /COMING SOON/.test(idx), 'mobile "coming soon" section present');
console.log('\nheaders, assets, budgets');
const hdr = read('_headers');
for (const d of ["default-src 'self'", "script-src 'self'", "object-src 'none'", "frame-ancestors 'none'"]) ok(hdr.includes(d), 'CSP has ' + d);
ok(!/unsafe-inline|unsafe-eval/.test(hdr), 'CSP has no unsafe-*');
for (const f of ['robots.txt', 'sitemap.xml', 'security.txt', 'site.webmanifest', 'favicon.svg', 'og-image.png', 'icon-192.png', 'icon-512.png', 'boot.js', 'script.js', 'site-noise.png']) ok(exists(f), f + ' exists');
const imgs = fs.readdirSync(root).filter(f => /\.webp$/.test(f));
ok(imgs.length === 2 && imgs.every(f => { const m = f.match(/\.([0-9a-f]{8})\.webp$/); return m && crypto.createHash('sha256').update(fs.readFileSync(path.join(root, f))).digest('hex').slice(0, 8) === m[1]; }), 'screenshot names match their content hash');
const small = [...(css + read('get-styles.css') + read('mobile-styles.css') + read('features-styles.css') + read('faq-styles.css')).matchAll(/font(?:-size)?:\s*(?:\d{3}\s+)?(\d+(?:\.\d+)?)px/g)].filter(m => Number(m[1]) < 11);
ok(!small.length, 'no text smaller than 11px');
console.log(fails ? `\n${fails} check(s) FAILED` : '\nOK — all checks passed'); process.exit(fails ? 1 : 0);

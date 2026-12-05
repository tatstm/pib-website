// Regenerates public/og.png (1200 × 630), the picture shown when a link to the site is shared.
// It is drawn in the site's own look: white page, the real mark, an ink rule, the mission line in
// Schibsted Grotesk. Run `npm run og` after changing the logo, the site name
// or the mission line in src/data/site.yaml. The result is committed, so builds never need this.
//
// The card is an HTML page photographed by a local Chrome (the only way to set the web font
// faithfully). Set CHROME_PATH if Chrome is installed somewhere unusual.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import sharp from 'sharp';
import { parse } from 'yaml';

const chrome = [
  process.env.CHROME_PATH,
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Chromium.app/Contents/MacOS/Chromium',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
].find((p) => p && existsSync(p));
if (!chrome) {
  console.error('npm run og needs Google Chrome. Install it, or set CHROME_PATH to its location.');
  process.exit(1);
}

const site = parse(readFileSync('src/data/site.yaml', 'utf8'));
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const file = (p) => pathToFileURL(resolve(p)).href;
const font = file('node_modules/@fontsource-variable/schibsted-grotesk/files/schibsted-grotesk-latin-wght-normal.woff2');

const html = `<!doctype html><meta charset="utf-8"><style>
@font-face { font-family: SG; src: url('${font}') format('woff2'); font-weight: 400 900; }
* { box-sizing: border-box; margin: 0; }
html, body { width: 1200px; height: 630px; overflow: hidden; }
body { background: #fff; color: #101214; font-family: SG, 'Helvetica Neue', Arial, sans-serif; padding: 56px 72px 60px; display: flex; flex-direction: column; -webkit-font-smoothing: antialiased; }
header { display: flex; align-items: center; gap: 20px; padding-bottom: 28px; border-bottom: 2px solid #101214; }
header img { height: 60px; }
header b { font-size: 30px; font-weight: 700; letter-spacing: -0.01em; }
header span { margin-left: auto; font-size: 26px; color: #636971; }
h1 { font-size: 88px; font-weight: 700; letter-spacing: -0.04em; line-height: 1; max-width: 1000px; margin-top: 48px; text-wrap: balance; }
p { margin-top: auto; font-size: 26px; font-weight: 600; color: #41464d; }
</style>
<header><img src="${file('src/assets/brand/pib-mark.png')}" alt=""><b>${esc(site.name)}</b><span>${esc(site.school)}</span></header>
<h1>${esc(site.mission)}</h1>
<p>Straus Dessert · Campus discussions · Weekly Brief</p>`;

const dir = mkdtempSync(join(tmpdir(), 'pib-og-'));
try {
  const page = join(dir, 'og.html');
  const shot = join(dir, 'og.png');
  writeFileSync(page, html);
  execFileSync(chrome, ['--headless=new', '--hide-scrollbars', '--force-device-scale-factor=1', '--virtual-time-budget=3000', `--screenshot=${shot}`, '--window-size=1200,630', pathToFileURL(page).href], { stdio: 'ignore' });
  await sharp(shot).resize(1200, 630).png({ compressionLevel: 9 }).toFile('public/og.png');
} finally {
  rmSync(dir, { recursive: true, force: true });
}
console.log('Wrote public/og.png');

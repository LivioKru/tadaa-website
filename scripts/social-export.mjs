/**
 * Exports social templates + Open Graph image as PNG.
 *   npm run dev  →  npm run social
 * Output: brand/social/*.png and public/og/tadaa-og.png
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const BASE = process.env.BASE_URL ?? 'http://localhost:4321';
const CHROME = process.env.CHROME_PATH ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const list = { 'post-claim': [1080, 1080], 'post-preis': [1080, 1080], 'post-beispiel': [1080, 1350], 'story-online': [1080, 1920], og: [1200, 630] };

fs.mkdirSync(path.join(ROOT, 'brand/social'), { recursive: true });
fs.mkdirSync(path.join(ROOT, 'public/og'), { recursive: true });
for (const [kind, [w, h]] of Object.entries(list)) {
  const out = kind === 'og' ? path.join(ROOT, 'public/og/tadaa-og.png') : path.join(ROOT, `brand/social/tadaa-${kind}.png`);
  execFileSync(CHROME, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1', '--virtual-time-budget=4000', `--window-size=${w},${h}`, `--screenshot=${out}`, `${BASE}/social/${kind}`], { stdio: 'ignore' });
  console.log('✓', path.relative(ROOT, out));
}
fs.cpSync(path.join(ROOT, 'brand/social'), path.join(ROOT, 'public/brand-kit/social'), { recursive: true });

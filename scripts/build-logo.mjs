/**
 * Builds every logo derivative from the master SVGs in brand/logo/ (sticker logo).
 *   npm run brand
 * Output: brand/logo/png/*, brand/social/tadaa-profilbild*, public favicons/app icons,
 * and a copy of brand/logo + brand/social in public/brand-kit/ for the /brand page.
 */
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const LOGO = path.join(ROOT, 'brand/logo');
const PUB = path.join(ROOT, 'public');
const SOCIAL = path.join(ROOT, 'brand/social');
const read = (f) => fs.readFileSync(path.join(LOGO, f));
const png = async (svg, out, w, h = w, bg) => {
  fs.mkdirSync(path.dirname(out), { recursive: true });
  let img = sharp(svg, { density: 600 }).resize(w, h, { fit: 'contain', background: bg ?? { r: 0, g: 0, b: 0, alpha: 0 } });
  if (bg) img = img.flatten({ background: bg });
  await img.png().toFile(out);
};

// 1. PNG exports of every master SVG
for (const f of fs.readdirSync(LOGO).filter((f) => f.endsWith('.svg'))) {
  const w = f.includes('icon') ? 1024 : 2000;
  const meta = await sharp(read(f)).metadata();
  await png(read(f), path.join(LOGO, 'png', f.replace('.svg', '.png')), w, Math.round((w * meta.height) / meta.width));
}

// 2. favicons and app icons from the icon
const icon = read('tadaa-sticker-icon.svg');
fs.copyFileSync(path.join(LOGO, 'tadaa-sticker-icon.svg'), path.join(PUB, 'favicon.svg'));
await png(icon, path.join(PUB, 'favicon-32.png'), 32);
await png(icon, path.join(PUB, 'apple-touch-icon.png'), 180);
await png(icon, path.join(PUB, 'icon-192.png'), 192);
await png(icon, path.join(PUB, 'icon-512.png'), 512);
fs.mkdirSync(path.join(ROOT, 'brand/icons'), { recursive: true });
fs.copyFileSync(path.join(LOGO, 'tadaa-sticker-icon.svg'), path.join(ROOT, 'brand/icons/favicon.svg'));

// 3. social profile picture (square, works in a circle crop)
for (const old of fs.readdirSync(SOCIAL).filter((f) => f.startsWith('tadaa-profilbild'))) fs.rmSync(path.join(SOCIAL, old));
await png(icon, path.join(SOCIAL, 'tadaa-profilbild.png'), 1024);
fs.copyFileSync(path.join(LOGO, 'tadaa-sticker-icon.svg'), path.join(SOCIAL, 'tadaa-profilbild.svg'));

// 4. downloadable brand kit
const KIT = path.join(PUB, 'brand-kit');
fs.rmSync(KIT, { recursive: true, force: true });
fs.cpSync(LOGO, path.join(KIT, 'logo'), { recursive: true });
fs.cpSync(SOCIAL, path.join(KIT, 'social'), { recursive: true });
console.log('✓ logo derivatives built');

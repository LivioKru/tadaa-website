/**
 * tadaa! brand asset generator
 * ------------------------------------------------------------
 * Builds every logo variant as clean, font-independent SVG paths
 * (Archivo, SIL OFL 1.1 – outlining for logo use is permitted)
 * plus PNG exports, favicons and app icons.
 *
 *   npm run brand
 *
 * Output: brand/logo, brand/icons, public/ (favicons), src/data/logo.json
 */
import opentype from 'opentype.js';
import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const FONT_SRC = path.join(ROOT, 'node_modules/@fontsource-variable/archivo/files/archivo-latin-wdth-normal.woff2');
const FONT_DIR = path.join(ROOT, 'scripts/fonts');

export const C = {
  tinte: '#1C1C1C',
  kreide: '#F2F2EF',
  sonne: '#F5C84C',
  flieder: '#ABA3F2',
  white: '#FFFFFF',
};

/* ---------- 1. static font instances (needs python3 + fonttools) ---------- */
function instance(wdth, wght) {
  const file = path.join(FONT_DIR, `archivo-w${wdth}-${wght}.ttf`);
  if (!fs.existsSync(file)) {
    fs.mkdirSync(FONT_DIR, { recursive: true });
    execFileSync('python3', ['-c', `
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
f=TTFont(${JSON.stringify(FONT_SRC)}); f.flavor=None
instancer.instantiateVariableFont(f,{'wdth':${wdth},'wght':${wght}}).save(${JSON.stringify(file)})
`]);
  }
  return opentype.parse(fs.readFileSync(file).buffer);
}

const display = instance(75, 900);
const wide = instance(125, 600);

const f2 = (n) => +n.toFixed(2);

/** Set a string as outlined path data. Returns { d, width } (baseline at y=0). */
function setText(font, text, size, tracking = 0) {
  let x = 0;
  const parts = [];
  for (const ch of text) {
    const g = font.charToGlyph(ch);
    parts.push(g.getPath(x, 0, size).toPathData(2));
    x += (g.advanceWidth * size) / font.unitsPerEm + tracking;
  }
  return { d: parts.join(''), width: x - tracking };
}

/* ---------- 2. the wordmark geometry ---------- */
const SIZE = 200;
const word = setText(display, 'tadaa', SIZE, -5);
const asc = -display.getPath('d', 0, 0, SIZE).getBoundingBox().y1; // ascender height
const xh = -display.getPath('a', 0, 0, SIZE).getBoundingBox().y1;

/** The tadaa! bang: tapered stem, tilted 12°, plus the Sonne dot. */
function bang(originX, height, stem) {
  const ang = (12 * Math.PI) / 180;
  const rot = (px, py) => [originX + px * Math.cos(ang) - py * Math.sin(ang), py * Math.cos(ang) + px * Math.sin(ang)];
  const tw = stem * 1.32, bw = stem * 0.74;
  const top = height, bot = height * 0.355;
  const pts = [[-tw / 2, -top], [tw / 2, -top], [bw / 2, -bot], [-bw / 2, -bot]].map(([a, b]) => rot(a, b));
  const r = stem * 0.7;
  const [cx, cy] = rot(0, -r);
  return {
    stem: 'M' + pts.map((p) => p.map(f2).join(' ')).join('L') + 'Z',
    dot: { cx: f2(cx), cy: f2(cy), r: f2(r) },
    right: Math.max(...pts.map((p) => p[0]), cx + r),
  };
}

const STEM = 37;
const b = bang(word.width + STEM * 0.95, asc, STEM);
const descent = 6; // breathing room under baseline for the dot
const WM = { minX: -2, minY: -asc - 4, w: b.right + 6, h: asc + 4 + descent };

/* "webdesign" descriptor, set wide, aligned to the wordmark */
const descSize = 42;
const desc = setText(wide, 'webdesign', descSize, 1.5);

/* ---------- 3. SVG builders ---------- */
const svg = (vb, body, title = 'tadaa!') =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb.map(f2).join(' ')}" role="img" aria-label="${title}"><title>${title}</title>${body}</svg>\n`;

function wordmarkBody({ ink, dot, stemColor = ink }) {
  return `<path fill="${ink}" d="${word.d}"/><path fill="${stemColor}" d="${b.stem}"/><circle fill="${dot}" cx="${b.dot.cx}" cy="${b.dot.cy}" r="${b.dot.r}"/>`;
}

function wordmark(opts) {
  return svg([WM.minX, WM.minY, WM.w, WM.h], wordmarkBody(opts));
}

function wordmarkWebdesign(opts) {
  const gap = 40;
  const y = descSize * 0.74 + gap; // baseline of descriptor
  const body = wordmarkBody(opts) +
    `<path fill="${opts.ink}" transform="translate(4 ${f2(y)})" d="${desc.d}"/>`;
  return svg([WM.minX, WM.minY, WM.w, WM.h + gap + descSize * 0.74], body, 'tadaa! webdesign');
}

/** Secondary logo: the sticker. Wordmark on a Sonne stadium, tilted. */
function sticker({ bg = C.sonne, ink = C.tinte, dot = C.white } = {}) {
  const padX = 84, padY = 50;
  const w = WM.w + padX * 2, h = WM.h + padY * 2;
  const W = w + 40, H = h + 90;
  const body =
    `<g transform="rotate(-6 ${f2(W / 2)} ${f2(H / 2)})">` +
    `<rect x="20" y="45" width="${f2(w)}" height="${f2(h)}" rx="${f2(h / 2)}" fill="${bg}"/>` +
    `<g transform="translate(${f2(20 + padX - WM.minX)} ${f2(45 + padY - WM.minY)})">${wordmarkBody({ ink, dot })}</g></g>`;
  return svg([0, 0, W, H], body, 'tadaa! Sticker');
}

/** Bildmarke: the bang alone in a rounded tile. */
function markBody({ bg, stem, dot, size = 512, radius = 0.22 }) {
  const k = size / 512;
  const m = bang(0, 330, 76);
  const cx = size / 2;
  const tile = bg ? `<rect width="${size}" height="${size}" rx="${f2(size * radius)}" fill="${bg}"/>` : '';
  // center the bang: its own bbox spans approx y -300..0
  return `${tile}<g transform="translate(${f2(cx + 6 * k)} ${f2(size / 2 + 165 * k)}) scale(${f2(k)})"><path fill="${stem}" d="${m.stem}"/><circle fill="${dot}" cx="${m.dot.cx}" cy="${m.dot.cy}" r="${m.dot.r}"/></g>`;
}
const mark = (o) => svg([0, 0, o.size ?? 512, o.size ?? 512], markBody(o), 'tadaa! Bildmarke');

/* ---------- 4. write everything ---------- */
const out = (p, s) => { fs.mkdirSync(path.dirname(path.join(ROOT, p)), { recursive: true }); fs.writeFileSync(path.join(ROOT, p), s); };
const png = async (p, s, width, bg) => {
  fs.mkdirSync(path.dirname(path.join(ROOT, p)), { recursive: true });
  let img = sharp(Buffer.from(s), { density: 600 }).resize({ width });
  if (bg) img = img.flatten({ background: bg });
  await img.png({ compressionLevel: 9 }).toFile(path.join(ROOT, p));
};

const files = {
  'brand/logo/tadaa-logo.svg': wordmark({ ink: C.tinte, dot: C.sonne }),
  'brand/logo/tadaa-logo-inverse.svg': wordmark({ ink: C.kreide, dot: C.sonne }),
  'brand/logo/tadaa-logo-mono-black.svg': wordmark({ ink: C.tinte, dot: C.tinte }),
  'brand/logo/tadaa-logo-mono-white.svg': wordmark({ ink: C.white, dot: C.white }),
  'brand/logo/tadaa-logo-webdesign.svg': wordmarkWebdesign({ ink: C.tinte, dot: C.sonne }),
  'brand/logo/tadaa-logo-webdesign-inverse.svg': wordmarkWebdesign({ ink: C.kreide, dot: C.sonne }),
  'brand/logo/tadaa-sticker.svg': sticker(),
  'brand/logo/tadaa-mark.svg': mark({ bg: C.tinte, stem: C.kreide, dot: C.sonne }),
  'brand/logo/tadaa-mark-sonne.svg': mark({ bg: C.sonne, stem: C.tinte, dot: C.white }),
  'brand/logo/tadaa-mark-bare.svg': mark({ bg: null, stem: C.tinte, dot: C.sonne }),
};
for (const [p, s] of Object.entries(files)) out(p, s);

// PNG exports (transparent backgrounds)
await png('brand/logo/png/tadaa-logo@2000.png', files['brand/logo/tadaa-logo.svg'], 2000);
await png('brand/logo/png/tadaa-logo-inverse@2000.png', files['brand/logo/tadaa-logo-inverse.svg'], 2000);
await png('brand/logo/png/tadaa-logo-webdesign@2000.png', files['brand/logo/tadaa-logo-webdesign.svg'], 2000);
await png('brand/logo/png/tadaa-logo-webdesign-inverse@2000.png', files['brand/logo/tadaa-logo-webdesign-inverse.svg'], 2000);
await png('brand/logo/png/tadaa-sticker@1600.png', files['brand/logo/tadaa-sticker.svg'], 1600);
await png('brand/logo/png/tadaa-mark@1024.png', files['brand/logo/tadaa-mark.svg'], 1024);
await png('brand/logo/png/tadaa-mark-sonne@1024.png', files['brand/logo/tadaa-mark-sonne.svg'], 1024);

// Social profile picture: full-bleed (platforms crop to a circle)
const profile = mark({ bg: C.sonne, stem: C.tinte, dot: C.white, radius: 0 });
out('brand/social/tadaa-profilbild.svg', profile);
await png('brand/social/tadaa-profilbild-1080.png', profile, 1080);
const profileDark = mark({ bg: C.tinte, stem: C.kreide, dot: C.sonne, radius: 0 });
await png('brand/social/tadaa-profilbild-dunkel-1080.png', profileDark, 1080);

// Favicons & app icons
const fav = mark({ bg: C.tinte, stem: C.kreide, dot: C.sonne, radius: 0.24 });
out('public/favicon.svg', fav);
await png('public/favicon-32.png', fav, 32);
await png('public/apple-touch-icon.png', mark({ bg: C.tinte, stem: C.kreide, dot: C.sonne, radius: 0 }), 180);
await png('public/icon-192.png', fav, 192);
await png('public/icon-512.png', fav, 512);
fs.copyFileSync(path.join(ROOT, 'public/favicon.svg'), path.join(ROOT, 'brand/icons/favicon.svg'));

// Geometry for the inline <Logo /> component
out('src/data/logo.json', JSON.stringify({
  viewBox: [WM.minX, WM.minY, WM.w, WM.h].map(f2),
  viewBoxWebdesign: [WM.minX, WM.minY, WM.w, WM.h + 40 + descSize * 0.74].map(f2),
  word: word.d, stem: b.stem, dot: b.dot,
  desc: { d: desc.d, y: f2(descSize * 0.74 + 40) },
  mark: (() => { const m = bang(0, 330, 76); return { stem: m.stem, dot: m.dot }; })(),
  meta: { asc: f2(asc), xh: f2(xh) },
}, null, 2));

console.log('tadaa! brand assets built.');

// Mirror the logo kit into /public so the brand page can offer downloads.
fs.cpSync(path.join(ROOT, 'brand/logo'), path.join(ROOT, 'public/brand-kit/logo'), { recursive: true });
fs.cpSync(path.join(ROOT, 'brand/social'), path.join(ROOT, 'public/brand-kit/social'), { recursive: true });

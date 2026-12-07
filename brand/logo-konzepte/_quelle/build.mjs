// Generator für die Logo-Konzepte tadaa! webdesign
// Ausführen: node brand/logo-konzepte/_quelle/build.mjs (aus dem Projekt-Root)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { execFileSync } from 'node:child_process';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.resolve(HERE, '..');

const C = {
  tinte: '#1c1c1c', kreide: '#f2f2ef', weiss: '#ffffff', sonne: '#f5c84c',
  flieder: '#aba3f2', veilchen: '#5b3fe4', paprika: '#eb5f62', gletscher: '#b6d8f6', limette: '#ccdd7e',
};

const r = (n) => Math.round(n * 100) / 100;

// Glyphen via fontTools (opentype.js 2.0 liefert bei diesen TTFs NaN-Koordinaten)
const cache = {};
function shape(fontName, str) {
  const k = fontName + '|' + str;
  if (!cache[k]) {
    const out = execFileSync('python3', [path.join(HERE, 'glyphs.py'), path.join(HERE, 'fonts', fontName + '.ttf'), str]);
    cache[k] = JSON.parse(out.toString());
  }
  return cache[k];
}
function xform(d, s, tx, ty) {
  const tok = d.match(/[MLHVQCZ]|-?\d*\.?\d+(?:e-?\d+)?/gi);
  let out = '', cmd = '', i = 0, cx = 0, cy = 0;
  const P = () => { const x = +tok[i++], y = +tok[i++]; cx = x; cy = y; return `${r(x * s + tx)} ${r(y * s + ty)}`; };
  while (i < tok.length) {
    const t = tok[i];
    if (/[A-Za-z]/.test(t)) { cmd = t; i++; if (cmd === 'Z' || cmd === 'z') { out += 'Z'; continue; } }
    if (cmd === 'M' || cmd === 'L') out += cmd + P();
    else if (cmd === 'H') { cx = +tok[i++]; out += 'L' + `${r(cx * s + tx)} ${r(cy * s + ty)}`; }
    else if (cmd === 'V') { cy = +tok[i++]; out += 'L' + `${r(cx * s + tx)} ${r(cy * s + ty)}`; }
    else if (cmd === 'Q') { out += 'Q' + P() + ' ' + P(); }
    else if (cmd === 'C') { out += 'C' + P() + ' ' + P() + ' ' + P(); }
    else throw new Error('cmd ' + cmd);
  }
  return out;
}

/** Text als Pfad. Baseline bei y. opts: size, tracking (em), adjust {index: dx in px}, skip: Set of indexes */
function text(fontName, str, x, y, opts = {}) {
  const sh = shape(fontName, str);
  const size = opts.size ?? 100;
  const scale = size / sh.upm;
  let cx = x;
  const parts = [], pos = [];
  sh.glyphs.forEach((g, i) => {
    cx += opts.adjust?.[i] ?? 0;
    pos.push({ ch: str[i], x: cx, adv: g.adv * scale });
    if (!opts.skip?.has(i) && g.d) parts.push(xform(g.d, scale, cx, y));
    let adv = g.adv * scale;
    if (i < sh.glyphs.length - 1) adv += g.kern * scale + (opts.tracking ?? 0) * size;
    cx += adv;
  });
  return { d: parts.join(''), end: cx, pos, scale };
}


/** Ersetzt das Funnel-«!» (eigenwillig angeschnitten) durch ein gezeichnetes: Stamm + runder Punkt */
function bangText(fontName, str, x, y, opts, b) {
  const size = opts.size ?? 100;
  const res = text(fontName, str, x, y, { ...opts, skip: new Set([str.length - 1]) });
  const p = res.pos[res.pos.length - 1];
  const bx = p.x + (b.lsb ?? 0.05) * size;
  const sw = (b.stem * size) / 200;
  const top = -0.7 * size;
  const dotR = sw * 0.56;
  const stemBot = -(2 * dotR + 0.085 * size);
  res.d += rrect(bx, y + top, sw, stemBot - top, (b.round ?? 0) * sw / 2) + circle(bx + sw / 2, y - dotR, dotR);
  res.end = bx + sw;
  return res;
}

function inkBox(d) {
  // grobe Bounding-Box aus Pfaddaten (für Layout)
  const nums = d.match(/-?\d*\.?\d+(e-?\d+)?/g).map(Number);
  let x1 = Infinity, y1 = Infinity, x2 = -Infinity, y2 = -Infinity;
  for (let i = 0; i + 1 < nums.length; i += 2) {
    x1 = Math.min(x1, nums[i]); x2 = Math.max(x2, nums[i]);
    y1 = Math.min(y1, nums[i + 1]); y2 = Math.max(y2, nums[i + 1]);
  }
  return { x1, y1, x2, y2 };
}

function svg(file, [vx, vy, vw, vh], body, title, bg) {
  const w = r(vw), h = r(vh);
  const bgRect = bg ? `<rect x="${r(vx)}" y="${r(vy)}" width="${w}" height="${h}" fill="${bg}"/>` : '';
  const out = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${r(vx)} ${r(vy)} ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${title}"><title>${title}</title>${bgRect}${body}</svg>\n`;
  const fp = path.join(OUT, file);
  fs.mkdirSync(path.dirname(fp), { recursive: true });
  fs.writeFileSync(fp, out);
}

// Grundformen nur mit absoluten M/L/C-Befehlen (damit inkBox die Koordinaten paarweise lesen kann)
const K = 0.5523;
function rrect(x, y, w, h, rad) {
  rad = Math.min(rad, w / 2, h / 2);
  const k = rad * (1 - K);
  const P = (a, b) => `${r(a)} ${r(b)}`;
  return `M${P(x + rad, y)}L${P(x + w - rad, y)}C${P(x + w - k, y)} ${P(x + w, y + k)} ${P(x + w, y + rad)}` +
    `L${P(x + w, y + h - rad)}C${P(x + w, y + h - k)} ${P(x + w - k, y + h)} ${P(x + w - rad, y + h)}` +
    `L${P(x + rad, y + h)}C${P(x + k, y + h)} ${P(x, y + h - k)} ${P(x, y + h - rad)}` +
    `L${P(x, y + rad)}C${P(x, y + k)} ${P(x + k, y)} ${P(x + rad, y)}Z`;
}
const rect = (x, y, w, h) => `M${r(x)} ${r(y)}L${r(x + w)} ${r(y)}L${r(x + w)} ${r(y + h)}L${r(x)} ${r(y + h)}Z`;
const circle = (cx, cy, rad) => rrect(cx - rad, cy - rad, 2 * rad, 2 * rad, rad);

const pad = (b, p) => [b.x1 - p, b.y1 - p, b.x2 - b.x1 + 2 * p, b.y2 - b.y1 + 2 * p];

/* =====================================================================
   01 – POP: Funnel Display Wortmarke, das «!» ploppt
   ===================================================================== */
function c01() {
  const S = 200;
  const t = text('display-800', 'tadaa', 0, 0, { size: S, tracking: -0.025 });
  // eigenes «!»: keilförmiger Stamm + Sonnenpunkt + Pop-Striche
  const bang = (x, opt = {}) => {
    const cx = x;
    const top = -142, bot = -50, wt = 19, wb = 12.5;
    const stem = `M${r(cx - wt)} ${top + 6}Q${r(cx - wt)} ${top} ${r(cx - wt + 6)} ${top}H${r(cx + wt - 6)}Q${r(cx + wt)} ${top} ${r(cx + wt)} ${top + 6}L${r(cx + wb)} ${bot - 4}Q${r(cx + wb - 0.5)} ${bot} ${r(cx + wb - 5)} ${bot}H${r(cx - wb + 5)}Q${r(cx - wb + 0.5)} ${bot} ${r(cx - wb)} ${bot - 4}Z`;
    const dy = -19, dr = 20;
    const dot = circle(cx, dy, dr);
    const rays = [];
    const angs = opt.angs ?? [-12, 22, 56];
    for (const a of angs) for (const s of [1, -1]) {
      const rad = (a * Math.PI) / 180;
      const r1 = opt.r1 ?? 30, r2 = opt.r2 ?? 44;
      const x1 = cx + s * Math.cos(rad) * r1, y1 = dy - Math.sin(rad) * r1;
      const x2 = cx + s * Math.cos(rad) * r2, y2 = dy - Math.sin(rad) * r2;
      rays.push(`M${r(x1)} ${r(y1)}L${r(x2)} ${r(y2)}`);
    }
    return { stem, dot, rays: rays.join('') };
  };
  const bx = t.end + 52;
  const b = bang(bx);
  const mark = (ink, rayc) => `<path fill="${ink}" d="${t.d}${b.stem}"/><path fill="${C.sonne}" d="${b.dot}"/><path fill="none" stroke="${rayc}" stroke-width="7" stroke-linecap="round" d="${b.rays}"/>`;
  const box = { x1: 4, y1: -145, x2: bx + 46, y2: 4 };
  svg('01-pop/tadaa-pop.svg', pad(box, 16), mark(C.tinte, C.tinte), 'tadaa!');
  svg('01-pop/tadaa-pop-dunkel.svg', pad(box, 16), mark(C.kreide, C.kreide), 'tadaa!', C.tinte);
  // webdesign
  const w = text('sans-500', 'webdesign', bx + 72, 0, { size: 118, tracking: -0.01 });
  const box2 = { ...box, x2: inkBox(w.d).x2, y2: inkBox(w.d).y2 };
  svg('01-pop/tadaa-pop-webdesign.svg', pad(box2, 16), mark(C.tinte, C.tinte) + `<path fill="${C.tinte}" fill-opacity=".55" d="${w.d}"/>`, 'tadaa! webdesign');
  svg('01-pop/tadaa-pop-webdesign-dunkel.svg', pad(box2, 16), mark(C.kreide, C.kreide) + `<path fill="${C.kreide}" fill-opacity=".6" d="${w.d}"/>`, 'tadaa! webdesign', C.tinte);
  // Icon: 100er Raster
  const ic = () => {
    const cx = 50;
    const stem = `M${cx - 11} 18Q${cx - 11} 14 ${cx - 7} 14H${cx + 7}Q${cx + 11} 14 ${cx + 11} 18L${cx + 7.5} 56Q${cx + 7.2} 59 ${cx + 4.5} 59H${cx - 4.5}Q${cx - 7.2} 59 ${cx - 7.5} 56Z`;
    const dot = circle(cx, 74, 11);
    const rays = [[-10, 1], [30, 1], [-10, -1], [30, -1]].map(([a, s]) => {
      const rad = (a * Math.PI) / 180;
      return `M${r(cx + s * Math.cos(rad) * 17)} ${r(74 - Math.sin(rad) * 17)}L${r(cx + s * Math.cos(rad) * 26)} ${r(74 - Math.sin(rad) * 26)}`;
    }).join('');
    return `<path fill="${C.tinte}" d="${rrect(0, 0, 100, 100, 22)}"/><path fill="${C.kreide}" d="${stem}"/><path fill="${C.sonne}" d="${dot}"/><path fill="none" stroke="${C.kreide}" stroke-width="5.5" stroke-linecap="round" d="${rays}"/>`;
  };
  svg('01-pop/tadaa-pop-icon.svg', [0, 0, 100, 100], ic(), 'tadaa! Icon');
}

/* =====================================================================
   02 – SIGNET t!: Monogramm im Sonnen-Quadrat
   ===================================================================== */
function signetPaths(ox = 0, oy = 0) {
  // 100er Raster; t mit Fuss, ! daneben
  const T = (x, y) => `${r(x + ox)} ${r(y + oy)}`;
  const t = `M${T(23, 17)}H${T(41, 17).split(' ')[0]}V${r(31 + oy)}H${r(55 + ox)}V${r(46 + oy)}H${r(41 + ox)}V${r(62 + oy)}Q${T(41, 67)} ${T(46, 67)}H${r(55 + ox)}V${r(83 + oy)}H${r(44 + ox)}Q${T(23, 83)} ${T(23, 62)}V${r(46 + oy)}H${r(14 + ox)}V${r(31 + oy)}H${r(23 + ox)}Z`;
  const bang = `M${T(64, 17)}H${r(82 + ox)}V${r(63 + oy)}H${r(64 + ox)}Z` + circle(73 + ox, 74 + oy, 9.4);
  return { t, bang };
}
function c02() {
  const icon = (x = 0, y = 0, s = 1, bg = C.sonne, ink = C.tinte) => {
    const p = signetPaths(-1, 0);
    return `<g transform="translate(${x} ${y}) scale(${s})"><path fill="${bg}" d="${rrect(0, 0, 100, 100, 26)}"/><path fill="${ink}" d="${p.t}${p.bang}"/></g>`;
  };
  svg('02-signet/tadaa-signet-icon.svg', [0, 0, 100, 100], icon(), 'tadaa! Signet');
  // Lockup: Signet + Wortmarke Funnel Sans 700
  const S = 200;
  const s = 1.5; // Signet 150 hoch
  const t = bangText('sans-700', 'tadaa!', 150 + 36, 0, { size: S, tracking: -0.03 }, { stem: 33 });
  const lock = (ink) => icon(0, -146, 1.46) + `<path fill="${ink}" d="${t.d}"/>`;
  const box = { x1: 0, y1: -146, x2: inkBox(t.d).x2, y2: 0 };
  svg('02-signet/tadaa-signet.svg', pad(box, 16), lock(C.tinte), 'tadaa!');
  svg('02-signet/tadaa-signet-dunkel.svg', pad(box, 16), lock(C.kreide), 'tadaa!', C.tinte);
  // tadaa! webdesign: zweizeilig
  const t1 = bangText('sans-700', 'tadaa!', 150 + 30, -70, { size: 120, tracking: -0.03 }, { stem: 33 });
  const t2 = text('sans-500', 'webdesign', 150 + 32, 18, { size: 96, tracking: -0.01 });
  const lock2 = (ink) => icon(0, -146, 1.46) + `<path fill="${ink}" d="${t1.d}"/><path fill="${ink}" fill-opacity=".6" d="${t2.d}"/>`;
  const box2 = { x1: 0, y1: -146, x2: Math.max(inkBox(t1.d).x2, inkBox(t2.d).x2), y2: Math.max(0, inkBox(t2.d).y2) };
  svg('02-signet/tadaa-signet-webdesign.svg', pad(box2, 16), lock2(C.tinte), 'tadaa! webdesign');
  svg('02-signet/tadaa-signet-webdesign-dunkel.svg', pad(box2, 16), lock2(C.kreide), 'tadaa! webdesign', C.tinte);
}

/* =====================================================================
   03 – VORHANG: Bühne mit Vorhang, das «!» tritt auf
   ===================================================================== */
function stage(x = 0, y = 0, s = 1) {
  // Bühne: Tinte-Raum, Paprika-Vorhang mit Volant, Sonnen-«!» im Lichtkegel
  const id = `st${Math.round(x)}${Math.round(y)}`;
  const L = 'M0 0H34C31 20 24 40 15 54C23 66 26 84 23 100H0Z';
  const R = 'M100 0H66C69 20 76 40 85 54C77 66 74 84 77 100H100Z';
  // Volant mit drei Bögen
  const V = 'M0 0H100V12Q91.7 22 83.3 12Q75 22 66.7 12Q58.3 22 50 12Q41.7 22 33.3 12Q25 22 16.7 12Q8.3 22 0 12Z';
  const folds = 'M9 14C9 30 8 44 7 54M24 14C22 30 18 42 13 52M91 14C91 30 92 44 93 54M76 14C78 30 82 42 87 52';
  const bang = rrect(44, 30, 12, 37, 6) + circle(50, 78.5, 6.8);
  return `<g transform="translate(${r(x)} ${r(y)}) scale(${s})"><clipPath id="${id}"><path d="${rrect(0, 0, 100, 100, 20)}"/></clipPath><g clip-path="url(#${id})">` +
    `<path fill="${C.tinte}" d="M0 0h100v100H0Z"/>` +
    `<path fill="${C.paprika}" d="${L}"/><path fill="${C.paprika}" d="${R}"/><path fill="${C.paprika}" d="${V}"/>` +
    `<path fill="none" stroke="${C.tinte}" stroke-opacity=".28" stroke-width="2.4" stroke-linecap="round" d="${folds}"/></g>` +
    `<path fill="${C.sonne}" d="${bang}"/></g>`;
}
function c03() {
  svg('03-vorhang/tadaa-vorhang-icon.svg', [0, 0, 100, 100], stage(), 'tadaa! Vorhang');
  const S = 200;
  const t = bangText('display-700', 'tadaa!', 150 + 34, 0, { size: S, tracking: -0.02 }, { stem: 35, round: 1 });
  const lock = (ink) => stage(0, -146, 1.46) + `<path fill="${ink}" d="${t.d}"/>`;
  const box = { x1: 0, y1: -146, x2: inkBox(t.d).x2, y2: 0 };
  svg('03-vorhang/tadaa-vorhang.svg', pad(box, 16), lock(C.tinte), 'tadaa!');
  svg('03-vorhang/tadaa-vorhang-dunkel.svg', pad(box, 16), lock(C.kreide), 'tadaa!', C.tinte);
  const t1 = bangText('display-700', 'tadaa!', 150 + 30, -70, { size: 120, tracking: -0.02 }, { stem: 35, round: 1 });
  const t2 = text('sans-500', 'webdesign', 150 + 32, 18, { size: 96, tracking: -0.01 });
  const lock2 = (ink) => stage(0, -146, 1.46) + `<path fill="${ink}" d="${t1.d}"/><path fill="${ink}" fill-opacity=".6" d="${t2.d}"/>`;
  const box2 = { x1: 0, y1: -146, x2: Math.max(inkBox(t1.d).x2, inkBox(t2.d).x2), y2: Math.max(0, inkBox(t2.d).y2) };
  svg('03-vorhang/tadaa-vorhang-webdesign.svg', pad(box2, 16), lock2(C.tinte), 'tadaa! webdesign');
  svg('03-vorhang/tadaa-vorhang-webdesign-dunkel.svg', pad(box2, 16), lock2(C.kreide), 'tadaa! webdesign', C.tinte);
}

/* =====================================================================
   04 – STICKER: gestanzter Kleber, weich gerundet
   ===================================================================== */
function c04() {
  const S = 200;
  const t = bangText('display-800', 'tadaa!', 0, 0, { size: S, tracking: -0.005 }, { stem: 38, round: 0.5 });
  const b = inkBox(t.d);
  const cx = (b.x1 + b.x2) / 2, cy = (b.y1 + b.y2) / 2;
  const sticker = (d, cut = 44, extra = '') =>
    `<g transform="rotate(-5 ${r(cx)} ${r(cy)})">` +
    `<path d="${d}" fill="${C.tinte}" fill-opacity=".18" stroke="${C.tinte}" stroke-opacity=".18" stroke-width="${cut}" stroke-linejoin="round" transform="translate(5 7)"/>` +
    `<path d="${d}" fill="${C.sonne}" stroke="${C.sonne}" stroke-width="${cut}" stroke-linejoin="round"/>` +
    `<path d="${d}" fill="${C.tinte}" stroke="${C.tinte}" stroke-width="5" stroke-linejoin="round"/>` + extra + `</g>`;
  const box = { x1: b.x1 - 4, y1: b.y1 - 30, x2: b.x2 + 10, y2: b.y2 + 34 };
  svg('04-sticker/tadaa-sticker.svg', pad(box, 26), sticker(t.d), 'tadaa!');
  svg('04-sticker/tadaa-sticker-dunkel.svg', pad(box, 26), sticker(t.d), 'tadaa!', C.tinte);
  // webdesign: zweite Zeile innerhalb des Stickers, zentriert
  const w0 = text('sans-700', 'webdesign', 0, 0, { size: 92, tracking: 0 });
  const wb = inkBox(w0.d);
  const w = text('sans-700', 'webdesign', cx - (wb.x2 + wb.x1) / 2, 98, { size: 92, tracking: 0 });
  const both = t.d + w.d;
  const bb = inkBox(both);
  const sticker2 = `<g transform="rotate(-5 ${r(cx)} ${r(cy + 40)})">` +
    `<path d="${both}" fill="${C.tinte}" fill-opacity=".18" stroke="${C.tinte}" stroke-opacity=".18" stroke-width="48" stroke-linejoin="round" transform="translate(5 7)"/>` +
    `<path d="${both}" fill="${C.sonne}" stroke="${C.sonne}" stroke-width="48" stroke-linejoin="round"/>` +
    `<path d="${t.d}" fill="${C.tinte}" stroke="${C.tinte}" stroke-width="5" stroke-linejoin="round"/>` +
    `<path d="${w.d}" fill="${C.veilchen}" stroke="${C.veilchen}" stroke-width="3" stroke-linejoin="round"/></g>`;
  const box2 = { x1: bb.x1 - 6, y1: bb.y1 - 40, x2: bb.x2 + 12, y2: bb.y2 + 40 };
  svg('04-sticker/tadaa-sticker-webdesign.svg', pad(box2, 26), sticker2, 'tadaa! webdesign');
  svg('04-sticker/tadaa-sticker-webdesign-dunkel.svg', pad(box2, 26), sticker2, 'tadaa! webdesign', C.tinte);
  // Icon: «t!» als Sticker im Quadrat
  const ti = bangText('display-800', 't!', 0, 0, { size: 100, tracking: 0.02 }, { stem: 38, round: 0.5 });
  const ib = inkBox(ti.d);
  const s = 50 / (ib.y2 - ib.y1);
  const ox = 50 - ((ib.x1 + ib.x2) / 2) * s, oy = 52 - ((ib.y1 + ib.y2) / 2) * s;
  const icon = `<path fill="${C.veilchen}" d="${rrect(0, 0, 100, 100, 22)}"/>` +
    `<g transform="rotate(-6 50 50) translate(${r(ox)} ${r(oy)}) scale(${r(s * 1000) / 1000})">` +
    `<path d="${ti.d}" fill="${C.sonne}" stroke="${C.sonne}" stroke-width="${r(26 / s)}" stroke-linejoin="round"/>` +
    `<path d="${ti.d}" fill="${C.tinte}" stroke="${C.tinte}" stroke-width="${r(3 / s)}" stroke-linejoin="round"/></g>`;
  svg('04-sticker/tadaa-sticker-icon.svg', [0, 0, 100, 100], icon, 'tadaa! Sticker-Icon');
}

/* =====================================================================
   05 – RASTER: Swiss, präzise, rotes Quadrat
   ===================================================================== */
function c05() {
  const S = 200;
  const t = text('sans-500', 'tadaa', 0, 0, { size: S, tracking: -0.03 });
  const stemW = 27; // ~ Stammstärke Funnel Sans 500 @200
  const bx = t.end + 10;
  const bang = (ink, dot) => `<path fill="${ink}" d="${rect(bx, -140, stemW, 104)}"/><path fill="${dot}" d="${rect(bx, -stemW, stemW, stemW)}"/>`;
  const mark = (ink) => `<path fill="${ink}" d="${t.d}"/>` + bang(ink, C.paprika);
  const box = { x1: 6, y1: -140, x2: bx + stemW, y2: 3 };
  svg('05-raster/tadaa-raster.svg', pad(box, 20), mark(C.tinte), 'tadaa!');
  svg('05-raster/tadaa-raster-dunkel.svg', pad(box, 20), mark(C.kreide), 'tadaa!', C.tinte);
  const w = text('sans-400', 'webdesign', 0, 182, { size: S, tracking: -0.03 });
  const box2 = { x1: 6, y1: -140, x2: Math.max(inkBox(w.d).x2, bx + stemW), y2: inkBox(w.d).y2 };
  svg('05-raster/tadaa-raster-webdesign.svg', pad(box2, 20), mark(C.tinte) + `<path fill="${C.tinte}" fill-opacity=".5" d="${w.d}"/>`, 'tadaa! webdesign');
  svg('05-raster/tadaa-raster-webdesign-dunkel.svg', pad(box2, 20), mark(C.kreide) + `<path fill="${C.kreide}" fill-opacity=".55" d="${w.d}"/>`, 'tadaa! webdesign', C.tinte);
  // Icon: rotes Quadrat, weisses «!» auf 10er Raster
  const icon = `<path fill="${C.paprika}" d="M0 0h100v100H0Z"/><path fill="${C.weiss}" d="${rect(42, 16, 16, 46)}${rect(42, 68, 16, 16)}"/>`;
  svg('05-raster/tadaa-raster-icon.svg', [0, 0, 100, 100], icon, 'tadaa! Icon');
}

/* =====================================================================
   06 – SCHNITT: Stencil-Lettering, eigene Geometrie
   ===================================================================== */
function stencil() {
  // Koordinaten: Baseline y=0, x-Höhe y=-100, Stamm 34, Brücke (Schnitt) 7
  const g = 7, st = 34;
  const bowl = (x) => {
    const cut = 66 - g; // Schnittkante
    const dy1 = Math.sqrt(50 * 50 - (cut - 50) ** 2), dy2 = Math.sqrt(16 * 16 - Math.min(16, cut - 50) ** 2);
    // Aussenkreis r50 um (50,-50), Innenkreis r16
    return `M${r(x + cut)} ${r(-50 - dy1)}A50 50 0 1 0 ${r(x + cut)} ${r(-50 + dy1)}L${r(x + cut)} ${r(-50 + dy2)}` +
      (dy2 > 0 ? `A16 16 0 1 1 ${r(x + cut)} ${r(-50 - dy2)}` : '') + 'Z';
  };
  const parts = [];
  let x = 20;
  // t
  parts.push(rect(x, -142, st, 142));
  // t bleibt ganz (ohne Schnitt), damit es lesbar bleibt
  parts.push(rect(x - 18, -100, 18 + st + 30, 30));
  x += st + 30 + 16;
  const a = (x0) => bowl(x0) + rect(x0 + 66, -100, st, 100);
  const d = (x0) => bowl(x0) + rect(x0 + 66, -150, st, 150);
  parts.push(a(x)); x += 100 + 16;
  parts.push(d(x)); x += 100 + 16;
  parts.push(a(x)); x += 100 + 16;
  parts.push(a(x)); x += 100 + 20;
  const bangStem = rect(x, -150, st, 108);
  const bangDot = circle(x + st / 2, -st / 2, st / 2);
  return { d: parts.join('') + bangStem, dot: bangDot, w: x + st };
}
function c06() {
  const s = stencil();
  const mark = (ink, dot) => `<path fill="${ink}" d="${s.d}"/><path fill="${dot}" d="${s.dot}"/>`;
  const box = { x1: 2, y1: -150, x2: s.w, y2: 0 };
  svg('06-schnitt/tadaa-schnitt.svg', pad(box, 18), mark(C.tinte, C.veilchen), 'tadaa!');
  svg('06-schnitt/tadaa-schnitt-dunkel.svg', pad(box, 18), mark(C.kreide, C.sonne), 'tadaa!', C.tinte);
  // webdesign: gesperrt auf Wortmarkenbreite
  const w = text('sans-600', 'webdesign', 4, 96, { size: 88, tracking: 0.04 });
  const box2 = { x1: 4, y1: -150, x2: Math.max(s.w, inkBox(w.d).x2), y2: inkBox(w.d).y2 };
  svg('06-schnitt/tadaa-schnitt-webdesign.svg', pad(box2, 18), mark(C.tinte, C.veilchen) + `<path fill="${C.tinte}" d="${w.d}"/>`, 'tadaa! webdesign');
  svg('06-schnitt/tadaa-schnitt-webdesign-dunkel.svg', pad(box2, 18), mark(C.kreide, C.sonne) + `<path fill="${C.kreide}" d="${w.d}"/>`, 'tadaa! webdesign', C.tinte);
  // Icon: Stencil-«t!» im Tinte-Quadrat
  const st = 34, g = 7;
  const tI = rect(18, -142, st, 142) + rect(0, -100, 18 + st + 30, 30);
  const bI = rect(103, -150, st, 108);
  const sc = 0.44, iw = 137, ih = 150;
  const ox = 50 - (iw * sc) / 2, oy = 50 + (ih * sc) / 2;
  const ic = `<path fill="${C.tinte}" d="${rrect(0, 0, 100, 100, 18)}"/>` +
    `<g transform="translate(${r(ox)} ${r(oy)}) scale(${sc})"><path fill="${C.kreide}" d="${tI}${bI}"/><path fill="${C.sonne}" d="${circle(120, -17, 17)}"/></g>`;
  svg('06-schnitt/tadaa-schnitt-icon.svg', [0, 0, 100, 100], ic, 'tadaa! Icon');
}
c01(); c02(); c03(); c04(); c05(); c06();
console.log('ok');

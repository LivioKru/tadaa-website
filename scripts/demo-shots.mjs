/**
 * Generates portfolio images from the live example pages.
 *   1. npm run dev   (or preview) in another terminal
 *   2. npm run shots           (BASE_URL defaults to http://localhost:4321)
 * Uses headless Google Chrome via the DevTools protocol (CHROME_PATH to override).
 * Pages are captured with prefers-reduced-motion so every section is in its final state.
 * Output: public/work/<slug>-desktop.webp | -mobile.webp | -tile.webp
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import sharp from 'sharp';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const BASE = process.env.BASE_URL ?? 'http://localhost:4321';
const CHROME = process.env.CHROME_PATH ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const OUT = path.join(ROOT, 'public/work');
const PROFILE = fs.mkdtempSync(path.join(os.tmpdir(), 'tadaa-chrome-'));
const PORT = 9444;
fs.mkdirSync(OUT, { recursive: true });

const src = fs.readFileSync(path.join(ROOT, 'src/data/demos.ts'), 'utf8');
const entries = [...src.matchAll(/slug: '([^']+)',\s*href: '([^']+)'/g)].map((m) => ({ slug: m[1], href: m[2] }));

const chrome = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${PORT}`, '--hide-scrollbars', '--no-first-run', `--user-data-dir=${PROFILE}`, 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let targets = [];
for (let i = 0; i < 60 && !targets.length; i++) {
  try { targets = (await (await fetch(`http://127.0.0.1:${PORT}/json`)).json()).filter((t) => t.type === 'page'); } catch { await sleep(150); }
}
const ws = new WebSocket(targets[0].webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener('open', r));
let id = 0;
const pending = new Map();
ws.addEventListener('message', (e) => { const m = JSON.parse(e.data); pending.get(m.id)?.(m.result); pending.delete(m.id); });
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });

async function capture(url, width, height, scale, full) {
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: scale, mobile: width < 600 });
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  await send('Page.navigate', { url });
  await sleep(2500);
  // load lazy images, then return to top
  const h = (await send('Runtime.evaluate', { expression: 'document.documentElement.scrollHeight', returnByValue: true })).result.value;
  for (let y = 0; y < h; y += height) { await send('Runtime.evaluate', { expression: `scrollTo(0, ${y})` }); await sleep(120); }
  await send('Runtime.evaluate', { expression: 'scrollTo(0, 0)' });
  await sleep(800);
  const clip = full ? { x: 0, y: 0, width, height: Math.min(h, 3600), scale: 1 } : undefined;
  const shot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: !!full, ...(clip && { clip }) });
  return Buffer.from(shot.data, 'base64');
}

for (const { slug, href } of entries) {
  const url = `${BASE}${href}?shot=1`;
  const desktop = await capture(url, 1440, 900, 1, true);
  const mobile = await capture(url, 390, 844, 2, false);
  await sharp(desktop).resize({ width: 960 }).webp({ quality: 80 }).toFile(path.join(OUT, `${slug}-desktop.webp`));
  await sharp(desktop).extract({ left: 0, top: 0, width: 1440, height: 1080 }).resize({ width: 640 }).webp({ quality: 80 }).toFile(path.join(OUT, `${slug}-tile.webp`));
  await sharp(mobile).resize({ width: 390 }).webp({ quality: 82 }).toFile(path.join(OUT, `${slug}-mobile.webp`));
  console.log('✓', slug);
}
ws.close();
chrome.kill();
fs.rmSync(PROFILE, { recursive: true, force: true });

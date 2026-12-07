/**
 * Cloudflare Pages Function: POST /api/anfrage – receives an order request.
 * Accepts JSON (multi-step form with JS) and urlencoded posts (no-JS fallback).
 * Security: same-origin check, body size limit, honeypot, minimum fill time,
 * per-IP rate limit (KV, if bound), strict schema validation.
 */
import { orderSchema, formDataToInput, fieldErrors } from '../../src/lib/order-schema';
import { deliverInquiry, newInquiryId, priceFor, type DeliveryEnv } from '../../src/lib/inquiries';

interface Env extends DeliveryEnv {}
type Ctx = { request: Request; env: Env };

const MAX_BYTES = 20_000;
const MIN_FILL_MS = 4_000;
const WINDOW_S = 600;
const MAX_PER_WINDOW = 5;

const json = (status: number, data: unknown) =>
  new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
const htmlError = (status: number, title: string, items: string[] = []) =>
  new Response(
    `<!doctype html><html lang="de-CH"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${esc(title)} | tadaa!</title>
<body style="font-family:system-ui,sans-serif;max-width:40rem;margin:4rem auto;padding:0 1rem;line-height:1.5">
<h1>${esc(title)}</h1>${items.length ? `<ul>${items.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>` : ''}
<p><a href="/bestellen">Zurück zum Formular</a> (mit der Zurück-Taste deines Browsers bleiben deine Eingaben meist erhalten).</p></body></html>`,
    { status, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } },
  );

async function rateLimited(env: Env, ip: string): Promise<boolean> {
  if (!env.INQUIRIES) return false;
  const key = `rl:${ip}`;
  const n = Number((await env.INQUIRIES.get(key)) ?? 0) + 1;
  await env.INQUIRIES.put(key, String(n), { expirationTtl: WINDOW_S });
  return n > MAX_PER_WINDOW;
}

export const onRequestPost = async ({ request, env }: Ctx): Promise<Response> => {
  const url = new URL(request.url);
  const isJson = (request.headers.get('content-type') ?? '').includes('application/json');
  const fail = (status: number, message: string, errors?: Record<string, string>) =>
    isJson ? json(status, { ok: false, message, errors }) : htmlError(status, message, errors ? Object.values(errors) : []);
  const redirect = (path: string) => new Response(null, { status: 303, headers: { Location: new URL(path, url).toString() } });

  const origin = request.headers.get('origin');
  if (origin && origin !== url.origin) return fail(403, 'Diese Anfrage kam nicht von unserer Website.');
  if (Number(request.headers.get('content-length') ?? 0) > MAX_BYTES) return fail(413, 'Die Anfrage ist zu gross.');

  const ip = request.headers.get('cf-connecting-ip') ?? 'unknown';
  try {
    if (await rateLimited(env, ip)) return fail(429, 'Zu viele Anfragen in kurzer Zeit. Bitte versuch es in ein paar Minuten nochmals.');
  } catch { /* rate limiting must never block a real request */ }

  let raw: Record<string, unknown>;
  try {
    const text = await request.text();
    if (text.length > MAX_BYTES) return fail(413, 'Die Anfrage ist zu gross.');
    raw = isJson ? JSON.parse(text) : formDataToInput(new URLSearchParams(text));
  } catch {
    return fail(400, 'Die Anfrage konnte nicht gelesen werden.');
  }

  // Bot traps: honeypot must stay empty; form must not be submitted instantly.
  const started = Number(raw._t);
  const isBot = (typeof raw._hp === 'string' && raw._hp.length > 0) || (Number.isFinite(started) && Date.now() - started < MIN_FILL_MS);
  delete raw._hp;
  delete raw._t;
  if (isBot) return isJson ? json(200, { ok: true, id: 'TD-0' }) : redirect('/bestellen/danke');

  const parsed = orderSchema.safeParse(raw);
  if (!parsed.success) return fail(422, 'Bitte prüfe deine Angaben.', fieldErrors(parsed.error));

  const id = newInquiryId();
  try {
    await deliverInquiry(
      { id, receivedAt: new Date().toISOString(), order: parsed.data, pricing: priceFor(parsed.data), meta: { userAgent: request.headers.get('user-agent') } },
      env,
    );
  } catch (err) {
    console.error('[tadaa] delivery failed', err);
    return fail(503, 'Deine Anfrage konnte gerade nicht übermittelt werden. Bitte versuch es später nochmals.');
  }
  return isJson ? json(200, { ok: true, id }) : redirect(`/bestellen/danke?id=${id}`);
};

export const onRequest = async (): Promise<Response> => json(405, { ok: false, message: 'Method not allowed' });

/**
 * Cloudflare Pages Function for tadaa! OS (private sync, bearer token).
 *   GET    /api/os/anfragen          → all stored inquiries not yet synced
 *   DELETE /api/os/anfragen?id=TD-…  → remove one after tadaa! OS saved it locally
 * Requires the secret OS_SYNC_TOKEN (Cloudflare dashboard → Settings → Variables, encrypted).
 */
import { INQUIRY_PREFIX, type KVLike } from '../../../src/lib/inquiries';

interface Env { INQUIRIES?: KVLike; OS_SYNC_TOKEN?: string }
type Ctx = { request: Request; env: Env };

const json = (status: number, data: unknown) =>
  new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' } });

function authorized(request: Request, token?: string): boolean {
  if (!token || token.length < 32) return false; // refuse weak or missing configuration
  const given = (request.headers.get('authorization') ?? '').replace(/^Bearer\s+/i, '');
  if (given.length !== token.length) return false;
  let diff = 0;
  for (let i = 0; i < token.length; i++) diff |= token.charCodeAt(i) ^ given.charCodeAt(i);
  return diff === 0;
}

export const onRequest = async ({ request, env }: Ctx): Promise<Response> => {
  if (!authorized(request, env.OS_SYNC_TOKEN)) return json(401, { ok: false });
  if (!env.INQUIRIES) return json(503, { ok: false, message: 'INQUIRIES KV not bound' });
  const kv = env.INQUIRIES;

  if (request.method === 'GET') {
    const items: unknown[] = [];
    let cursor: string | undefined;
    do {
      const page = await kv.list({ prefix: INQUIRY_PREFIX, cursor });
      for (const k of page.keys) {
        const v = await kv.get(k.name);
        if (v) items.push(JSON.parse(v));
      }
      cursor = page.list_complete ? undefined : page.cursor;
    } while (cursor);
    return json(200, { ok: true, items });
  }

  if (request.method === 'DELETE') {
    const id = new URL(request.url).searchParams.get('id') ?? '';
    if (!/^TD-\d{6}-[0-9A-F]{6}$/.test(id)) return json(400, { ok: false });
    await kv.delete(INQUIRY_PREFIX + id);
    return json(200, { ok: true });
  }
  return json(405, { ok: false });
};

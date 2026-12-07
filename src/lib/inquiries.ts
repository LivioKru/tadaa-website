/**
 * Order requests: ids, pricing and delivery. Runtime-agnostic (Web Crypto + fetch),
 * so the same code runs in the Cloudflare Pages Function and in tests.
 *
 * Delivery (both optional, at least one must be configured in production):
 *  - store: Cloudflare KV namespace bound as INQUIRIES → tadaa! OS pulls from /api/os/anfragen
 *  - INQUIRY_WEBHOOK_URL → POST JSON, HMAC-SHA256 signed with INQUIRY_WEBHOOK_SECRET (X-Tadaa-Signature)
 */
import type { Order } from './order-schema';
import { packages, care } from '../data/packages';

export interface StoredInquiry {
  id: string;
  receivedAt: string;
  order: Order;
  pricing: { oneTimeChf: number; monthlyChf: number; note: string };
  meta: { userAgent: string | null };
}

export interface KVLike {
  get(key: string): Promise<string | null>;
  put(key: string, value: string, opts?: { expirationTtl?: number }): Promise<void>;
  delete(key: string): Promise<void>;
  list(opts: { prefix: string; cursor?: string }): Promise<{ keys: { name: string }[]; list_complete: boolean; cursor?: string }>;
}

export interface DeliveryEnv {
  INQUIRIES?: KVLike;
  INQUIRY_WEBHOOK_URL?: string;
  INQUIRY_WEBHOOK_SECRET?: string;
}

const hex = (buf: ArrayBuffer) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');

export function newInquiryId(now = new Date()): string {
  const d = now.toISOString().slice(2, 10).replace(/-/g, '');
  const rnd = crypto.getRandomValues(new Uint8Array(3));
  return `TD-${d}-${hex(rnd.buffer).toUpperCase()}`;
}

export function priceFor(order: Order) {
  return {
    oneTimeChf: packages[order.paket].price,
    monthlyChf: order.care === 'ja' ? care.price : 0,
    note: 'Zzgl. Domainkosten, separat ausgewiesen. Unverbindliche Anfrage, noch keine Zahlung.',
  };
}

export async function sign(secret: string, body: string): Promise<string> {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return hex(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(body)));
}

export const INQUIRY_PREFIX = 'inq:';

/** Throws if no delivery channel is configured or every configured channel failed. */
export async function deliverInquiry(inquiry: StoredInquiry, env: DeliveryEnv): Promise<void> {
  const body = JSON.stringify(inquiry);
  let delivered = false;
  const errors: string[] = [];

  if (env.INQUIRIES) {
    try {
      await env.INQUIRIES.put(INQUIRY_PREFIX + inquiry.id, body);
      delivered = true;
    } catch (e) { errors.push(`kv: ${(e as Error).message}`); }
  }
  if (env.INQUIRY_WEBHOOK_URL) {
    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (env.INQUIRY_WEBHOOK_SECRET) headers['X-Tadaa-Signature'] = await sign(env.INQUIRY_WEBHOOK_SECRET, body);
      const res = await fetch(env.INQUIRY_WEBHOOK_URL, { method: 'POST', headers, body, signal: AbortSignal.timeout(8000) });
      if (!res.ok) throw new Error(`status ${res.status}`);
      delivered = true;
    } catch (e) { errors.push(`webhook: ${(e as Error).message}`); }
  }
  if (!delivered) throw new Error(errors.length ? errors.join('; ') : 'no delivery channel configured (INQUIRIES KV or INQUIRY_WEBHOOK_URL)');
}

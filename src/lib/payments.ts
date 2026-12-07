/**
 * Payment integration seam.
 *
 * Status: NOT ACTIVE. tadaa! currently takes *requests* (Anfragen), not payments.
 * No payment is simulated anywhere. To go live with online payment:
 *   1. Pick a provider (Stripe Checkout supports cards + TWINT for CHF accounts;
 *      alternatively a Swiss PSP such as Datatrans / Payrexx / Wallee for TWINT).
 *   2. Implement `PaymentProvider` below in src/lib/payments/<provider>.ts.
 *   3. Return it from getPaymentProvider() based on PAYMENT_PROVIDER.
 *   4. In /api/anfrage, after a confirmed order, call createCheckout() and
 *      return the redirect URL; add a webhook route to mark orders as paid.
 * See docs/INTEGRATIONS.md.
 */
import type { Order } from './order-schema';

export interface CheckoutLineItem {
  name: string;
  amountChf: number; // in CHF, integer francs
  recurring?: 'month';
}

export interface CheckoutSession {
  url: string;
  providerRef: string;
}

export interface PaymentProvider {
  id: 'stripe' | 'twint' | 'datatrans' | 'payrexx';
  createCheckout(input: { orderId: string; order: Order; items: CheckoutLineItem[]; successUrl: string; cancelUrl: string }): Promise<CheckoutSession>;
  verifyWebhook(request: Request): Promise<{ orderId: string; status: 'paid' | 'failed' } | null>;
}

/** Returns the configured provider, or null while payments are not set up. */
export function getPaymentProvider(): PaymentProvider | null {
  const id = import.meta.env.PAYMENT_PROVIDER ?? 'none';
  if (id === 'none') return null;
  // Intentionally no fallback/mock: misconfiguration must be visible.
  throw new Error(`PAYMENT_PROVIDER="${id}" is set, but no implementation exists yet. See docs/INTEGRATIONS.md.`);
}

/** Line items an order would be charged with (used later by the checkout). */
export function lineItemsFor(order: Order, prices: { one: number; plus: number; care: number }): CheckoutLineItem[] {
  const items: CheckoutLineItem[] = [
    { name: order.paket === 'plus' ? 'tadaa! plus' : 'tadaa! one', amountChf: prices[order.paket] },
  ];
  if (order.care === 'ja') items.push({ name: 'tadaa! care', amountChf: prices.care, recurring: 'month' });
  return items;
}

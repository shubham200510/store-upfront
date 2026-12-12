import { guest } from '@/data/query';
import { publicCatalog } from '@/data/supabase';

export type Ticket = { shop: string; order: string; key: string; attempt?: string };
type Checkout = (options: { mode: 'production' | 'sandbox' }) => {
  checkout: (params: { paymentSessionId: string; redirectTarget: '_self' }) => Promise<unknown>;
};
const storage = (shop: string) => 'su:payment:' + shop;
export function remember(ticket: Ticket) {
  try {
    sessionStorage.setItem(storage(ticket.shop), JSON.stringify({ ...ticket, at: Date.now() }));
  } catch {
    throw Error('Allow session storage before paying. Your order is saved.');
  }
}
export function recover(shop: string): Ticket | undefined {
  try {
    const data = JSON.parse(sessionStorage.getItem(storage(shop)) ?? 'null');
    if (
      data?.shop === shop &&
      typeof data.key === 'string' &&
      typeof data.order === 'string' &&
      Date.now() - data.at < 86400000
    )
      return data;
  } catch {
    /* A fresh tab has no saved payment. */
  }
}
export function forget(ticket: Ticket) {
  try {
    if (recover(ticket.shop)?.order === ticket.order) sessionStorage.removeItem(storage(ticket.shop));
    if (ticket.attempt && /^storeupfront-checkout:[a-f0-9]{64}$/.test(ticket.attempt)) {
      const saved = JSON.parse(sessionStorage.getItem(ticket.attempt) ?? 'null');
      if (saved?.id === ticket.key) sessionStorage.removeItem(ticket.attempt);
    }
  } catch {
    /* Private mode */
  }
}
let sdk: Promise<Checkout> | undefined;
function loadCheckout() {
  if (!sdk)
    sdk = new Promise<Checkout>((resolve, reject) => {
      const el = document.createElement('script');
      el.src = 'https://sdk.cashfree.com/js/v3/cashfree.js';
      el.async = true;
      const fail = () => {
        clearTimeout(timer);
        sdk = undefined;
        el.remove();
        reject(Error('Could not open UPI. Check your connection.'));
      };
      const timer = setTimeout(fail, 12000);
      el.onerror = fail;
      el.onload = () => {
        clearTimeout(timer);
        const gateway = (window as Window & { Cashfree?: Checkout }).Cashfree;
        if (!gateway) return fail();
        resolve(gateway);
      };
      document.head.appendChild(el);
    });
  return sdk;
}
export async function gateway(ticket: Ticket, action: 'start' | 'check') {
  if (!publicCatalog) throw Error('Checkout is unavailable.');
  const { data, error } = await publicCatalog.functions.invoke('upi-checkout', {
    body: { order: ticket.order, key: ticket.key, action },
    signal: AbortSignal.timeout(18000),
  });
  if (error) throw Error('Unable to verify UPI right now. If money was debited, do not pay again.');
  if (action === 'check' || data?.paid === true) return;
  if (typeof data?.session !== 'string' || !['production', 'sandbox'].includes(data.mode))
    throw Error('UPI is unavailable.');
  const init = await loadCheckout();
  await init({ mode: data.mode }).checkout({ paymentSessionId: data.session, redirectTarget: '_self' });
}

export function paymentProgress({ shop, order, key }: Ticket) {
  return guest().rpc('checkout_progress', { p_shop: shop, p_order: order, p_key: key })
    .abortSignal(AbortSignal.timeout(8000));
}

export function checkoutReceipt({ shop, order, key }: Ticket) {
  return guest().rpc('checkout_receipt', { p_shop: shop, p_order: order, p_key: key });
}

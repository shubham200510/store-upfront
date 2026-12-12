import type { Ticket } from '@/data/instantPayment';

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

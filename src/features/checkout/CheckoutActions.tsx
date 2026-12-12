import {useOnline} from '@/shared/hooks/useOnline';
import { OrderAgreement } from '@/features/legal/PolicyLinks';
import { useRef, useState } from 'react';
import { PaymentStatus } from './PaymentStatus';
import { remember } from './paymentSession';
import { gateway, type Ticket } from '@/data/instantPayment';
import { submitWhatsappOrder, markWhatsappOpened } from '@/data/orders';
import { upiLink } from '@/features/checkout/upi';
import type { Business, CreateWhatsappOrderPayload, CreateWhatsappOrderResult } from '@/types/business';

type Mode = 'later' | 'upi';
type Saved = {
  problem?: string;
  ticket?: Ticket;
  order: CreateWhatsappOrderResult;
  whatsapp: string;
  upi?: string;
};
export function useCheckout() {
  const [saved, setSaved] = useState<Saved>();
  const attempt = useRef<{ key: string; id: string; shop: string } | undefined>(undefined);
  async function place(payload: Omit<CreateWhatsappOrderPayload, 'request_id'>, mode: Mode) {
    const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(JSON.stringify(payload)));
    const key =
      'storeupfront-checkout:' +
      Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('');
    if (attempt.current?.key !== key) {
      let id = crypto.randomUUID();
      try {
        const previous = JSON.parse(sessionStorage.getItem(key) ?? 'null');
        if (previous && /^[0-9a-f-]{36}$/.test(previous.id) && previous.until > Date.now()) id = previous.id;
        sessionStorage.setItem(key, JSON.stringify({ id, until: Date.now() + 30 * 60 * 1000 }));
      } catch {
        /* The in-memory request remains stable when browser storage is disabled. */
      }
      attempt.current = { key, id, shop: payload.business_id };
    }
    if(!navigator.onLine)throw new Error('Reconnect before placing your order.');
    const order=await submitWhatsappOrder({ ...payload, request_id: attempt.current.id }, mode);
    window.dispatchEvent(new Event('order-saved:'+payload.business_id));
    return order;
  }
  function finish(order: CreateWhatsappOrderResult, whatsapp: string) {
    if (order.gateway && attempt.current) {
      const ticket = {
        shop: attempt.current.shop,
        order: order.order_id,
        key: attempt.current.id,
        attempt: attempt.current.key,
      };
      setSaved({ order, whatsapp, ticket });
      if (!order.received_at) {
        const failed = (error: unknown) =>
          setSaved((row) =>
            row?.ticket === ticket
              ? { ...row, problem: error instanceof Error ? error.message : 'Unable to open UPI. Please retry.' }
              : row,
          );
        try {
          remember(ticket);
          void gateway(ticket, 'start').catch(failed);
        } catch (error) {
          failed(error);
        }
      }
      return;
    }
    const upi =
      !order.received_at && order.payee_vpa
        ? upiLink(order.payee_vpa, order.payee_name!, order.payee_mcc!, order.order_id, order.grand_total)
        : undefined;
    setSaved({ order, whatsapp, upi });
    if (upi) {
      try {
        window.location.assign(upi);
      } catch {
        /* The saved order includes a payment link. */
      }
    }
  }
  return {
    saved,
    place,
    finish,
    reset: () => {
      setSaved(undefined);
      try {
        if (attempt.current) sessionStorage.removeItem(attempt.current.key);
      } catch {
        /* Private browsing. */
      }
      attempt.current = undefined;
    },
  };
}
export function CheckoutActions({
  business,
  busy,
  payable,
  saved,
  submit,
  reset,
  onWhatsapp,
}: {
  business: Pick<Business, 'upi_vpa' | 'upi_mcc' | 'accepting_orders' | 'instant_upi' | 'auto_accept'>;
  busy: boolean;
  payable: boolean;
  saved?: Saved;
  submit: (mode: Mode) => Promise<void>;
  reset: () => void;
  onWhatsapp: () => void;
}) {
  const online=useOnline();
  if (saved?.ticket)
    return (
      <PaymentStatus
        ticket={saved.ticket}
        problem={saved.problem}
        dismiss={reset}
        initial={{
          number: saved.order.order_number,
          total: saved.order.grand_total,
          status: saved.order.status ?? 'pending_whatsapp',
          paid: !!saved.order.received_at,
          gateway: true,
        }}
      />
    );
  if (saved)
    return (
      <div className="space-y-2 rounded-lg border bg-white p-3 text-sm text-stone-900" role="status">
        <strong>
          {saved.order.status === 'confirmed' ? 'Order confirmed' : 'Order placed'} · {saved.order.order_number}
        </strong>
        <p>Order total ₹{saved.order.grand_total.toFixed(2)}</p>
        {saved.order.received_at && <p>UPI payment confirmed by the shop.</p>}
        {saved.upi && (
          <>
            <p>
              Pay {saved.order.payee_name} at {saved.order.payee_vpa}. The shop confirms receipt after checking its
              bank.
            </p>
            <a className="block font-bold underline" href={saved.upi}>
              Open UPI app
            </a>
          </>
        )}
        {saved.order.status !== 'confirmed' && (
          <a
            className="block underline"
            href={saved.whatsapp}
            onClick={() => {
              onWhatsapp();
              void markWhatsappOpened(saved.order.order_id);
            }}
          >
            Send order details on WhatsApp
          </a>
        )}
        <button type="button" onClick={reset} className="underline">
          Start another order
        </button>
      </div>
    );
  if (!online)return <p role="status">Offline · Your bag is a draft. Reconnect to confirm prices and order.</p>;
  if (business.accepting_orders === false) return <p role="status">This shop has paused orders.</p>;
  return (
    <div className="grid gap-2">
      <OrderAgreement/>
      <button
        type="button"
        disabled={busy}
        className="min-h-11 rounded-lg border bg-white p-2 font-semibold text-stone-900"
        onClick={() => void submit('later')}
      >
        {busy ? 'Placing order…' : 'Place order · pay later'}
      </button>
      {(business.instant_upi || (business.upi_vpa && business.upi_mcc)) && payable && (
        <button
          type="button"
          disabled={busy}
          className="min-h-11 rounded-lg bg-emerald-800 p-2 font-semibold text-white"
          onClick={() => void submit('upi')}
        >
          {business.instant_upi ? 'Pay by UPI · auto-confirm' : 'Place order & pay by UPI'}
        </button>
      )}
    </div>
  );
}

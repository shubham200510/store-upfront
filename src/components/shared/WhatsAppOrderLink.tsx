import { useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { isDemoMode, supabase } from '@/lib/supabase';
import type { StorefrontCart, TrackEventFn } from '@/types/template';

interface Props {
  href: string;
  cart: StorefrontCart;
  className: string;
  onTrackEvent: TrackEventFn;
  children: ReactNode;
}

export function WhatsAppOrderLink({ href, cart, className, onTrackEvent, children }: Props) {
  const { items, changes, acceptChanges, catalogUnavailable, refreshCatalog } = cart;
  const pending = useRef(false);
  const requestIds = useRef(new Map<string, string>());
  const [busy, setBusy] = useState(false);
  const [receipt, setReceipt] = useState<{ basket: string; id: string }>();
  const [failure, setFailure] = useState<{ basket: string; message: string; retry?: boolean }>();
  const businessId = items[0]?.item.business_id;
  const lines = items.map(({ item, selectedVariant, quantity, unitPrice }) => ({
    item_id: item.id,
    variant_id: selectedVariant?.id ?? null,
    quantity,
    expected_price: unitPrice,
  }));
  const basket = JSON.stringify([businessId, lines]);
  const saved = receipt?.basket === basket ? receipt.id : null;

  const retry = failure?.basket === basket && failure.retry;
  const needsReview = changes.length > 0;

  async function submit() {
    if (pending.current || catalogUnavailable || (needsReview && !retry)) return;
    if (!supabase || !businessId) {
      setFailure({ basket, message: 'Ordering is temporarily unavailable.' });
      return;
    }
    pending.current = true;
    setBusy(true);
    setFailure(undefined);
    try {
      const id = requestIds.current.get(basket) ?? crypto.randomUUID();
      requestIds.current.set(basket, id);
      const { data, error } = await supabase.rpc('submit_store_order', {
        p_business_id: businessId, p_request_id: id, p_lines: lines,
      });
      if (error || !data) {
        const changed = error?.code === 'P0001';
        setFailure({ basket, message: changed ? error.message : 'Could not confirm your order was saved. Retry this request.', retry: !changed });
        if (changed) refreshCatalog();
        return;
      }
      setReceipt({ basket, id: data });
    } catch {
      setFailure({ basket, message: 'Could not confirm your order was saved. Retry this request.', retry: true });
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }

  if (items.length === 0 || isDemoMode || saved) {
    const destination = new URL(href);
    if (saved) destination.searchParams.set('text', `${destination.searchParams.get('text') ?? ''}\nOrder reference: ${saved}`);
    return (
      <>
        {saved && <p role="status" className="text-sm">Order saved. Send it to the store on WhatsApp to confirm.</p>}
        <a href={destination.href} target="_blank" rel="noopener noreferrer"
          onClick={() => onTrackEvent('whatsapp_click')} className={className}>{children}</a>
      </>
    );
  }

  return (
    <>
      {needsReview && <div role="status" className="space-y-2 text-sm">
        <p>Review the changes to your cart.</p>
        <ul className="list-disc pl-5">{changes.map((change, index) => <li key={index}>{change}</li>)}</ul>
        {!retry && <button type="button" disabled={busy || catalogUnavailable} onClick={acceptChanges} className={className}>Update cart</button>}
      </div>}
      {catalogUnavailable && <p role="status" className="text-sm">
        Ordering will resume when current prices and stock are available.{' '}
        <button type="button" className="underline" onClick={refreshCatalog}>Retry catalog</button>
      </p>}
      {(!needsReview || retry) && <button type="button" disabled={busy || catalogUnavailable} onClick={() => void submit()} className={className}>
        {busy ? 'Saving order…' : retry ? 'Retry order' : 'Save order'}
      </button>}
      {failure?.basket === basket && <p role="alert" className="text-sm">{failure.message}</p>}
    </>
  );
}

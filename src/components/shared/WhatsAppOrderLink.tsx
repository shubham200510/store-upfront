import { useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { isDemoMode, supabase } from '@/lib/supabase';
import type { CartItem, TrackEventFn } from '@/types/template';

interface Props {
  href: string;
  items: readonly CartItem[];
  className: string;
  onTrackEvent: TrackEventFn;
  children: ReactNode;
}

export function WhatsAppOrderLink({ href, items, className, onTrackEvent, children }: Props) {
  const pending = useRef(false);
  const requestIds = useRef(new Map<string, string>());
  const [busy, setBusy] = useState(false);
  const [receipt, setReceipt] = useState<{ basket: string; id: string }>();
  const [failure, setFailure] = useState<{ basket: string; message: string }>();
  const businessId = items[0]?.item.business_id;
  const lines = items.map(({ item, selectedVariant, quantity, unitPrice }) => ({
    item_id: item.id,
    variant_id: selectedVariant?.id ?? null,
    quantity,
    expected_price: unitPrice,
  }));
  const basket = JSON.stringify([businessId, lines]);
  const saved = receipt?.basket === basket ? receipt.id : null;

  async function submit() {
    if (pending.current) return;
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
        setFailure({ basket, message: error?.code === 'P0001' ? error.message : 'Could not save your order. Please retry.' });
        return;
      }
      setReceipt({ basket, id: data });
    } catch {
      setFailure({ basket, message: 'Could not save your order. Please retry.' });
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
      <button type="button" disabled={busy} onClick={() => void submit()} className={className}>
        {busy ? 'Saving order…' : 'Save order'}
      </button>
      {failure?.basket === basket && <p role="alert" className="text-sm">{failure.message}</p>}
    </>
  );
}

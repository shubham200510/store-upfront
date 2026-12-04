import { WhatsAppOrderLink } from '@/components/shared/WhatsAppOrderLink';
import { MessageCircle } from 'lucide-react';
import { useState } from 'react';
import { BottomSheet } from '@/components/animations/BottomSheet';
import { formatINR } from '@/lib/format';
import { buildWhatsAppOrderUrl, normalizeIndianPhone } from '@/lib/whatsapp';
import type { Business } from '@/types/business';
import type { TemplateProps } from '@/types/template';
import { BasketQuantity } from './GroceryItemRow';

interface GroceryCartDrawerProps extends Pick<TemplateProps, 'cart' | 'onTrackEvent'> {
  business: Pick<Business, 'name' | 'whatsapp_number'>;
  isOpen: boolean;
  onClose: () => void;
}

const modes = { delivery: 'Home Delivery', pickup: 'Store Pickup' } as const;
const fieldClass = 'mt-1 w-full rounded-sm border border-[#D2E0D4] bg-white px-3 py-2 text-base font-normal focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#166534]';

export function GroceryCartDrawer({ business, cart, onTrackEvent, isOpen, onClose }: GroceryCartDrawerProps) {
  const [mode, setMode] = useState<keyof typeof modes>('delivery');
  const [name, setName] = useState('');
  const [details, setDetails] = useState({ pickup: '', delivery: '' });
  const [note, setNote] = useState('');
  const phone = normalizeIndianPhone(business.whatsapp_number);
  const detailLabel = mode === 'delivery' ? 'House/Society Address' : 'Pickup Time';
  const detail = details[mode].trim();
  const orderUrl = cart.items.length > 0 && phone ? buildWhatsAppOrderUrl({
    businessName: business.name,
    phone,
    items: cart.items,
    customerName: name,
    note: [modes[mode], detail && `${detailLabel}: ${detail}`, note.trim() && `Grocery Note: ${note.trim()}`]
      .filter(Boolean).join('\n'),
  }) : null;

  return (
    <BottomSheet isOpen={isOpen} onClose={onClose} title="Your basket" footer={cart.items.length > 0 ? (
      <div className="space-y-3">
        <div className="flex justify-between gap-3 text-sm font-semibold"><span>Subtotal</span><span className="tabular-nums">{formatINR(cart.subtotal)}</span></div>
        {orderUrl ? <WhatsAppOrderLink href={orderUrl} items={cart.items} onTrackEvent={onTrackEvent}
          className="flex min-h-12 items-center justify-center gap-2 rounded-sm bg-[#166534] px-3 text-sm font-semibold text-white hover:bg-[#14532D] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2">
          <MessageCircle size={17} aria-hidden="true" /> Send Grocery Order on WhatsApp
        </WhatsAppOrderLink> : <p className="text-sm text-stone-600">WhatsApp ordering is unavailable.</p>}
      </div>
    ) : undefined}>
      {cart.items.length === 0 ? <p className="text-sm text-stone-600">Your basket is empty.</p> : (
        <>
          <ul aria-label="Items in your basket" className="divide-y divide-[#D2E0D4] border-b border-[#D2E0D4]">
            {cart.items.map(({ item, selectedVariant, unitPrice, quantity }) => {
              const label = selectedVariant ? `${item.name} (${selectedVariant.name})` : item.name;
              return (
                <li key={JSON.stringify([item.id, selectedVariant?.id])} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0 text-sm">
                    <p className="break-words font-semibold">{item.name}</p>
                    {selectedVariant && <p className="text-xs text-stone-600">{selectedVariant.name}</p>}
                    <p className="mt-1 font-medium tabular-nums">{formatINR(Math.round(unitPrice * 100) * quantity / 100)}</p>
                  </div>
                  <BasketQuantity label={label} quantity={quantity} canIncrease={item.in_stock}
                    onDecrease={() => cart.updateQuantity(item.id, quantity - 1, selectedVariant?.id)}
                    onIncrease={() => cart.updateQuantity(item.id, quantity + 1, selectedVariant?.id)} />
                </li>
              );
            })}
          </ul>
          <div className="space-y-3 pt-4 text-sm font-medium">
            <fieldset>
              <legend>Fulfillment</legend>
              <div className="mt-1 flex flex-wrap gap-2">
                {(['delivery', 'pickup'] as const).map((option) => (
                  <button type="button" key={option} aria-pressed={mode === option} onClick={() => setMode(option)}
                    className="min-h-11 rounded-full border border-[#A7C2AD] px-3 text-sm aria-pressed:bg-[#E8F3E8] aria-pressed:text-[#166534] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2">{modes[option]}</button>
                ))}
              </div>
            </fieldset>
            <label className="block">Customer Name<input type="text" autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} className={fieldClass} /></label>
            <label className="block">{detailLabel}<input type="text" value={details[mode]} onChange={(event) => {
              const value = event.target.value;
              setDetails((previous) => ({ ...previous, [mode]: value }));
            }} className={fieldClass} /></label>
            <label className="block">Grocery Note<textarea rows={2} placeholder="Optional" value={note} onChange={(event) => setNote(event.target.value)} className={fieldClass} /></label>
          </div>
        </>
      )}
    </BottomSheet>
  );
}

import { OrderAgreement } from '@/features/legal/PolicyLinks';
import { MessageCircle } from 'lucide-react';
import { useState } from 'react';
import { BottomSheet } from '@/shared/animations/BottomSheet';
import { formatINR } from '@/shared/lib/format';
import { buildWhatsAppOrderUrl, normalizeIndianPhone } from '@/shared/lib/whatsapp';
import type { Business } from '@/types/business';
import type { TemplateProps } from '@/types/template';
import { ElectronicsQuantity } from './ElectronicsProductCard';

interface ElectronicsInquiryDrawerProps extends Pick<TemplateProps, 'cart' | 'onTrackEvent'> {
  business: Pick<Business, 'name' | 'whatsapp_number'>;
  isOpen: boolean;
  onClose: () => void;
}

const preferences = ['Store Pickup', 'Home Delivery', 'EMI / Old Phone Exchange'] as const;
const field = 'mt-1 block min-h-11 w-full min-w-0 rounded-md border border-slate-300 bg-white px-3 py-2 text-base font-normal text-slate-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-700';

export function ElectronicsInquiryDrawer({ business, cart, onTrackEvent, isOpen, onClose }: ElectronicsInquiryDrawerProps) {
  const [preference, setPreference] = useState<(typeof preferences)[number]>(preferences[0]);
  const [name, setName] = useState('');
  const [note, setNote] = useState('');
  const phone = normalizeIndianPhone(business.whatsapp_number);
  const orderUrl = cart.items.length && phone ? buildWhatsAppOrderUrl({
    businessName: business.name,
    phone,
    items: cart.items,
    customerName: name,
    note: [
      'Please confirm the current deal and stock.',
      `Purchase Preference: ${preference}`,
      note.trim(),
    ].filter(Boolean).join('\n'),
  }) : null;

  return (
    <BottomSheet isOpen={isOpen} onClose={onClose} title="Your inquiry list" footer={cart.items.length > 0 ? (
      <div className="space-y-2">
        <p className="flex justify-between gap-3 text-sm font-semibold">
          <span>Subtotal</span><span className="tabular-nums">{formatINR(cart.subtotal)}</span>
        </p>
        <OrderAgreement request/>
        {orderUrl ? <a href={orderUrl} target="_blank" rel="noopener noreferrer" onClick={() => onTrackEvent('whatsapp_click')}
          className="flex min-h-12 items-center justify-center gap-2 rounded-lg bg-blue-700 px-3 text-sm font-semibold text-white hover:bg-blue-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2">
          <MessageCircle size={17} aria-hidden="true" /> Check Deal &amp; Stock on WhatsApp
        </a> : <p className="text-sm text-slate-600">WhatsApp inquiries are unavailable.</p>}
      </div>
    ) : undefined}>
      {cart.items.length === 0 ? <p className="text-sm text-slate-600">Your inquiry list is empty.</p> : (
        <>
          <ul aria-label="Products in your inquiry list" className="divide-y divide-slate-200 border-b border-slate-200">
            {cart.items.map(({ item, selectedVariant, unitPrice, quantity }) => {
              const label = selectedVariant ? `${item.name} (${selectedVariant.name})` : item.name;
              return (
                <li key={JSON.stringify([item.id, selectedVariant?.id])} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0 text-sm">
                    <p className="break-words font-semibold">{item.name}</p>
                    {selectedVariant && <p className="mt-0.5 text-xs text-slate-600">{selectedVariant.name}</p>}
                    <p className="mt-1 tabular-nums">{formatINR(Math.round(unitPrice * 100) * quantity / 100)}</p>
                  </div>
                  <ElectronicsQuantity label={label} quantity={quantity} canIncrease={item.in_stock}
                    onDecrease={() => cart.updateQuantity(item.id, quantity - 1, selectedVariant?.id)}
                    onIncrease={() => cart.updateQuantity(item.id, quantity + 1, selectedVariant?.id)} />
                </li>
              );
            })}
          </ul>
          <div className="space-y-3 pt-4 text-sm font-medium">
            <fieldset>
              <legend>Purchase Preference</legend>
              <div className="mt-1 flex flex-wrap gap-1.5">
                {preferences.map((option) => <button type="button" key={option} aria-pressed={preference === option} onClick={() => setPreference(option)}
                  className="min-h-11 rounded-full border border-slate-300 px-3 text-xs font-semibold aria-pressed:border-blue-700 aria-pressed:bg-blue-50 aria-pressed:text-blue-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1">{option}</button>)}
              </div>
            </fieldset>
            <label className="block">Customer Name
              <input className={field} type="text" autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} />
            </label>
            <label className="block">Note
              <textarea className={field} rows={2} placeholder="Optional" value={note} onChange={(event) => setNote(event.target.value)} />
            </label>
          </div>
        </>
      )}
    </BottomSheet>
  );
}

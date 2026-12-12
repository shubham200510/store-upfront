import { OrderAgreement } from '@/features/legal/PolicyLinks';
import { MessageCircle } from 'lucide-react';
import { useState } from 'react';
import { BottomSheet } from '@/shared/animations/BottomSheet';
import { formatINR } from '@/shared/lib/format';
import { buildWhatsAppOrderUrl, normalizeIndianPhone } from '@/shared/lib/whatsapp';
import type { Business } from '@/types/business';
import type { TemplateProps } from '@/types/template';
import { GarmentQuantity } from './GarmentCard';

interface ClothingBagDrawerProps extends Pick<TemplateProps, 'cart' | 'onTrackEvent'> {
  business: Pick<Business, 'name' | 'whatsapp_number'>;
  isOpen: boolean;
  onClose: () => void;
}

const modes = { tryOn: 'Reserve for Store Try-On', delivery: 'Home Delivery' } as const;
const fieldClass = 'mt-1 w-full rounded-sm border border-[#DED5CC] bg-white px-3 py-2 text-base font-normal focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#392A21]';

export function ClothingBagDrawer({ business, cart, onTrackEvent, isOpen, onClose }: ClothingBagDrawerProps) {
  const [mode, setMode] = useState<keyof typeof modes>('tryOn');
  const [name, setName] = useState('');
  const [details, setDetails] = useState({ tryOn: '', delivery: '' });
  const [note, setNote] = useState('');
  const phone = normalizeIndianPhone(business.whatsapp_number);
  const detailLabel = mode === 'tryOn' ? 'Preferred Visit Time' : 'Delivery Area';
  const detail = details[mode].trim();
  const orderUrl = cart.items.length > 0 && phone ? buildWhatsAppOrderUrl({
    businessName: business.name,
    phone,
    items: cart.items,
    customerName: name,
    note: [modes[mode], detail && `${detailLabel}: ${detail}`, note.trim() && `Sizing/Alteration Note: ${note.trim()}`]
      .filter(Boolean).join('\n'),
  }) : null;

  return (
    <BottomSheet isOpen={isOpen} onClose={onClose} title="Your bag" footer={cart.items.length > 0 ? (
      <div className="space-y-3">
        <div className="flex justify-between gap-3 text-sm font-semibold"><span>Subtotal</span><span className="tabular-nums">{formatINR(cart.subtotal)}</span></div>
        <OrderAgreement/>
        {orderUrl ? <a href={orderUrl} target="_blank" rel="noopener noreferrer" onClick={() => onTrackEvent('whatsapp_click')}
          className="flex min-h-12 items-center justify-center gap-2 rounded-sm bg-[#392A21] px-3 text-sm font-semibold text-white hover:bg-[#593D2F] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2">
          <MessageCircle size={17} aria-hidden="true" /> Send Order / Reserve on WhatsApp
        </a> : <p className="text-sm text-stone-600">WhatsApp ordering is unavailable.</p>}
      </div>
    ) : undefined}>
      {cart.items.length === 0 ? <p className="text-sm text-stone-600">Your bag is empty.</p> : (
        <>
          <ul aria-label="Items in your bag" className="divide-y divide-[#DED5CC] border-b border-[#DED5CC]">
            {cart.items.map(({ item, selectedVariant, unitPrice, quantity }) => {
              const label = selectedVariant ? `${item.name} (${selectedVariant.name})` : item.name;
              return (
                <li key={JSON.stringify([item.id, selectedVariant?.id])} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0 text-sm">
                    <p className="break-words font-semibold">{item.name}</p>
                    {selectedVariant && <p className="text-xs text-stone-600">{selectedVariant.name}</p>}
                    <p className="mt-1 font-medium tabular-nums">{formatINR(Math.round(unitPrice * 100) * quantity / 100)}</p>
                  </div>
                  <GarmentQuantity label={label} quantity={quantity} canIncrease={item.in_stock}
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
                {(['tryOn', 'delivery'] as const).map((option) => (
                  <button type="button" key={option} aria-pressed={mode === option} onClick={() => setMode(option)}
                    className="min-h-11 rounded-full border border-[#B9A697] px-3 text-sm aria-pressed:bg-[#F1E7DD] aria-pressed:text-[#392A21] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2">{modes[option]}</button>
                ))}
              </div>
            </fieldset>
            <label className="block">Customer Name<input type="text" autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} className={fieldClass} /></label>
            <label className="block">{detailLabel}<input type="text" value={details[mode]} onChange={(event) => {
              const value = event.target.value;
              setDetails((previous) => ({ ...previous, [mode]: value }));
            }} className={fieldClass} /></label>
            <label className="block">Sizing/Alteration Note<textarea rows={2} placeholder="Optional" value={note} onChange={(event) => setNote(event.target.value)} className={fieldClass} /></label>
          </div>
        </>
      )}
    </BottomSheet>
  );
}

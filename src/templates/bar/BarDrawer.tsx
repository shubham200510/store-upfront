import { OrderAgreement } from '@/features/legal/PolicyLinks';
import { MessageCircle } from 'lucide-react';
import { useState } from 'react';
import { BottomSheet } from '@/shared/animations/BottomSheet';
import { formatINR } from '@/shared/lib/format';
import { buildWhatsAppBookingUrl, buildWhatsAppOrderUrl, normalizeIndianPhone } from '@/shared/lib/whatsapp';
import type { Business } from '@/types/business';
import type { TemplateProps } from '@/types/template';
import { BarQuantity } from './BarMenuItemCard';

export type BarDrawerMode = 'reservation' | 'tab';

interface BarDrawerProps extends Pick<TemplateProps, 'cart' | 'onTrackEvent'> {
  business: Pick<Business, 'name' | 'whatsapp_number'>;
  mode: BarDrawerMode | null;
  onClose: () => void;
}

const groups = ['2 Guests', '4 Guests', 'Group (6+)'] as const;
const seats = ['Indoor Lounge', 'Rooftop Deck', 'High Table'] as const;
const times = ['7:30 PM', '9:00 PM', '10:30 PM'] as const;
const field = 'mt-1 block min-h-11 w-full min-w-0 rounded-md border border-[#877567] bg-[#241D18] px-3 py-2 text-base font-normal text-[#F5F2EB] placeholder:text-[#BFAFA2] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--bar-accent)]';

function BookingChoices<T extends string>({ label, options, value, onSelect }: {
  label: string;
  options: readonly T[];
  value: T;
  onSelect: (choice: T) => void;
}) {
  return (
    <fieldset>
      <legend>{label}</legend>
      <div className="mt-1 flex flex-wrap gap-1.5">
        {options.map((option) => <button type="button" key={option} aria-pressed={value === option} onClick={() => onSelect(option)}
          className="min-h-10 rounded-full border border-[#877567] px-2.5 text-xs font-semibold text-[#F5F2EB] aria-pressed:border-[var(--bar-accent)] aria-pressed:bg-[#362819] aria-pressed:text-[#F6D9A2] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--bar-accent)]">{option}</button>)}
      </div>
    </fieldset>
  );
}

export function BarDrawer({ business, cart, onTrackEvent, mode, onClose }: BarDrawerProps) {
  const [guests, setGuests] = useState<(typeof groups)[number]>(groups[0]);
  const [seating, setSeating] = useState<(typeof seats)[number]>(seats[0]);
  const [arrival, setArrival] = useState<(typeof times)[number]>(times[0]);
  const [name, setName] = useState('');
  const [note, setNote] = useState('');
  const phone = normalizeIndianPhone(business.whatsapp_number);
  const hasItems = cart.items.length > 0;
  const arrivalTime = `${arrival} IST`;
  const preferences = [`Guest count: ${guests}`, `Seating preference: ${seating}`];
  const occasion = note.trim() ? [`Occasion / Note: ${note.trim()}`] : [];
  const request = { businessName: business.name, phone, customerName: name };
  const whatsappUrl = !phone ? null : hasItems
    ? buildWhatsAppOrderUrl({
      ...request,
      items: cart.items,
      note: ['Please reserve a table with this pre-order.', ...preferences, `Arrival time: ${arrivalTime}`, ...occasion].join('\n'),
    })
    : buildWhatsAppBookingUrl({
      ...request,
      serviceNames: ['Table Reservation'],
      preferredTime: arrivalTime,
      note: [...preferences, ...occasion].join('\n'),
    });

  return (
    <div className="[&>dialog>div]:bg-[var(--bar-surface)] [&_dialog_header_button:focus-visible]:outline-[var(--bar-accent)]">
      <BottomSheet isOpen={mode !== null} onClose={onClose} title={mode === 'tab' && hasItems ? 'Your pre-order tab' : 'Reserve a table'} theme="dark" footer={
        <div className="space-y-2">
          {hasItems && <p className="flex justify-between gap-3 text-sm font-semibold">
            <span>Pre-order subtotal</span><span className="tabular-nums">{formatINR(cart.subtotal)}</span>
          </p>}
          <OrderAgreement request={!hasItems}/>
        {whatsappUrl ? <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" onClick={() => onTrackEvent('whatsapp_click')}
            className="flex min-h-12 items-center justify-center gap-2 rounded-md bg-[var(--bar-accent)] px-3 text-sm font-semibold text-[#121010] hover:bg-[#E0B875] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--bar-accent)]">
            <MessageCircle size={17} aria-hidden="true" /> {hasItems ? 'Send Pre-Order on WhatsApp' : 'Reserve a Table on WhatsApp'}
          </a> : <p className="text-sm text-[#BFAFA2]">WhatsApp reservations are unavailable.</p>}
        </div>
      }>
        {hasItems && (
          <>
            {mode === 'reservation' && <p className="text-sm text-[#BFAFA2]">Your selected menu items will be included with this table request.</p>}
            <ul aria-label="Items in your tab" className="divide-y divide-white/10 border-b border-white/10">
              {cart.items.map(({ item, selectedVariant, unitPrice, quantity }) => {
                const label = selectedVariant ? `${item.name} (${selectedVariant.name})` : item.name;
                return (
                  <li key={JSON.stringify([item.id, selectedVariant?.id])} className="flex items-center justify-between gap-2 py-2.5">
                    <div className="min-w-0 text-sm">
                      <p className="break-words font-semibold">{item.name}</p>
                      {selectedVariant && <p className="text-xs text-[#BFAFA2]">{selectedVariant.name}</p>}
                      <p className="mt-0.5 tabular-nums">{formatINR(Math.round(unitPrice * 100) * quantity / 100)}</p>
                    </div>
                    <BarQuantity label={label} quantity={quantity} canIncrease={item.in_stock}
                      onDecrease={() => cart.updateQuantity(item.id, quantity - 1, selectedVariant?.id)}
                      onIncrease={() => cart.updateQuantity(item.id, quantity + 1, selectedVariant?.id)} />
                  </li>
                );
              })}
            </ul>
          </>
        )}
        <div className={`space-y-3 text-sm font-medium ${hasItems ? 'pt-3' : ''}`}>
          <BookingChoices label="Guest Count" options={groups} value={guests} onSelect={setGuests} />
          <BookingChoices label="Seating Preference" options={seats} value={seating} onSelect={setSeating} />
          <BookingChoices label="Arrival Time (IST)" options={times} value={arrival} onSelect={setArrival} />
          <label className="block">Guest Name
            <input type="text" autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} className={field} />
          </label>
          <label className="block">Occasion / Note
            <textarea rows={2} placeholder="Optional" value={note} onChange={(event) => setNote(event.target.value)} className={field} />
          </label>
        </div>
      </BottomSheet>
    </div>
  );
}

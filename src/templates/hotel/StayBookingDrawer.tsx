import { OrderAgreement } from '@/features/legal/PolicyLinks';
import { MessageCircle } from 'lucide-react';
import { useId, useState } from 'react';
import { BottomSheet } from '@/shared/animations/BottomSheet';
import { formatINR } from '@/shared/lib/format';
import { buildWhatsAppBookingUrl, normalizeIndianPhone } from '@/shared/lib/whatsapp';
import type { Business } from '@/types/business';
import type { TemplateProps } from '@/types/template';

interface StayBookingDrawerProps extends Pick<TemplateProps, 'cart' | 'onTrackEvent'> {
  business: Pick<Business, 'name' | 'whatsapp_number'>;
  isOpen: boolean;
  onClose: () => void;
}

const guestOptions = ['1 Guest', '2 Guests', 'Family (3–4)'] as const;
const istDate = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit' });
const field = 'mt-1 block min-h-11 w-full min-w-0 border border-[#CEBEAA] bg-white px-2.5 py-2 text-base font-normal text-[#1F1C18] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#5A402A]';
const action = 'flex min-h-12 w-full items-center justify-center gap-2 bg-[#5A402A] px-3 text-sm font-semibold text-white hover:bg-[#6E5036] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 disabled:bg-[#EAE1D5] disabled:text-[#635649]';

function dateError(checkIn: string, checkOut: string, today: string) {
  if (!checkIn && !checkOut) return '';
  if (!checkIn || !checkOut) return 'Choose both dates to check a specific stay.';
  if (checkIn < today) return 'Choose a check-in date from today onward.';
  return checkOut <= checkIn ? 'Check-out must be after check-in.' : '';
}

export function StayBookingDrawer({ business, cart, onTrackEvent, isOpen, onClose }: StayBookingDrawerProps) {
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [guests, setGuests] = useState<(typeof guestOptions)[number]>('2 Guests');
  const [name, setName] = useState('');
  const [request, setRequest] = useState('');
  const datesHintId = useId();
  const today = istDate.format(new Date());
  const dateMessage = dateError(checkIn, checkOut, today);
  const selections = cart.items;
  const phone = normalizeIndianPhone(business.whatsapp_number);
  const bookingUrl = phone && !dateMessage ? buildWhatsAppBookingUrl({
    businessName: business.name,
    phone,
    serviceNames: selections.length ? selections.map(({ item, selectedVariant }) =>
      selectedVariant ? `${item.name} (${selectedVariant.name})` : item.name) : ['Room availability'],
    customerName: name,
    note: [
      checkIn && `Check-in: ${checkIn}`,
      checkOut && `Check-out: ${checkOut}`,
      `Guests: ${guests}`,
      request.trim() && `Special request: ${request.trim()}`,
    ].filter(Boolean).join('\n'),
  }) : null;

  return (
    <BottomSheet isOpen={isOpen} onClose={onClose} title="Request a stay" footer={
      <div className="space-y-3">
        {selections.length > 0 && <p className="flex justify-between gap-3 text-sm font-semibold">
          <span>1-night estimated total</span><span className="tabular-nums">{formatINR(cart.subtotal)}</span>
        </p>}
        <OrderAgreement request/>
        {bookingUrl ? <a className={action} href={bookingUrl} target="_blank" rel="noopener noreferrer" onClick={() => onTrackEvent('whatsapp_click')}>
          <MessageCircle size={17} aria-hidden="true" /> Check Availability on WhatsApp
        </a> : phone ? <button type="button" className={action} disabled>Check Availability on WhatsApp</button>
          : <p className="text-sm text-stone-600">WhatsApp booking is unavailable.</p>}
      </div>
    }>
      {selections.length > 0 ? (
        <ul aria-label="Selected stays and experiences" className="divide-y divide-[#E3D8C8] border-b border-[#E3D8C8]">
          {selections.map(({ item, selectedVariant, quantity, unitPrice }) => (
            <li key={JSON.stringify([item.id, selectedVariant?.id])} className="flex items-center justify-between gap-3 py-3">
              <div className="min-w-0 text-sm">
                <p className="break-words font-semibold">{item.name}</p>
                {selectedVariant && <p className="mt-0.5 text-xs text-[#635649]">{selectedVariant.name}</p>}
                <p className="mt-1 tabular-nums">{formatINR(Math.round(unitPrice * 100) * quantity / 100)} <span className="text-xs text-[#635649]">{item.unit_label}</span></p>
              </div>
              <button type="button" aria-label={`Remove ${item.name}`} onClick={() => cart.removeItem(item.id, selectedVariant?.id)}
                className="min-h-11 shrink-0 px-2 text-xs font-semibold text-[#5A402A] underline underline-offset-4 focus-visible:outline focus-visible:outline-2">Remove</button>
            </li>
          ))}
        </ul>
      ) : <p className="text-sm leading-relaxed text-[#635649]">Ask about available rooms for your stay.</p>}
      <div className="space-y-4 pt-4 text-sm font-medium">
        <fieldset aria-describedby={datesHintId}>
          <legend className="sr-only">Stay dates</legend>
          <div className="grid grid-cols-2 gap-2.5">
            <label className="min-w-0">Check-in Date
              <input className={field} type="date" min={today} value={checkIn} onChange={(event) => setCheckIn(event.target.value)} />
            </label>
            <label className="min-w-0">Check-out Date
              <input className={field} type="date" min={checkIn || today} value={checkOut} onChange={(event) => setCheckOut(event.target.value)} />
            </label>
          </div>
          <p id={datesHintId} aria-live="polite" className={`mt-1.5 text-xs ${dateMessage ? 'text-red-800' : 'text-[#635649]'}`}>{dateMessage || 'Dates are optional for a general inquiry.'}</p>
        </fieldset>
        <fieldset>
          <legend>Guests</legend>
          <div className="mt-1 flex flex-wrap gap-1.5">
            {guestOptions.map((option) => (
              <button type="button" key={option} aria-pressed={guests === option} onClick={() => setGuests(option)}
                className="min-h-11 rounded-full border border-[#CEBEAA] px-3 text-xs aria-pressed:border-[#8C6A43] aria-pressed:bg-[#F2E8D9] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1">{option}</button>
            ))}
          </div>
        </fieldset>
        <label className="block">Guest Name
          <input className={field} type="text" autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} />
        </label>
        <label className="block">Special Request
          <textarea className={field} rows={2} placeholder="Optional" value={request} onChange={(event) => setRequest(event.target.value)} />
        </label>
      </div>
    </BottomSheet>
  );
}

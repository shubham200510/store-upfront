import { OrderAgreement } from '@/features/legal/PolicyLinks';
import { MessageCircle, X } from 'lucide-react';
import { useId, useState } from 'react';
import type { FormEvent } from 'react';
import { BottomSheet } from '@/shared/animations/BottomSheet';
import { formatINR } from '@/shared/lib/format';
import { buildWhatsAppBookingUrl, normalizeIndianPhone } from '@/shared/lib/whatsapp';
import type { Business } from '@/types/business';
import type { TemplateProps } from '@/types/template';

const istCalendar = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit',
});
const slots = [
  { label: 'Morning', time: '10 AM–1 PM' },
  { label: 'Afternoon', time: '1–5 PM' },
  { label: 'Evening', time: '5–8 PM' },
] as const;
const fieldClass = 'mt-1 w-full rounded-sm border border-stone-300 bg-white px-3 py-2 text-base font-normal focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1';

interface SalonBookingDrawerProps extends Pick<TemplateProps, 'cart' | 'onTrackEvent'> {
  business: Pick<Business, 'name' | 'whatsapp_number'>;
  isOpen: boolean;
  onClose: () => void;
}

export function SalonBookingDrawer({ business, cart, onTrackEvent, isOpen, onClose }: SalonBookingDrawerProps) {
  const formId = useId();
  const today = istCalendar.format(new Date());
  const [date, setDate] = useState('');
  const [slot, setSlot] = useState<(typeof slots)[number]>(slots[0]);
  const [name, setName] = useState('');
  const [note, setNote] = useState('');
  const phone = normalizeIndianPhone(business.whatsapp_number);
  const preferredDate = date && date >= today ? date : today;

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!phone || !name.trim() || !event.currentTarget.checkValidity()) return;
    const url = buildWhatsAppBookingUrl({
      businessName: business.name,
      phone,
      serviceNames: cart.items.map(({ item, selectedVariant }) => selectedVariant ? `${item.name} (${selectedVariant.name})` : item.name),
      preferredDate,
      preferredTime: `${slot.label} ${slot.time} IST`,
      customerName: name,
      note,
    });
    onTrackEvent('whatsapp_click');
    window.open(url, '_blank', 'noopener,noreferrer');
  }

  return (
    <BottomSheet isOpen={isOpen} onClose={onClose} title="Book an appointment" footer={
      <div className="space-y-2">
        {cart.items.length > 0 && <div className="flex justify-between gap-3 text-sm font-semibold"><span>Estimated total</span><span>{formatINR(cart.subtotal)}</span></div>}
        {phone ? (
          <><OrderAgreement request/>
          <button type="submit" form={formId}
            className="flex min-h-12 w-full items-center justify-center gap-2 rounded-sm bg-[#30241F] px-3 text-sm font-semibold text-white hover:bg-[#4E382B] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2">
            <MessageCircle size={17} aria-hidden="true" /> Confirm Slot on WhatsApp
          </button></>
        ) : <p className="text-sm text-stone-600">WhatsApp booking is unavailable.</p>}
        {phone && <p className="text-xs text-stone-600">The studio will confirm availability on WhatsApp.</p>}
      </div>
    }>
      {cart.items.length > 0 ? (
        <ul aria-label="Selected services" className="divide-y divide-stone-200 border-b border-stone-200">
          {cart.items.map(({ item, selectedVariant, unitPrice, quantity }) => {
            const label = selectedVariant ? `${item.name} (${selectedVariant.name})` : item.name;
            return (
              <li key={JSON.stringify([item.id, selectedVariant?.id])} className="flex items-center justify-between gap-3 py-2">
                <div className="min-w-0 text-sm">
                  <p className="break-words font-semibold">{item.name}</p>
                  {selectedVariant && <p className="text-xs text-stone-600">{selectedVariant.name}</p>}
                </div>
                <span className="ml-auto shrink-0 text-sm tabular-nums">{formatINR(Math.round(unitPrice * 100) * quantity / 100)}</span>
                <button type="button" aria-label={`Remove ${label}`} onClick={() => cart.removeItem(item.id, selectedVariant?.id)}
                  className="grid size-11 shrink-0 place-items-center rounded-full hover:bg-stone-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2">
                  <X size={16} aria-hidden="true" />
                </button>
              </li>
            );
          })}
        </ul>
      ) : <p className="text-sm text-stone-600">Tell the studio when you’d like to visit for a general appointment inquiry.</p>}
      <form id={formId} className="space-y-4 pt-4 text-sm font-medium" onSubmit={submit}>
        <label className="block">
          Preferred date
          <input type="date" required min={today} value={preferredDate} onChange={(event) => setDate(event.target.value)} className={fieldClass} />
        </label>
        <fieldset>
          <legend>Preferred time slot (IST)</legend>
          <div className="mt-1 flex flex-wrap gap-1.5">
            {slots.map((option) => (
              <button type="button" key={option.label} aria-pressed={slot.label === option.label} onClick={() => setSlot(option)}
                className="min-h-11 rounded-full border border-[#B69B81] px-3 py-1 text-xs aria-pressed:bg-[#EAD6BF] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2">
                {option.label} <span className="whitespace-nowrap">{option.time}</span>
              </button>
            ))}
          </div>
        </fieldset>
        <label className="block">
          Customer name
          <input type="text" required pattern=".*\S.*" autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} className={fieldClass} />
        </label>
        <label className="block">
          Note (optional)
          <textarea rows={2} placeholder="Preferred stylist or hair length" value={note} onChange={(event) => setNote(event.target.value)} className={fieldClass} />
        </label>
      </form>
    </BottomSheet>
  );
}

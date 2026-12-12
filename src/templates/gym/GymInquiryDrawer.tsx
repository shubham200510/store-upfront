import { MessageCircle, X } from 'lucide-react';
import { useId, useState } from 'react';
import type { FormEvent } from 'react';
import { BottomSheet } from '@/shared/animations/BottomSheet';
import { formatINR } from '@/shared/lib/format';
import { buildWhatsAppBookingUrl, normalizeIndianPhone } from '@/shared/lib/whatsapp';
import type { Business } from '@/types/business';
import type { TemplateProps } from '@/types/template';

export type GymInquiryMode = 'trial' | 'plans';
const trialLabel = 'Free 1-Day Trial Pass & Club Tour';
const goals = ['Fat Loss', 'Muscle Gain', 'Strength', 'General Fitness'] as const;
const slots = [
  { label: 'Morning', time: '6–10 AM' },
  { label: 'Midday', time: '11 AM–4 PM' },
  { label: 'Evening', time: '5–9 PM' },
] as const;
const field = 'mt-1 w-full border border-[#676D76] bg-[#0D0E10] px-3 py-2 text-base font-normal text-[#F5F5F4] placeholder:text-[#B0B3B8] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A3E635]';
const choice = 'min-h-11 border border-[#676D76] px-2.5 text-xs font-medium hover:bg-white/10 aria-pressed:border-[#A3E635] aria-pressed:bg-[#26351A] aria-pressed:text-[#E4FFB9] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A3E635]';

export function GymInquiryDrawer({ mode, business, cart, onTrackEvent, onClose }: {
  mode: GymInquiryMode | null;
  business: Pick<Business, 'name' | 'whatsapp_number'>;
  cart: TemplateProps['cart'];
  onTrackEvent: TemplateProps['onTrackEvent'];
  onClose: () => void;
}) {
  const formId = useId();
  const [goal, setGoal] = useState<(typeof goals)[number]>('General Fitness');
  const [slot, setSlot] = useState<(typeof slots)[number]>(slots[0]);
  const [name, setName] = useState('');
  const [note, setNote] = useState('');
  const phone = normalizeIndianPhone(business.whatsapp_number);
  const paidInquiry = mode === 'plans' && cart.items.length > 0;

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!phone || !name.trim() || !event.currentTarget.checkValidity()) return;
    const href = buildWhatsAppBookingUrl({
      businessName: business.name,
      phone,
      serviceNames: paidInquiry
        ? cart.items.map(({ item, selectedVariant }) => selectedVariant ? `${item.name} (${selectedVariant.name})` : item.name)
        : [trialLabel],
      preferredTime: `${slot.label} ${slot.time} IST`,
      customerName: name,
      note: [`Fitness goal: ${goal}`, note.trim()].filter(Boolean).join(' · '),
    });
    onTrackEvent('whatsapp_click');
    window.open(href, '_blank', 'noopener,noreferrer');
  }

  return (
    <BottomSheet isOpen={mode !== null} onClose={onClose} theme="dark" title={paidInquiry ? 'Plan inquiry' : 'Book a free trial'} footer={
      <div className="space-y-2">
        {paidInquiry && <div className="flex justify-between gap-3 text-sm font-semibold"><span>Estimated total</span><span>{formatINR(cart.subtotal)}</span></div>}
        {phone ? <button type="submit" form={formId}
          className="flex min-h-12 w-full items-center justify-center gap-2 bg-[#A3E635] px-3 text-sm font-bold text-[#0D0E10] hover:bg-[#B5F24E] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A3E635]">
          <MessageCircle size={17} aria-hidden="true" /> Confirm on WhatsApp
        </button> : <p className="text-sm text-[#B0B3B8]">WhatsApp inquiries are unavailable.</p>}
        {phone && <p className="text-xs text-[#B0B3B8]">The club will confirm availability on WhatsApp.</p>}
      </div>
    }>
      {paidInquiry ? <ul aria-label="Selected plans" className="divide-y divide-white/10 border-b border-white/10">
        {cart.items.map(({ item, selectedVariant, unitPrice, quantity }) => {
          const label = selectedVariant ? `${item.name} (${selectedVariant.name})` : item.name;
          return (
            <li key={JSON.stringify([item.id, selectedVariant?.id])} className="flex flex-wrap items-center gap-3 py-2">
              <div className="min-w-0 flex-1 text-sm">
                <p className="break-words font-semibold">{item.name}</p>
                {selectedVariant && <p className="text-xs text-[#B0B3B8]">{selectedVariant.name}</p>}
              </div>
              <span className="shrink-0 text-sm tabular-nums">{formatINR(Math.round(unitPrice * 100) * quantity / 100)}</span>
              <button type="button" aria-label={`Remove ${label}`} onClick={() => cart.removeItem(item.id, selectedVariant?.id)}
                className="grid size-11 shrink-0 place-items-center hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A3E635]"><X size={16} aria-hidden="true" /></button>
            </li>
          );
        })}
      </ul> : <p className="border-l-2 border-[#A3E635] pl-3 text-sm font-semibold">{trialLabel}</p>}
      <form id={formId} onSubmit={submit} className="space-y-4 pt-4 text-sm font-medium">
        <fieldset>
          <legend>Fitness Goal</legend>
          <div className="mt-1 flex flex-wrap gap-1.5">{goals.map((option) => <button type="button" key={option} aria-pressed={goal === option} onClick={() => setGoal(option)} className={choice}>{option}</button>)}</div>
        </fieldset>
        <fieldset>
          <legend>Preferred Batch / Slot (IST)</legend>
          <div className="mt-1 flex flex-wrap gap-1.5">{slots.map((option) => <button type="button" key={option.label} aria-pressed={slot.label === option.label} onClick={() => setSlot(option)} className={choice}>
            {option.label} <span className="whitespace-nowrap">{option.time}</span>
          </button>)}</div>
        </fieldset>
        <label className="block">Customer Name<input type="text" required pattern=".*\S.*" autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} className={field} /></label>
        <label className="block">Note (optional)<textarea rows={2} placeholder="Training experience or preferred coach" value={note} onChange={(event) => setNote(event.target.value)} className={field} /></label>
      </form>
    </BottomSheet>
  );
}

import { OrderAgreement } from '@/features/legal/PolicyLinks';
import { MessageCircle } from 'lucide-react';
import { useId, useState } from 'react';
import { BottomSheet } from '@/shared/animations/BottomSheet';
import { formatINR } from '@/shared/lib/format';
import { buildWhatsAppBookingUrl, normalizeIndianPhone } from '@/shared/lib/whatsapp';
import type { Business } from '@/types/business';
import type { TemplateProps } from '@/types/template';

interface ClinicAppointmentDrawerProps extends Pick<TemplateProps, 'cart' | 'onTrackEvent'> {
  business: Pick<Business, 'name' | 'whatsapp_number'>;
  isOpen: boolean;
  onClose: () => void;
}

const patientTypes = ['New Patient', 'Follow-Up Visit'] as const;
const timeSlots = [
  { label: 'Morning', time: '10 AM–1 PM' },
  { label: 'Afternoon', time: '2–5 PM' },
  { label: 'Evening', time: '5–8:30 PM' },
] as const;
const istDate = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit' });
const field = 'mt-1 block min-h-11 w-full min-w-0 rounded-md border border-slate-300 bg-white px-3 py-2 text-base font-normal text-slate-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-teal-700';
const choice = 'min-h-11 rounded-full border border-slate-300 px-3 text-xs font-semibold aria-pressed:border-teal-700 aria-pressed:bg-[#E4F4F1] aria-pressed:text-teal-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1';
const action = 'flex min-h-12 w-full items-center justify-center gap-2 rounded-md bg-teal-700 px-3 text-sm font-semibold text-white hover:bg-teal-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 disabled:bg-slate-200 disabled:text-slate-600';

export function ClinicAppointmentDrawer({ business, cart, onTrackEvent, isOpen, onClose }: ClinicAppointmentDrawerProps) {
  const [patientType, setPatientType] = useState<(typeof patientTypes)[number]>('New Patient');
  const [date, setDate] = useState('');
  const [slot, setSlot] = useState<(typeof timeSlots)[number]>();
  const [name, setName] = useState('');
  const [note, setNote] = useState('');
  const dateErrorId = useId();
  const today = istDate.format(new Date());
  const dateInvalid = Boolean(date && date < today);
  const selections = cart.items;
  const phone = normalizeIndianPhone(business.whatsapp_number);
  const appointmentUrl = phone && !dateInvalid ? buildWhatsAppBookingUrl({
    businessName: business.name,
    phone,
    serviceNames: selections.length ? selections.map(({ item, selectedVariant }) =>
      selectedVariant ? `${item.name} (${selectedVariant.name})` : item.name) : ['General doctor consultation'],
    preferredDate: date,
    preferredTime: slot ? `${slot.label} ${slot.time} IST` : undefined,
    customerName: name,
    note: [`Patient Type: ${patientType}`, note.trim() && `Symptom / Concern: ${note.trim()}`].filter(Boolean).join('\n'),
  }) : null;

  return (
    <BottomSheet isOpen={isOpen} onClose={onClose} title="Request an appointment" footer={
      <div className="space-y-2">
        {selections.length > 0 && <p className="flex justify-between gap-3 text-sm font-semibold">
          <span>Estimated total</span><span className="tabular-nums">{formatINR(cart.subtotal)}</span>
        </p>}
        <OrderAgreement request/>
        {appointmentUrl ? <a className={action} href={appointmentUrl} target="_blank" rel="noopener noreferrer" onClick={() => onTrackEvent('whatsapp_click')}>
          <MessageCircle size={17} aria-hidden="true" /> Book Appointment on WhatsApp
        </a> : phone ? <button type="button" className={action} disabled>Book Appointment on WhatsApp</button>
          : <p className="text-sm text-slate-600">WhatsApp booking is unavailable.</p>}
        {appointmentUrl && <p className="text-xs text-slate-600">The clinic will confirm availability on WhatsApp.</p>}
      </div>
    }>
      {selections.length > 0 ? (
        <ul aria-label="Selected consultations and treatments" className="divide-y divide-slate-200 border-b border-slate-200">
          {selections.map(({ item, selectedVariant, quantity, unitPrice }) => (
            <li key={JSON.stringify([item.id, selectedVariant?.id])} className="flex items-center justify-between gap-3 py-3">
              <div className="min-w-0 text-sm">
                <p className="break-words font-semibold">{item.name}</p>
                {selectedVariant && <p className="mt-0.5 text-xs text-slate-600">{selectedVariant.name}</p>}
                <p className="mt-1 tabular-nums">{formatINR(Math.round(unitPrice * 100) * quantity / 100)}</p>
              </div>
              <button type="button" aria-label={`Remove ${item.name}`} onClick={() => cart.removeItem(item.id, selectedVariant?.id)}
                className="min-h-11 shrink-0 px-2 text-xs font-semibold text-teal-800 underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2">Remove</button>
            </li>
          ))}
        </ul>
      ) : <p className="text-sm leading-relaxed text-slate-600">Request a general consultation with the clinic.</p>}
      <div className="space-y-3 pt-4 text-sm font-medium">
        <fieldset>
          <legend>Patient Type</legend>
          <div className="mt-1 flex flex-wrap gap-1.5">
            {patientTypes.map((option) => (
              <button type="button" key={option} aria-pressed={patientType === option} onClick={() => setPatientType(option)} className={choice}>{option}</button>
            ))}
          </div>
        </fieldset>
        <label className="block">Preferred Date
          <input className={field} type="date" min={today} value={date} aria-invalid={dateInvalid}
            aria-describedby={dateInvalid ? dateErrorId : undefined} onChange={(event) => setDate(event.target.value)} />
        </label>
        {dateInvalid && <p id={dateErrorId} role="status" className="text-xs text-red-800">Choose today or a future date.</p>}
        <fieldset>
          <legend>Preferred Time Slot (IST)</legend>
          <div className="mt-1 grid grid-cols-3 gap-1.5">
            {timeSlots.map((option) => (
              <button type="button" key={option.label} aria-pressed={slot?.label === option.label} onClick={() => setSlot(option)}
                className="min-h-12 rounded-md border border-slate-300 px-1 py-1 text-xs font-semibold aria-pressed:border-teal-700 aria-pressed:bg-[#E4F4F1] aria-pressed:text-teal-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1">
                {option.label} <span className="block text-[11px] font-normal">{option.time}</span>
              </button>
            ))}
          </div>
        </fieldset>
        <label className="block">Patient Name
          <input className={field} type="text" autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} />
        </label>
        <label className="block">Symptom / Concern Note
          <textarea className={field} rows={2} placeholder="Optional" value={note} onChange={(event) => setNote(event.target.value)} />
        </label>
      </div>
    </BottomSheet>
  );
}

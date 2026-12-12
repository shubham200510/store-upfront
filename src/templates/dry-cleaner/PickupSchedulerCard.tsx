import { OrderAgreement } from '@/features/legal/PolicyLinks';
import { MessageCircle } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { buildWhatsAppBookingUrl, normalizeIndianPhone } from '@/shared/lib/whatsapp';
import type { Business } from '@/types/business';
import type { TrackEventFn } from '@/types/template';

const speeds = ['Standard (48–72 hrs)', 'Express (24 hrs)'] as const;
const loads = ['1 Bag (~3–5 kg)', '2+ Bags / Family Load', 'Heavy / Ethnic / Dry Clean'] as const;
const days = ['Today', 'Tomorrow'] as const;
const slots = ['10 AM – 1 PM', '2 PM – 5 PM', '6 PM – 9 PM'] as const;
const istDate = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit' });
const field = 'mt-1.5 block min-h-11 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-base font-normal focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-sky-700';

function PickupChoices<T extends string>({ label, options, selected, onSelect }: {
  label: string;
  options: readonly T[];
  selected: T;
  onSelect: (option: T) => void;
}) {
  return (
    <fieldset>
      <legend className="text-sm font-semibold">{label}</legend>
      <div className="mt-1.5 flex flex-wrap gap-1.5">
        {options.map((option) => <button key={option} type="button" aria-pressed={option === selected} onClick={() => onSelect(option)}
          className="min-h-10 rounded-full border border-slate-300 px-2.5 text-xs font-semibold text-slate-700 aria-pressed:border-[var(--laundry-accent)] aria-pressed:bg-sky-50 aria-pressed:text-sky-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-sky-700">
          {option}
        </button>)}
      </div>
    </fieldset>
  );
}

export function PickupSchedulerCard({ business, note, onNoteChange, onTrackEvent }: {
  business: Pick<Business, 'name' | 'whatsapp_number'>;
  note: string;
  onNoteChange: (note: string) => void;
  onTrackEvent: TrackEventFn;
}) {
  const [speed, setSpeed] = useState<(typeof speeds)[number]>(speeds[0]);
  const [load, setLoad] = useState<(typeof loads)[number]>(loads[0]);
  const [day, setDay] = useState<(typeof days)[number]>(days[0]);
  const [slot, setSlot] = useState<(typeof slots)[number]>(slots[0]);
  const [error, setError] = useState('');
  const phone = normalizeIndianPhone(business.whatsapp_number);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!phone) return;
    const form = new FormData(event.currentTarget);
    const name = String(form.get('customer_name') ?? '').trim();
    const address = String(form.get('pickup_address') ?? '').trim();
    if (!name || !address) {
      setError('Enter your name and pickup address.');
      return;
    }
    setError('');
    const date = new Date(Date.now() + (day === 'Tomorrow' ? 86_400_000 : 0));
    const details = [
      `Delivery Speed: ${speed}`,
      `Load Estimate: ${load}`,
      `Pickup Day: ${day}`,
      `Pickup Address / Flat No.: ${address}`,
    ];
    if (note.trim()) details.push(`Garment / Stain Note:\n${note.trim()}`);
    const url = buildWhatsAppBookingUrl({
      businessName: business.name,
      phone,
      serviceNames: ['Doorstep laundry pickup'],
      preferredDate: istDate.format(date),
      preferredTime: `${slot} IST`,
      customerName: name,
      note: details.join('\n'),
    });
    onTrackEvent('whatsapp_click');
    window.open(url, '_blank', 'noopener,noreferrer');
  }

  return (
    <section className="rounded-xl border border-[var(--laundry-border)] bg-[var(--laundry-surface)] p-4">
      <h2 className="[font-family:var(--laundry-heading)] text-xl font-bold tracking-tight">Schedule a pickup</h2>
      <p className="mt-1 text-sm leading-relaxed text-[var(--laundry-muted)]">The pickup team weighs and tags your clothes at your doorstep.</p>
      <form className="mt-4 space-y-4" onSubmit={submit}>
        <PickupChoices label="Delivery Speed" options={speeds} selected={speed} onSelect={setSpeed} />
        <PickupChoices label="Load Estimate" options={loads} selected={load} onSelect={setLoad} />
        <div className="space-y-4 border-t border-slate-200 pt-4">
          <PickupChoices label="Pickup Day" options={days} selected={day} onSelect={setDay} />
          <PickupChoices label="Time Slot (IST)" options={slots} selected={slot} onSelect={setSlot} />
        </div>
        <div className="space-y-3 border-t border-slate-200 pt-4 text-sm font-semibold">
          <label className="block">Customer Name
            <input name="customer_name" required autoComplete="name" className={field} />
          </label>
          <label className="block">Pickup Address / Flat No.
            <textarea name="pickup_address" rows={2} required autoComplete="street-address" className={field} />
          </label>
          <div>
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="laundry-garment-note">Garment / Stain Note</label>
              {note && <button type="button" onClick={() => onNoteChange('')}
                className="min-h-9 shrink-0 px-1 text-xs font-semibold text-sky-800 underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-700">Clear note</button>}
            </div>
            <textarea id="laundry-garment-note" rows={3} placeholder="Optional" value={note}
              onChange={(event) => onNoteChange(event.target.value)} className={field} />
          </div>
        </div>
        {error && <p role="alert" className="text-sm text-red-800">{error}</p>}
        <OrderAgreement request/>
        <button type="submit" disabled={!phone}
          className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-md bg-sky-700 px-3 text-sm font-bold text-white hover:bg-sky-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700 disabled:bg-slate-200 disabled:text-slate-600">
          <MessageCircle size={17} aria-hidden="true" /> Book Free Pickup on WhatsApp
        </button>
        <p className="text-xs text-[var(--laundry-muted)]">{phone ? 'The store confirms your pickup time on WhatsApp.' : 'WhatsApp pickup booking is unavailable.'}</p>
      </form>
    </section>
  );
}

import { MessageCircle } from 'lucide-react';
import { useId } from 'react';
import type { FormEvent } from 'react';
import { BottomSheet } from '@/shared/animations/BottomSheet';
import { buildWhatsAppBookingUrl, normalizeIndianPhone } from '@/shared/lib/whatsapp';
import type { Business, Item } from '@/types/business';
import type { TrackEventFn } from '@/types/template';

const purposes = ['Site Visit', 'Floor Plan & Cost Sheet', 'Home Loan Assistance'] as const;
const days = ['This Weekend', 'Tomorrow', 'Weekday'];
const times = ['10:30 AM', '3:00 PM', '5:30 PM'];

export type InquiryPurpose = (typeof purposes)[number];

export interface SiteVisitSelection {
  propertyId?: Item['id'];
  variantName?: string;
  purpose: InquiryPurpose;
  note?: string;
}

interface SiteVisitDrawerProps {
  business: Pick<Business, 'name' | 'whatsapp_number'>;
  properties: readonly Item[];
  selection: SiteVisitSelection | null;
  onSelect: (selection: SiteVisitSelection) => void;
  onClose: () => void;
  onTrackEvent: TrackEventFn;
}

const field = 'mt-1.5 block min-h-11 w-full rounded-md border border-stone-300 bg-white px-2.5 py-2 text-base font-normal text-stone-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#805628]';
const radioStyle = 'inline-flex min-h-10 cursor-pointer items-center rounded-full border border-stone-300 bg-white px-2.5 text-xs font-semibold text-stone-700 peer-checked:border-[#805628] peer-checked:bg-[#F7EEE1] peer-checked:text-[#583D1F] peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-1 peer-focus-visible:outline-[#805628]';

function VisitOptions({ label, name, options }: { label: string; name: string; options: readonly string[] }) {
  return (
    <fieldset>
      <legend className="text-sm font-semibold">{label}</legend>
      <div className="mt-1.5 flex flex-wrap gap-1.5">
        {options.map((option, index) => <label key={option} className="relative">
          <input type="radio" name={name} value={option} defaultChecked={index === 0} className="peer sr-only" />
          <span className={radioStyle}>{option}</span>
        </label>)}
      </div>
    </fieldset>
  );
}

export function SiteVisitDrawer({ business, properties, selection, onSelect, onClose, onTrackEvent }: SiteVisitDrawerProps) {
  const formId = useId();
  const purpose = selection?.purpose ?? 'Site Visit';
  const property = properties.find(item => item.id === selection?.propertyId);
  const variants = property?.metadata.variants ?? [];
  const variant = variants.find(option => option.name === selection?.variantName) ?? variants[0];
  const phone = normalizeIndianPhone(business.whatsapp_number);
  const requiresProperty = purpose !== 'Home Loan Assistance';

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!phone || (requiresProperty && !property)) return;
    const form = new FormData(event.currentTarget);
    const name = String(form.get('buyerName') ?? '').trim();
    if (!name) return;

    const note = String(form.get('requirement') ?? '').trim();
    const details = [`Inquiry Purpose: ${purpose}`];
    if (variant) details.push(`Configuration / Area: ${variant.name}`);
    if (note) details.push(`Budget / Requirement Note:\n${note}`);
    const url = buildWhatsAppBookingUrl({
      businessName: business.name,
      phone,
      serviceNames: property ? [property.name] : [purpose],
      preferredDate: String(form.get('day') ?? ''),
      preferredTime: `${form.get('time')} (IST)`,
      customerName: name,
      note: details.join('\n'),
    });

    onTrackEvent('whatsapp_click');
    window.open(url, '_blank', 'noopener,noreferrer');
  }

  return (
    <BottomSheet isOpen={selection !== null} title="Site Visit & Brochure Inquiry" onClose={onClose}
      footer={<button type="submit" form={formId} disabled={!phone || (requiresProperty && properties.length === 0)}
        className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-md bg-[#3B2B20] px-3 text-sm font-bold text-white hover:bg-[#553B29] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 disabled:bg-stone-200 disabled:text-stone-600">
        <MessageCircle size={17} aria-hidden="true" /> Confirm on WhatsApp
      </button>}>
      {selection && <form id={formId} onSubmit={submit} className="space-y-4">
        <fieldset>
          <legend className="text-sm font-semibold">Inquiry Purpose</legend>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {purposes.map(option => <label key={option} className="relative">
              <input type="radio" name="purpose" value={option} checked={purpose === option} onChange={() => onSelect({ ...selection, purpose: option })} className="peer sr-only" />
              <span className={radioStyle}>{option}</span>
            </label>)}
          </div>
        </fieldset>
        {properties.length > 0 ? <div role="group" aria-label="Property and configuration" className="space-y-3 rounded-lg border border-[#E5E2DC] bg-white p-3">
          <div>
            <label htmlFor={`${formId}-property`} className="block text-sm font-semibold">Property</label>
            <select id={`${formId}-property`} required={requiresProperty} value={property?.id ?? ''} onChange={event => onSelect({
              ...selection, propertyId: event.target.value, variantName: undefined,
            })} className={field}>
              <option value="" disabled={requiresProperty}>{requiresProperty ? 'Select a property' : 'Select a property (optional)'}</option>
              {properties.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
            </select>
          </div>
          {property && variants.length > 0 && <div>
            <label htmlFor={`${formId}-variant`} className="block text-sm font-semibold">Configuration / Area</label>
            <select id={`${formId}-variant`} value={variant?.id} onChange={event => onSelect({
              ...selection, variantName: variants.find(option => option.id === event.target.value)?.name,
            })} className={field}>
              {variants.map(option => <option key={option.id} value={option.id}>{option.name}</option>)}
            </select>
          </div>}
        </div> : requiresProperty && <p className="text-sm text-stone-600">No properties are accepting requests right now.</p>}
        <VisitOptions label="Preferred Day" name="day" options={days} />
        <VisitOptions label="Preferred Time (IST)" name="time" options={times} />
        <label className="block text-sm font-semibold">Buyer Name
          <input name="buyerName" autoComplete="name" required maxLength={80} pattern=".*\S.*" className={field} />
        </label>
        <label className="block text-sm font-semibold">Budget / Requirement Note <span className="font-normal text-stone-600">(optional)</span>
          <textarea name="requirement" defaultValue={selection.note ?? ''} rows={4} maxLength={900} className={field} />
        </label>
        {!phone && <p className="text-sm text-stone-600">WhatsApp inquiries are unavailable.</p>}
      </form>}
    </BottomSheet>
  );
}

import { WhatsAppOrderLink } from '@/components/shared/WhatsAppOrderLink';
import { FileText, MessageCircle } from 'lucide-react';
import { useState } from 'react';
import { BottomSheet } from '@/components/animations/BottomSheet';
import { formatINR } from '@/lib/format';
import { buildWhatsAppBookingUrl, buildWhatsAppOrderUrl, normalizeIndianPhone } from '@/lib/whatsapp';
import type { Business } from '@/types/business';
import type { TemplateProps } from '@/types/template';
import { PharmacyQuantity } from './PharmacyItemRow';

interface ChemistOrderDrawerProps extends Pick<TemplateProps, 'cart' | 'onTrackEvent'> {
  business: Pick<Business, 'name' | 'whatsapp_number'>;
  isOpen: boolean;
  attachPrescription: boolean;
  onPrescriptionChange: (attach: boolean) => void;
  onClose: () => void;
}

const fulfillment = { delivery: 'Home Delivery', pickup: 'Counter Pickup' } as const;
const field = 'mt-1 block min-h-11 w-full min-w-0 rounded-md border border-[#B9DCD0] bg-white px-3 py-2 text-base font-normal text-[#112A24] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-emerald-700';
const choice = 'min-h-11 rounded-full border border-[#B9DCD0] px-3 text-xs font-semibold aria-pressed:border-emerald-700 aria-pressed:bg-[#E5F4EB] aria-pressed:text-emerald-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1';
const action = 'flex min-h-12 w-full items-center justify-center gap-2 rounded-md bg-emerald-700 px-3 text-sm font-semibold text-white hover:bg-emerald-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 disabled:bg-slate-200 disabled:text-slate-600';

export function ChemistOrderDrawer({ business, cart, onTrackEvent, isOpen, attachPrescription, onPrescriptionChange, onClose }: ChemistOrderDrawerProps) {
  const [mode, setMode] = useState<keyof typeof fulfillment>('delivery');
  const [name, setName] = useState('');
  const [details, setDetails] = useState({ delivery: '', pickup: '' });
  const [note, setNote] = useState('');
  const phone = normalizeIndianPhone(business.whatsapp_number);
  const hasItems = cart.items.length > 0;
  const detailLabel = mode === 'delivery' ? 'Delivery Address / Landmark' : 'Pickup Time';
  const detail = details[mode].trim();
  const message = [
    `Fulfillment: ${fulfillment[mode]}`,
    detail && `${detailLabel}: ${detail}`,
    attachPrescription && "I'll attach my doctor's prescription in this chat for the pharmacist to verify.",
    note.trim() && `Pharmacist Note: ${note.trim()}`,
  ].filter(Boolean).join('\n');
  const request = { businessName: business.name, phone, customerName: name, note: message };
  const whatsappUrl = !phone ? null : hasItems
    ? buildWhatsAppOrderUrl({ ...request, items: cart.items })
    : attachPrescription ? buildWhatsAppBookingUrl({ ...request, serviceNames: ['Prescription Medicine Order'] }) : null;

  return (
    <BottomSheet isOpen={isOpen} onClose={onClose} title="Pharmacy order" footer={
      <div className="space-y-2">
        {hasItems && <p className="flex justify-between gap-3 text-sm font-semibold">
          <span>{attachPrescription ? 'OTC subtotal' : 'Subtotal'}</span><span className="tabular-nums">{formatINR(cart.subtotal)}</span>
        </p>}
        {whatsappUrl ? <WhatsAppOrderLink href={whatsappUrl} items={cart.items} onTrackEvent={onTrackEvent} className={action}>
          <MessageCircle size={17} aria-hidden="true" /> Continue on WhatsApp
        </WhatsAppOrderLink> : phone ? <button type="button" disabled className={action}>Continue on WhatsApp</button>
          : <p className="text-sm text-slate-600">WhatsApp ordering is unavailable.</p>}
      </div>
    }>
      {hasItems && (
        <ul aria-label="Items in your order" className="divide-y divide-[#D3E7DE] border-b border-[#D3E7DE]">
          {cart.items.map(({ item, selectedVariant, unitPrice, quantity }) => {
            const label = selectedVariant ? `${item.name} (${selectedVariant.name})` : item.name;
            return (
              <li key={JSON.stringify([item.id, selectedVariant?.id])} className="flex items-center justify-between gap-3 py-2.5">
                <div className="min-w-0 text-sm">
                  <p className="break-words font-semibold">{item.name}</p>
                  {selectedVariant && <p className="text-xs text-slate-600">{selectedVariant.name}</p>}
                  <p className="mt-0.5 tabular-nums">{formatINR(Math.round(unitPrice * 100) * quantity / 100)}</p>
                </div>
                <PharmacyQuantity label={label} quantity={quantity} canIncrease={item.in_stock}
                  onDecrease={() => cart.updateQuantity(item.id, quantity - 1, selectedVariant?.id)}
                  onIncrease={() => cart.updateQuantity(item.id, quantity + 1, selectedVariant?.id)} />
              </li>
            );
          })}
        </ul>
      )}
      <div className={`space-y-3 text-sm font-medium ${hasItems ? 'pt-3' : ''}`}>
        <div>
          <button type="button" aria-pressed={attachPrescription} onClick={() => onPrescriptionChange(!attachPrescription)}
            className={`inline-flex items-center gap-2 text-left ${choice}`}>
            <FileText size={16} aria-hidden="true" className="shrink-0" /> Attaching Doctor's Prescription on WhatsApp
          </button>
          {attachPrescription && <p className="mt-1.5 text-xs text-slate-600">Add the prescription photo after the WhatsApp chat opens.</p>}
          {!hasItems && !attachPrescription && <p className="mt-1.5 text-xs text-slate-600">Add a product or turn on the prescription option to continue.</p>}
        </div>
        <fieldset>
          <legend>Fulfillment</legend>
          <div className="mt-1 flex flex-wrap gap-1.5">
            {(['delivery', 'pickup'] as const).map((option) => <button type="button" key={option} aria-pressed={mode === option}
              onClick={() => setMode(option)} className={choice}>{fulfillment[option]}</button>)}
          </div>
        </fieldset>
        <label className="block">Customer Name
          <input type="text" autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} className={field} />
        </label>
        <label className="block">{detailLabel}
          <input type="text" autoComplete={mode === 'delivery' ? 'street-address' : 'off'} value={details[mode]} onChange={(event) => {
            const value = event.target.value;
            setDetails((previous) => ({ ...previous, [mode]: value }));
          }} className={field} />
        </label>
        <label className="block">Pharmacist Note
          <textarea rows={2} placeholder="Optional" value={note} onChange={(event) => setNote(event.target.value)} className={field} />
        </label>
      </div>
    </BottomSheet>
  );
}

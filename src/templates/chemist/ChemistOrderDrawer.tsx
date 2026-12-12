import { FileText, MessageCircle } from 'lucide-react';
import { CheckoutActions, useCheckout } from '@/features/checkout/CheckoutActions';
import { useState } from 'react';
import { BottomSheet } from '@/shared/animations/BottomSheet';
import { formatINR } from '@/shared/lib/format';
import { buildWhatsAppBookingUrl, normalizeIndianPhone, whatsappUrl } from '@/shared/lib/whatsapp';
import { buildWhatsappOrderMessage } from '@/features/checkout/orderMessage';
import type { Business } from '@/types/business';
import type { TemplateProps } from '@/types/template';
import { PharmacyQuantity } from './PharmacyItemRow';

interface ChemistOrderDrawerProps extends Pick<TemplateProps, 'cart' | 'onTrackEvent'> {
  business: Pick<Business, 'id' | 'name' | 'whatsapp_number' | 'upi_vpa' | 'upi_mcc' | 'accepting_orders' | 'instant_upi' | 'auto_accept'>;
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
  const [customerPhone, setCustomerPhone] = useState('');
  const [details, setDetails] = useState({ delivery: '', pickup: '' });
  const [note, setNote] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const checkout = useCheckout();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const shopPhone = normalizeIndianPhone(business.whatsapp_number);
  const hasItems = cart.items.length > 0;
  const detailLabel = mode === 'delivery' ? 'Delivery Address / Landmark' : 'Pickup Time';
  const detail = details[mode].trim();
  const fulfillmentAddress = detail ? `${fulfillment[mode]} - ${detailLabel}: ${detail}` : fulfillment[mode];

  const prescriptionNote = [
    `Fulfillment: ${fulfillment[mode]}`,
    detail && `${detailLabel}: ${detail}`,
    "I'll attach my doctor's prescription in this chat for the pharmacist to verify.",
    note.trim() && `Pharmacist Note: ${note.trim()}`,
  ].filter(Boolean).join('\n');

  const prescriptionUrl = shopPhone && !hasItems && attachPrescription
    ? buildWhatsAppBookingUrl({ businessName: business.name, phone: shopPhone, customerName: name, note: prescriptionNote, serviceNames: ['Prescription Medicine Order'] })
    : null;

  async function handleCartOrder(paymentMode: 'later' | 'upi') {
    if (!hasItems || isSubmitting) return;
    const trimmedName = name.trim();
    const trimmedPhone = customerPhone.trim();
    const trimmedNote = note.trim();
    const phoneDigits = trimmedPhone.replace(/\D/g, '');

    if (!shopPhone) return setErrorMessage('WhatsApp ordering is unavailable for this store.');
    if (!trimmedName) return setErrorMessage('Please enter your name.');
    if (phoneDigits.length < 10 || phoneDigits.length > 15) return setErrorMessage('Please enter a valid WhatsApp number.');

    setIsSubmitting(true);
    setErrorMessage(null);

    const rxNote = attachPrescription ? "I'll attach my doctor's prescription in this chat." : undefined;
    const combinedNote = [rxNote, trimmedNote || undefined].filter(Boolean).join('\n') || null;

    try {
      const order = await checkout.place({
        business_id: business.id,
        expected_paise: Math.round(cart.subtotal*100),
        require_gateway: business.instant_upi===true,
        customer_name: trimmedName,
        customer_phone: trimmedPhone,
        delivery_address: fulfillmentAddress,
        customer_note: combinedNote,
        items: cart.items.map(({ item, selectedVariant, quantity }) => ({
          item_id: item.id,
          variant_id: selectedVariant?.id ?? null,
          quantity,
        })),
      }, paymentMode);

      const message = buildWhatsappOrderMessage(order, {
        businessName: business.name,
        customerName: trimmedName,
        customerPhone: trimmedPhone,
        deliveryAddress: fulfillmentAddress,
        note: combinedNote || undefined,
        lines: cart.items.map(({ item, selectedVariant, quantity, unitPrice }) => ({
          name: selectedVariant ? `${item.name} (${selectedVariant.name})` : item.name,
          quantity,
          unitPrice,
        })),
      });

      setIsSubmitting(false);
      checkout.finish(order, whatsappUrl(shopPhone, message));
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Could not place the order. Please try again.');
      setIsSubmitting(false);
    }
  }

  return (
    <BottomSheet isOpen={isOpen} onClose={onClose} title="Pharmacy order" footer={
      <div className="space-y-2">
        {hasItems && (
          <p className="flex justify-between gap-3 text-sm font-semibold">
            <span>{attachPrescription ? 'OTC subtotal' : 'Subtotal'}</span>
            <span className="tabular-nums">{formatINR(cart.subtotal)}</span>
          </p>
        )}
        {errorMessage && (
          <p role="alert" className="rounded-sm border border-red-200 bg-red-50 px-3 py-2 text-sm font-medium text-red-700">
            {errorMessage}
          </p>
        )}
        {!shopPhone ? (
          <p className="text-sm text-slate-600">WhatsApp ordering is unavailable.</p>
        ) : hasItems ? (
          <CheckoutActions business={business} busy={isSubmitting} payable={cart.subtotal > 0} saved={checkout.saved}
            submit={handleCartOrder} onWhatsapp={() => onTrackEvent('whatsapp_click')} reset={() => { checkout.reset(); cart.clearCart(); onClose(); }} />
        ) : prescriptionUrl ? (
          <a href={prescriptionUrl} target="_blank" rel="noopener noreferrer"
            onClick={() => onTrackEvent('whatsapp_click')} className={action}>
            <MessageCircle size={17} aria-hidden="true" /> Continue on WhatsApp
          </a>
        ) : (
          <button type="button" disabled className={action}>Continue on WhatsApp</button>
        )}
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
            {(['delivery', 'pickup'] as const).map((option) => (
              <button type="button" key={option} aria-pressed={mode === option}
                onClick={() => setMode(option)} className={choice}>{fulfillment[option]}</button>
            ))}
          </div>
        </fieldset>
        <label className="block">Customer Name
          <input type="text" autoComplete="name" value={name}
            onChange={(event) => setName(event.target.value)} className={field} />
        </label>
        {hasItems && (
          <label className="block">
            Your WhatsApp number <span className="text-red-700">*</span>
            <input type="tel" inputMode="tel" autoComplete="tel" value={customerPhone}
              onChange={(event) => setCustomerPhone(event.target.value)} className={field} />
          </label>
        )}
        <label className="block">{detailLabel}
          <input type="text" autoComplete={mode === 'delivery' ? 'street-address' : 'off'} value={details[mode]}
            onChange={(event) => {
              const value = event.target.value;
              setDetails((previous) => ({ ...previous, [mode]: value }));
            }} className={field} />
        </label>
        <label className="block">Pharmacist Note
          <textarea rows={2} placeholder="Optional" value={note}
            onChange={(event) => setNote(event.target.value)} className={field} />
        </label>
      </div>
    </BottomSheet>
  );
}

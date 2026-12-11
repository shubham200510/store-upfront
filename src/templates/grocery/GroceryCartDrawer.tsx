import { MessageCircle } from 'lucide-react';
import { useState } from 'react';
import { BottomSheet } from '@/components/animations/BottomSheet';
import { useVerifiedCheckout } from '@/components/shared/useVerifiedCheckout';
import { formatINR } from '@/lib/format';
import {
  buildWhatsappOrderMessage,
  buildWhatsappUrl,
  markWhatsappOpened,
} from '@/services/orders';
import type { Business } from '@/types/business';
import type { TemplateProps } from '@/types/template';
import { BasketQuantity } from './GroceryItemRow';

interface GroceryCartDrawerProps extends Pick<TemplateProps, 'cart' | 'onTrackEvent'> {
  business: Pick<Business, 'id' | 'name' | 'whatsapp_number'>;
  isOpen: boolean;
  onClose: () => void;
}

const modes = { delivery: 'Home Delivery', pickup: 'Store Pickup' } as const;
const fieldClass = 'mt-1 w-full rounded-sm border border-[#D2E0D4] bg-white px-3 py-2 text-base font-normal focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#166534]';

export function GroceryCartDrawer({ business, cart, onTrackEvent, isOpen, onClose }: GroceryCartDrawerProps) {
  const [mode, setMode] = useState<keyof typeof modes>('delivery');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [details, setDetails] = useState({ delivery: '', pickup: '' });
  const [note, setNote] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const shopPhone = business.whatsapp_number?.trim();
  const checkout = useVerifiedCheckout(isOpen && Boolean(shopPhone) && cart.items.length > 0);
  const detailLabel = mode === 'delivery' ? 'House/Society Address' : 'Pickup Time';
  const detail = details[mode].trim();
  const fulfillmentAddress = detail ? `${modes[mode]} - ${detailLabel}: ${detail}` : modes[mode];

  async function handleSendOrder() {
    if (cart.items.length === 0 || isSubmitting) return;

    const trimmedName = customerName.trim();
    const trimmedPhone = customerPhone.trim();
    const trimmedNote = note.trim();
    const phoneDigits = trimmedPhone.replace(/\D/g, '');

    if (!shopPhone) return setErrorMessage('WhatsApp ordering is unavailable for this store.');
    if (!trimmedName) return setErrorMessage('Please enter your name.');
    if (phoneDigits.length < 10 || phoneDigits.length > 15) return setErrorMessage('Please enter a valid WhatsApp number.');

    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      const order = await checkout.submit({
        business_id: business.id,
        customer_name: trimmedName,
        customer_phone: trimmedPhone,
        delivery_address: fulfillmentAddress,
        customer_note: trimmedNote || null,
        items: cart.items.map(({ item, selectedVariant, quantity }) => ({
          item_id: item.id,
          variant_id: selectedVariant?.id ?? null,
          quantity,
        })),
      });

      const message = buildWhatsappOrderMessage(order, {
        businessName: business.name,
        customerName: trimmedName,
        customerPhone: trimmedPhone,
        deliveryAddress: fulfillmentAddress,
        note: trimmedNote || undefined,
        lines: cart.items.map(({ item, selectedVariant, quantity, unitPrice }) => ({
          name: selectedVariant ? `${item.name} (${selectedVariant.name})` : item.name,
          quantity,
          unitPrice,
        })),
      });

      await markWhatsappOpened(order.order_id);
      onTrackEvent('whatsapp_click');
      setIsSubmitting(false);
      window.location.href = buildWhatsappUrl(shopPhone, message);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Could not place the order. Please try again.');
      setIsSubmitting(false);
    }
  }

  return (
    <BottomSheet isOpen={isOpen} onClose={onClose} title="Your basket" footer={cart.items.length > 0 ? (
      <div className="space-y-3">
        {checkout.verification}
        <div className="flex justify-between gap-3 text-sm font-semibold">
          <span>Subtotal</span>
          <span className="tabular-nums">{formatINR(cart.subtotal)}</span>
        </div>
        {shopPhone ? (
          <button type="button" onClick={() => void handleSendOrder()} disabled={isSubmitting || !checkout.ready}
            className="flex min-h-12 w-full items-center justify-center gap-2 rounded-sm bg-[#166534] px-3 text-sm font-semibold text-white hover:bg-[#14532D] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2">
            <MessageCircle size={17} aria-hidden="true" />
            {isSubmitting ? 'Creating order...' : 'Send Grocery Order on WhatsApp'}
          </button>
        ) : <p className="text-sm text-stone-600">WhatsApp ordering is unavailable.</p>}
      </div>
    ) : undefined}>
      {cart.items.length === 0 ? <p className="text-sm text-stone-600">Your basket is empty.</p> : (
        <>
          <ul aria-label="Items in your basket" className="divide-y divide-[#D2E0D4] border-b border-[#D2E0D4]">
            {cart.items.map(({ item, selectedVariant, unitPrice, quantity }) => {
              const label = selectedVariant ? `${item.name} (${selectedVariant.name})` : item.name;
              return (
                <li key={JSON.stringify([item.id, selectedVariant?.id])} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0 text-sm">
                    <p className="break-words font-semibold">{item.name}</p>
                    {selectedVariant && <p className="text-xs text-stone-600">{selectedVariant.name}</p>}
                    <p className="mt-1 font-medium tabular-nums">{formatINR(Math.round(unitPrice * 100) * quantity / 100)}</p>
                  </div>
                  <BasketQuantity label={label} quantity={quantity} canIncrease={item.in_stock}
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
                {(['delivery', 'pickup'] as const).map((option) => (
                  <button type="button" key={option} aria-pressed={mode === option} onClick={() => setMode(option)}
                    className="min-h-11 rounded-full border border-[#A7C2AD] px-3 text-sm aria-pressed:bg-[#DCEDE0] aria-pressed:text-[#17552E] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2">{modes[option]}</button>
                ))}
              </div>
            </fieldset>

            <label className="block">
              Customer Name <span className="text-red-700">*</span>
              <input type="text" autoComplete="name" value={customerName}
                onChange={(event) => setCustomerName(event.target.value)} className={fieldClass} />
            </label>

            <label className="block">
              Your WhatsApp number <span className="text-red-700">*</span>
              <input type="tel" inputMode="tel" autoComplete="tel" value={customerPhone}
                onChange={(event) => setCustomerPhone(event.target.value)} className={fieldClass} />
            </label>

            <label className="block">
              {detailLabel}
              <input type="text" value={details[mode]} className={fieldClass}
                onChange={(event) => {
                  const value = event.target.value;
                  setDetails((previous) => ({ ...previous, [mode]: value }));
                }} />
            </label>

            <label className="block">
              Order Note
              <textarea rows={2} placeholder="Brand preference or substitute instructions" value={note}
                onChange={(event) => setNote(event.target.value)} className={fieldClass} />
            </label>

            {errorMessage && (
              <p role="alert" className="rounded-sm border border-red-200 bg-red-50 px-3 py-2 text-sm font-medium text-red-700">
                {errorMessage}
              </p>
            )}
          </div>
        </>
      )}
    </BottomSheet>
  );
}
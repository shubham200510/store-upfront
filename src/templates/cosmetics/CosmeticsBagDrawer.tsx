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
import { BeautyQuantity } from './CosmeticsProductCard';

interface CosmeticsBagDrawerProps extends Pick<TemplateProps, 'cart' | 'onTrackEvent'> {
  business: Pick<Business, 'id' | 'name' | 'whatsapp_number'>;
  isOpen: boolean;
  onClose: () => void;
}

const modes = { pickup: 'Store Pickup', delivery: 'Local Delivery' } as const;
const fieldClass = 'mt-1 w-full rounded-sm border border-[#EBDDE0] bg-white px-3 py-2 text-base font-normal focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#111111]';

export function CosmeticsBagDrawer({ business, cart, onTrackEvent, isOpen, onClose }: CosmeticsBagDrawerProps) {
  const [mode, setMode] = useState<keyof typeof modes>('pickup');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [details, setDetails] = useState({ pickup: '', delivery: '' });
  const [note, setNote] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const shopPhone = business.whatsapp_number?.trim();
  const checkout = useVerifiedCheckout(isOpen && Boolean(shopPhone) && cart.items.length > 0);
  const detailLabel = mode === 'pickup' ? 'Pickup Time' : 'Delivery Area';
  const detail = details[mode].trim();
  const fulfillmentAddress = [modes[mode], detail && `${detailLabel}: ${detail}`].filter(Boolean).join(' — ');

  async function handleSendOrder() {
    if (cart.items.length === 0) return;

    const trimmedName = customerName.trim();
    const trimmedPhone = customerPhone.trim();
    const trimmedNote = note.trim();
    const phoneDigits = trimmedPhone.replace(/\D/g, '');

    if (!shopPhone) {
      setErrorMessage('WhatsApp ordering is unavailable for this store.');
      return;
    }

    if (!trimmedName) {
      setErrorMessage('Please enter your name.');
      return;
    }

    if (phoneDigits.length < 10 || phoneDigits.length > 15) {
      setErrorMessage('Please enter a valid WhatsApp number.');
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      const order = await checkout.submit({
        business_id: business.id,
        customer_name: trimmedName,
        customer_phone: trimmedPhone,
        delivery_address: fulfillmentAddress || null,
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
        deliveryAddress: fulfillmentAddress || undefined,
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
    <BottomSheet isOpen={isOpen} onClose={onClose} title="Your shopping bag" footer={cart.items.length > 0 ? (
      <div className="space-y-3">
        {checkout.verification}
        <div className="flex justify-between gap-3 text-sm font-semibold">
          <span>Subtotal</span>
          <span className="tabular-nums">{formatINR(cart.subtotal)}</span>
        </div>

        {shopPhone ? (
          <button
            type="button"
            onClick={handleSendOrder}
            disabled={isSubmitting || !checkout.ready}
            className="flex min-h-12 w-full items-center justify-center gap-2 rounded-sm bg-[#111111] px-3 text-sm font-semibold text-white hover:bg-[#4F303A] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
          >
            <MessageCircle size={17} aria-hidden="true" />
            {isSubmitting ? 'Creating order...' : 'Send Order on WhatsApp'}
          </button>
        ) : (
          <p className="text-sm text-stone-600">WhatsApp ordering is unavailable.</p>
        )}
      </div>
    ) : undefined}>
      {cart.items.length === 0 ? <p className="text-sm text-stone-600">Your bag is empty.</p> : (
        <>
          <ul aria-label="Items in your bag" className="divide-y divide-[#EBDDE0] border-b border-[#EBDDE0]">
            {cart.items.map(({ item, selectedVariant, unitPrice, quantity }) => {
              const label = selectedVariant ? `${item.name} (${selectedVariant.name})` : item.name;
              return (
                <li key={JSON.stringify([item.id, selectedVariant?.id])} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0 text-sm">
                    <p className="break-words font-semibold">{item.name}</p>
                    {selectedVariant && <p className="text-xs text-stone-600">{selectedVariant.name}</p>}
                    <p className="mt-1 font-medium tabular-nums">{formatINR(Math.round(unitPrice * 100) * quantity / 100)}</p>
                  </div>
                  <BeautyQuantity label={label} quantity={quantity} canIncrease={item.in_stock}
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
                {(['pickup', 'delivery'] as const).map((option) => (
                  <button type="button" key={option} aria-pressed={mode === option} onClick={() => setMode(option)}
                    className="min-h-11 rounded-full border border-[#B999A2] px-3 text-sm aria-pressed:bg-[#F6E2E7] aria-pressed:text-[#111111] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2">{modes[option]}</button>
                ))}
              </div>
            </fieldset>

            <label className="block">
              Customer Name <span className="text-red-700">*</span>
              <input
                type="text"
                autoComplete="name"
                value={customerName}
                onChange={(event) => setCustomerName(event.target.value)}
                className={fieldClass}
              />
            </label>

            <label className="block">
              Your WhatsApp number <span className="text-red-700">*</span>
              <input
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                value={customerPhone}
                onChange={(event) => setCustomerPhone(event.target.value)}
                className={fieldClass}
              />
            </label>

            <label className="block">
              {detailLabel}
              <input
                type="text"
                value={details[mode]}
                onChange={(event) => {
                  const value = event.target.value;
                  setDetails((previous) => ({ ...previous, [mode]: value }));
                }}
                className={fieldClass}
              />
            </label>

            <label className="block">
              Shade/Gift Note
              <textarea
                rows={2}
                placeholder="Shade or gift wrapping preferences"
                value={note}
                onChange={(event) => setNote(event.target.value)}
                className={fieldClass}
              />
            </label>

            {errorMessage && (
              <p className="rounded-sm border border-red-200 bg-red-50 px-3 py-2 text-sm font-medium text-red-700">
                {errorMessage}
              </p>
            )}
          </div>
        </>
      )}
    </BottomSheet>
  );
}
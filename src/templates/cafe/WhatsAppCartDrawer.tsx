import { useState } from 'react';
import { MessageCircle } from 'lucide-react';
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
import { QuantityStepper } from './MenuItemCard';

interface WhatsAppCartDrawerProps extends Pick<TemplateProps, 'cart' | 'onTrackEvent'> {
  business: Pick<Business, 'id' | 'name' | 'whatsapp_number'>;
  isOpen: boolean;
  onClose: () => void;
}

const fieldStyle = 'mt-1 w-full rounded-md border border-[#DED0C4] bg-white px-3 py-2.5 text-base focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#734124]';

export function WhatsAppCartDrawer({ business, cart, onTrackEvent, isOpen, onClose }: WhatsAppCartDrawerProps) {
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [tableOrAddress, setTableOrAddress] = useState('');
  const [note, setNote] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const shopPhone = business.whatsapp_number?.trim();
  const checkout = useVerifiedCheckout(isOpen && Boolean(shopPhone) && cart.items.length > 0);

  async function handleSendOrder() {
    if (cart.items.length === 0 || isSubmitting) return;

    const trimmedName = customerName.trim();
    const trimmedPhone = customerPhone.trim();
    const trimmedAddress = tableOrAddress.trim();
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
        delivery_address: trimmedAddress || null,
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
        deliveryAddress: trimmedAddress || undefined,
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
    <BottomSheet
      isOpen={isOpen}
      onClose={onClose}
      title="Your order"
      footer={cart.items.length > 0 ? (
        <div className="space-y-3">
          {checkout.verification}
          <div className="flex justify-between gap-4 text-sm font-semibold">
            <span>Subtotal</span>
            <span className="tabular-nums">{formatINR(cart.subtotal)}</span>
          </div>
          {shopPhone ? (
            <button
              type="button"
              onClick={handleSendOrder}
              disabled={isSubmitting || !checkout.ready}
              className="flex min-h-12 w-full items-center justify-center gap-2 rounded-md bg-[#30201B] px-3 text-center text-sm font-semibold text-white hover:bg-[#51352A] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#734124]"
            >
              <MessageCircle size={18} aria-hidden="true" />
              {isSubmitting ? 'Creating order...' : 'Send Order on WhatsApp'}
            </button>
          ) : <p className="text-sm text-stone-600">WhatsApp ordering is unavailable.</p>}
        </div>
      ) : undefined}
    >
      {cart.items.length === 0 ? (
        <p className="text-sm text-stone-600">Your order is empty.</p>
      ) : (
        <>
          <ul className="divide-y divide-[#DED0C4] border-b border-[#DED0C4]">
            {cart.items.map(({ item, selectedVariant, quantity, unitPrice }) => {
              const label = selectedVariant ? `${item.name} (${selectedVariant.name})` : item.name;
              const linePrice = (Math.round(unitPrice * 100) * quantity) / 100;
              return (
                <li key={JSON.stringify([item.id, selectedVariant?.id])} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0 text-sm">
                    <p className="break-words font-semibold">{item.name}</p>
                    {selectedVariant && <p className="text-xs text-stone-600">{selectedVariant.name}</p>}
                    <p className="mt-0.5 tabular-nums">{formatINR(linePrice)}</p>
                  </div>
                  <QuantityStepper
                    label={label}
                    quantity={quantity}
                    onDecrease={() => cart.updateQuantity(item.id, quantity - 1, selectedVariant?.id)}
                    onIncrease={() => cart.updateQuantity(item.id, quantity + 1, selectedVariant?.id)}
                    canIncrease={item.in_stock}
                  />
                </li>
              );
            })}
          </ul>

          <div className="space-y-3 pt-4 text-sm font-medium">
            <label className="block">
              Customer name <span className="text-red-700">*</span>
              <input
                type="text"
                autoComplete="name"
                value={customerName}
                onChange={(event) => setCustomerName(event.target.value)}
                className={fieldStyle}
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
                className={fieldStyle}
              />
            </label>

            <label className="block">
              Table number or takeaway <span className="font-normal text-stone-600">(optional)</span>
              <input
                type="text"
                value={tableOrAddress}
                onChange={(event) => setTableOrAddress(event.target.value)}
                className={fieldStyle}
              />
            </label>

            <label className="block">
              Special instructions <span className="font-normal text-stone-600">(optional)</span>
              <textarea
                rows={2}
                value={note}
                onChange={(event) => setNote(event.target.value)}
                className={fieldStyle}
              />
            </label>

            {errorMessage && (
              <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm font-medium text-red-700">
                {errorMessage}
              </p>
            )}
          </div>
        </>
      )}
    </BottomSheet>
  );
}
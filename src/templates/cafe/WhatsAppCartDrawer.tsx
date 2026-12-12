import { whatsappUrl } from '@/shared/lib/whatsapp';
import { tableFromUrl } from '@/shared/lib/qr';
import { CheckoutActions, useCheckout } from '@/features/checkout/CheckoutActions';
import { useState } from 'react';
import { BottomSheet } from '@/shared/animations/BottomSheet';
import { formatINR } from '@/shared/lib/format';
import { buildWhatsappOrderMessage } from '@/features/checkout/orderMessage';
import type { Business } from '@/types/business';
import type { TemplateProps } from '@/types/template';
import { QuantityStepper } from './MenuItemCard';

interface WhatsAppCartDrawerProps extends Pick<TemplateProps, 'cart' | 'onTrackEvent'> {
  business: Pick<Business, 'id' | 'name' | 'whatsapp_number' | 'upi_vpa' | 'upi_mcc' | 'accepting_orders' | 'instant_upi' | 'auto_accept'>;
  isOpen: boolean;
  onClose: () => void;
}

const fieldStyle = 'mt-1 w-full rounded-md border border-[#DED0C4] bg-white px-3 py-2.5 text-base focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#734124]';

export function WhatsAppCartDrawer({ business, cart, onTrackEvent, isOpen, onClose }: WhatsAppCartDrawerProps) {
  const table=tableFromUrl(window.location.search);
  const fast=!!(table && business.auto_accept);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [tableOrAddress, setTableOrAddress] = useState('');
  const [note, setNote] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const checkout = useCheckout();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const shopPhone = business.whatsapp_number?.trim();
  async function handleSendOrder(paymentMode: 'later' | 'upi') {
    if (cart.items.length === 0) return;

    const trimmedName = customerName.trim() || (fast?'Table '+table?.seat:'');
    const trimmedPhone = customerPhone.trim();
    const trimmedAddress = table?'Table '+table.seat:tableOrAddress.trim();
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
    if (!(fast && paymentMode==='later' && !trimmedPhone) && (phoneDigits.length < 10 || phoneDigits.length > 15)) {
      setErrorMessage('Enter your mobile number for this order.');
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      const order = await checkout.place({
        business_id: business.id,
        ...(table?{table_token:table.token,table_number:table.seat}:{}),
        expected_paise: Math.round(cart.subtotal*100),
        require_gateway: business.instant_upi===true,
        customer_name: trimmedName,
        customer_phone: trimmedPhone,
        delivery_address: trimmedAddress || null,
        customer_note: trimmedNote || null,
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
        deliveryAddress: trimmedAddress || undefined,
        note: trimmedNote || undefined,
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
    <BottomSheet
      isOpen={isOpen}
      onClose={onClose}
      title="Your order"
      footer={cart.items.length > 0 ? (
        <div className="space-y-3">
          <div className="flex justify-between gap-4 text-sm font-semibold">
            <span>Subtotal</span>
            <span className="tabular-nums">{formatINR(cart.subtotal)}</span>
          </div>
          {shopPhone ? (
            <CheckoutActions business={business} busy={isSubmitting} payable={cart.subtotal > 0} saved={checkout.saved}
            submit={handleSendOrder} onWhatsapp={() => onTrackEvent('whatsapp_click')} reset={() => { checkout.reset(); cart.clearCart(); onClose(); }} />
          ) : <p className="text-sm text-stone-600">WhatsApp ordering is unavailable.</p>}
        </div>
      ) : undefined}
    >
      {checkout.saved ? <p className="text-sm">Order sent directly to {business.name}.</p> : cart.items.length === 0 ? (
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
            {table && <p className="rounded-lg bg-emerald-50 px-3 py-2 font-semibold text-emerald-900">Table {table.seat} · {fast?'Pay later without filling a form':'Added from your QR'}</p>}
            {!fast && (
            <label className="block">
              Customer name <span className="text-red-700">*</span>
              <input
                type="text"
                autoComplete="name"
                value={customerName}
                onChange={(event) => setCustomerName(event.target.value)}
                className={fieldStyle}
              />
            </label>)}

            {(!fast||business.instant_upi||business.upi_vpa) && <label className="block">
              {fast?'Mobile number for UPI':'Your WhatsApp number *'}
              <input
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                value={customerPhone}
                onChange={(event) => setCustomerPhone(event.target.value)}
                className={fieldStyle}
              />
            </label>}

            {!table && <label className="block">
              Table number or takeaway <span className="font-normal text-stone-600">(optional)</span>
              <input
                type="text"
                value={tableOrAddress}
                onChange={(event) => setTableOrAddress(event.target.value)}
                className={fieldStyle}
              />
            </label>}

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

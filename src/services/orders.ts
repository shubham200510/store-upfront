import { publicCatalog } from '@/lib/supabase';
import { FunctionsHttpError } from '@supabase/supabase-js';
import type {
  CreateWhatsappOrderPayload,
  CreateWhatsappOrderResult,
} from '@/types/business';

export interface OrderMessageLine {
  name: string;
  quantity: number;
  unitPrice: number;
  addons?: Array<{ name: string; quantity: number }>;
}

export interface OrderMessageInput {
  businessName: string;
  customerName: string;
  customerPhone: string;
  deliveryAddress?: string;
  note?: string;
  lines: OrderMessageLine[];
}

export function createRequestId(): string {
  return crypto.randomUUID();
}

export async function submitWhatsappOrder(
  payload: CreateWhatsappOrderPayload,
  turnstileToken: string,
): Promise<CreateWhatsappOrderResult> {
  if (!publicCatalog) throw new Error('The storefront connection is misconfigured.');

  const { data, error } = await publicCatalog.functions.invoke<CreateWhatsappOrderResult>('create-whatsapp-order', {
    body: { payload, turnstileToken },
  });

  if (error || !data) {
    const detail: unknown = error instanceof FunctionsHttpError
      ? await error.context.json().catch(() => null) : null;
    const code = detail && typeof detail === 'object' && 'code' in detail ? detail.code : undefined;
    switch (code) {
      case 'store_order_limit':
        throw new Error('This store is receiving too many orders right now. Please try again later.');
      case 'phone_order_limit':
        throw new Error('Too many orders from this number. Please try again later.');
      case 'item_unavailable':
        throw new Error('An item in your cart is no longer available. Please review your cart.');
      case 'store_unavailable':
        throw new Error('Online ordering is unavailable for this store.');
      case 'verification_required':
      case 'verification_failed':
        throw new Error('Checkout verification expired or failed. Please try again.');
      case 'checkout_unavailable':
      case 'verification_unavailable':
        throw new Error('Checkout verification is temporarily unavailable. Please try again later.');
    }
    throw new Error('Could not place the order. Please try again.');
  }

  return data;
}

export async function markWhatsappOpened(orderId: string): Promise<void> {
  if (!publicCatalog) return;
  try {
    await publicCatalog.rpc('mark_order_whatsapp_opened', { target_order_id: orderId });
  } catch (error) {
    console.warn('Could not mark the order as opened.', error);
  }
}

export function buildWhatsappOrderMessage(
  order: CreateWhatsappOrderResult,
  input: OrderMessageInput,
): string {
  const lines = input.lines.map((line) => {
    const addons = line.addons?.length
      ? ` (+ ${line.addons.map((a) => `${a.name} x${a.quantity}`).join(', ')})`
      : '';
    return `• ${line.name} x${line.quantity}${addons}`;
  });

  const parts = [
    `New order ${order.order_number} for ${input.businessName}`,
    '',
    ...lines,
    '',
    `Total: ₹${order.grand_total}`,
    '',
    `Name: ${input.customerName}`,
    `Phone: ${input.customerPhone}`,
  ];

  if (input.deliveryAddress) parts.push(`Address: ${input.deliveryAddress}`);
  if (input.note) parts.push(`Note: ${input.note}`);

  return parts.join('\n');
}

export function buildWhatsappUrl(shopNumber: string, message: string): string {
  let digits = shopNumber.replace(/\D/g, '');
  if (digits.length === 10) digits = `91${digits}`;
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

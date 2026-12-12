import { publicCatalog } from '@/data/supabase';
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
  method: 'later' | 'upi' = 'later',
): Promise<CreateWhatsappOrderResult> {
  if (!publicCatalog) throw new Error('The storefront connection is misconfigured.');

  const { data, error } = await publicCatalog.rpc('place_store_order', { payload, method });

  if (error || !data) {
    const message = error?.message ?? '';
    if (message.includes('price changed')) throw new Error('A price changed. Check the latest menu and add the items again.');
    if (message.includes('Rescan')) throw new Error('Scan the current QR at your table to continue.');
    if (message.includes('Table order limit')) throw new Error('Too many orders at this table. Ask the shop for help.');
    if (message.includes('Phone required') || message.includes('Indian phone')) throw new Error('Enter a 10-digit Indian mobile number.');
    if (message.includes('already used')) throw new Error('This checkout was already used. Check your previous order before starting another.');
    if (message.includes('paused')) throw new Error('This shop has paused new orders.');
    if (message.includes('UPI')) throw new Error('UPI is unavailable for this order. Choose Place order.');
    if (message.includes('too many pending orders')) {
      throw new Error('Too many orders from this number. Please try again in an hour.');
    }
    if (message.includes('item not available')) {
      throw new Error('An item in your cart is no longer available. Please review your cart.');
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

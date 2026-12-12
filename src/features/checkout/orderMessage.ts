import type { CreateWhatsappOrderResult } from '@/types/business';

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

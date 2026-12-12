import type { CartItem } from '@/types/template';

interface WhatsAppOrderParams {
  businessName: string;
  phone: string;
  items: readonly CartItem[];
  customerName?: string;
  tableOrAddress?: string;
  note?: string;
}

interface WhatsAppBookingParams {
  businessName: string;
  phone: string;
  serviceNames: readonly string[];
  preferredDate?: string;
  preferredTime?: string;
  customerName: string;
  note?: string;
}

const rupees = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' });

export function normalizeIndianPhone(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  return digits.length === 10 ? `91${digits}` : digits;
}

export function whatsappUrl(phone: string, message: string): string {
  return `https://wa.me/${normalizeIndianPhone(phone)}?text=${encodeURIComponent(message)}`;
}

function optionalLine(label: string, value?: string): string[] {
  const text = value?.trim();
  return text ? [`${label}: ${text}`] : [];
}

export function buildWhatsAppOrderUrl(params: WhatsAppOrderParams): string {
  const { businessName, phone, items, customerName, tableOrAddress, note } = params;
  const orderLines = items.map(({ item, selectedVariant, quantity, unitPrice }) => {
    const variant = selectedVariant ? ` (${selectedVariant.name})` : '';
    const lineTotal = rupees.format((Math.round(unitPrice * 100) * quantity) / 100);
    return `${quantity} × ${item.name}${variant} — ${lineTotal}`;
  });
  const subtotalInPaise = items.reduce(
    (sum, item) => sum + Math.round(item.unitPrice * 100) * item.quantity,
    0,
  );

  return whatsappUrl(phone, [
    `Hello ${businessName}, I'd like to place an order.`,
    '',
    ...orderLines,
    '',
    `Subtotal: ${rupees.format(subtotalInPaise / 100)}`,
    ...optionalLine('Name', customerName),
    ...optionalLine('Table or address', tableOrAddress),
    ...optionalLine('Note', note),
  ].join('\n'));
}

export function buildWhatsAppBookingUrl(params: WhatsAppBookingParams): string {
  const { businessName, phone, serviceNames, preferredDate, preferredTime, customerName, note } = params;

  return whatsappUrl(phone, [
    `Hello ${businessName}, I'd like to ask about a booking.`,
    '',
    ...optionalLine('Services or plans', serviceNames.map((service) => service.trim()).filter(Boolean).join(', ')),
    ...optionalLine('Preferred date', preferredDate),
    ...optionalLine('Preferred time', preferredTime),
    ...optionalLine('Name', customerName),
    ...optionalLine('Note', note),
  ].join('\n'));
}

export function buildWhatsAppFeedbackUrl(businessName: string, phone: string): string {
  return whatsappUrl(phone, `Hello ${businessName}, I'd like to share some private feedback about my visit.`);
}

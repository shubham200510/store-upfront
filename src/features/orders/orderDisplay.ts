import type { OrderStatus } from '@/types/business';

export const statusLabels: Record<OrderStatus, string> = {
  pending_whatsapp: 'Pending WhatsApp',
  sent_to_whatsapp: 'New order',
  confirmed: 'Confirmed',
  preparing: 'Preparing',
  ready: 'Ready',
  completed: 'Completed',
  cancelled: 'Cancelled',
  expired: 'Expired',
};

export const statusStyles: Record<OrderStatus, string> = {
  pending_whatsapp: 'bg-amber-100 text-amber-800',
  sent_to_whatsapp: 'bg-blue-100 text-blue-800',
  confirmed: 'bg-indigo-100 text-indigo-800',
  preparing: 'bg-orange-100 text-orange-800',
  ready: 'bg-emerald-100 text-emerald-800',
  completed: 'bg-slate-100 text-slate-700',
  cancelled: 'bg-red-100 text-red-800',
  expired: 'bg-slate-100 text-slate-500',
};

export const nextActions: Partial<
  Record<OrderStatus, Array<{ label: string; status: OrderStatus }>>
> = {
  pending_whatsapp: [
    { label: 'Confirm', status: 'confirmed' },
    { label: 'Cancel', status: 'cancelled' },
  ],
  sent_to_whatsapp: [
    { label: 'Confirm', status: 'confirmed' },
    { label: 'Cancel', status: 'cancelled' },
  ],
  confirmed: [
    { label: 'Start preparing', status: 'preparing' },
    { label: 'Cancel', status: 'cancelled' },
  ],
  preparing: [
    { label: 'Mark ready', status: 'ready' },
    { label: 'Cancel', status: 'cancelled' },
  ],
  ready: [
    { label: 'Complete', status: 'completed' },
    { label: 'Cancel', status: 'cancelled' },
  ],
};

export function formatMoney(value: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(Number(value));
}

export function formatDate(value: string): string {
  return new Intl.DateTimeFormat('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'Asia/Kolkata',
  }).format(new Date(value));
}

export function whatsappUrl(phone: string, orderNumber: string): string {
  let digits = phone.replace(/\D/g, '');
  if (digits.length === 10) digits = `91${digits}`;

  const message = encodeURIComponent(
    `Hello, this is regarding your StoreUpfront order ${orderNumber}.`,
  );

  return `https://wa.me/${digits}?text=${message}`;
}

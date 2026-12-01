import { normalizeIndianPhone } from '@/lib/whatsapp';

export const AGENCY_NAME = 'Local Growth Kit';
export const AGENCY_PHONE_RAW = '9122775915';
export const AGENCY_PHONE_DISPLAY = '+91 91227 75915';
export const AGENCY_PHONE_HREF = `tel:+91${AGENCY_PHONE_RAW}`;
export const AGENCY_EMAIL = 'myselfshubham2005@gmail.com';

const configuredWhatsApp: unknown = import.meta.env.VITE_AGENCY_WHATSAPP;
const configuredNumber = typeof configuredWhatsApp === 'string' ? normalizeIndianPhone(configuredWhatsApp) : '';
export const AGENCY_WHATSAPP_NUMBER = /^[1-9]\d{7,14}$/.test(configuredNumber) ? configuredNumber : `91${AGENCY_PHONE_RAW}`;

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${AGENCY_WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

export function buildEmailUrl(subject: string, body: string): string {
  return `mailto:${AGENCY_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export const startShopUrl = buildWhatsAppUrl(`Hi ${AGENCY_NAME}, I’d like to launch a storefront for my business.`);

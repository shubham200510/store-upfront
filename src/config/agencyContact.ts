import { brand, supportEmail, supportPhone } from './legal';

export const AGENCY_NAME = brand;
export const AGENCY_PHONE_RAW = supportPhone;
export const AGENCY_PHONE_DISPLAY = '+91 '+supportPhone;
export const AGENCY_PHONE_HREF = `tel:+91${AGENCY_PHONE_RAW}`;
export const AGENCY_EMAIL = supportEmail;

export const AGENCY_WHATSAPP_NUMBER = `91${AGENCY_PHONE_RAW}`;

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${AGENCY_WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

export function buildEmailUrl(subject: string, body: string): string {
  return `mailto:${AGENCY_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export const startShopUrl = buildWhatsAppUrl(`Hi ${AGENCY_NAME}, I’d like to launch a storefront for my business.`);

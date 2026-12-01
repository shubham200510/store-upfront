import { THEME_PRESETS } from '@/config/themePresets';
import { DEMO_STOREFRONTS } from '@/lib/demoData';
import { normalizeIndianPhone } from '@/lib/whatsapp';
import { BUSINESS_CATEGORIES } from '@/types/business';
import type { BusinessCategory } from '@/types/business';

export const showcaseFilters = ['All 15', 'Food & Hospitality', 'Retail & Lifestyle', 'Services & Clinics', 'High-Ticket'] as const;
export type ShowcaseFilter = (typeof showcaseFilters)[number];

const categoryDetails = {
  cafe: { label: 'Cafe', filters: ['Food & Hospitality'], feature: 'QR menu and WhatsApp cart' },
  salon: { label: 'Salon', filters: ['Services & Clinics'], feature: 'Service booking and before-and-after previews' },
  sweet_shop: { label: 'Sweet Shop', filters: ['Food & Hospitality'], feature: 'Weight variants and bulk mithai inquiries' },
  cosmetics: { label: 'Cosmetics', filters: ['Retail & Lifestyle'], feature: 'Shade variants and product quick view' },
  gym: { label: 'Gym', filters: ['Services & Clinics'], feature: 'Membership plans and trial booking' },
  clothing: { label: 'Clothing', filters: ['Retail & Lifestyle'], feature: 'Size variants and a try-on bag' },
  grocery: { label: 'Grocery', filters: ['Retail & Lifestyle'], feature: 'Pack sizes and a quick reorder basket' },
  hotel: { label: 'Hotel', filters: ['Food & Hospitality', 'High-Ticket'], feature: 'Room rate plans and stay inquiries' },
  clinic: { label: 'Clinic', filters: ['Services & Clinics'], feature: 'Consultation options and appointment booking' },
  electronics: { label: 'Electronics', filters: ['Retail & Lifestyle', 'High-Ticket'], feature: 'Spec sheets and EMI inquiries' },
  chemist: { label: 'Chemist', filters: ['Retail & Lifestyle'], feature: 'Prescription sharing on WhatsApp' },
  bar: { label: 'Bar & Lounge', filters: ['Food & Hospitality'], feature: 'Pour sizes and private table booking' },
  dry_cleaner: { label: 'Dry Cleaner', filters: ['Services & Clinics'], feature: 'Doorstep pickup and a searchable rate card' },
  education: { label: 'School & Coaching', filters: ['Services & Clinics'], feature: 'Batch fees and free demo class booking' },
  real_estate: { label: 'Real Estate', filters: ['High-Ticket'], feature: 'Home loan EMI calculator and site visits' },
} satisfies Record<BusinessCategory, {
  label: string;
  filters: readonly Exclude<ShowcaseFilter, 'All 15'>[];
  feature: string;
}>;

const catalogByCategory = new Map(Object.values(DEMO_STOREFRONTS).map(data => [data.business.category, data] as const));

export const landingDemos = BUSINESS_CATEGORIES.flatMap(category => {
  const data = catalogByCategory.get(category);
  if (!data) return [];
  return [{
    ...categoryDetails[category], category,
    business: data.business,
    theme: THEME_PRESETS[category],
    featuredItem: data.sections.filter(section => section.is_active).flatMap(section => section.items).find(item => item.in_stock),
  }];
});

const fallbackAgencyPhone = '919999999999';

export function agencyWhatsAppUrl(message: string) {
  const configuredPhone: unknown = import.meta.env.VITE_AGENCY_WHATSAPP;
  const digits = typeof configuredPhone === 'string' ? normalizeIndianPhone(configuredPhone) : '';
  const phone = /^[1-9]\d{7,14}$/.test(digits) ? digits : fallbackAgencyPhone;
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}

export const startShopUrl = agencyWhatsAppUrl('Hi StoreUpfront, I’d like to launch a storefront for my business.');

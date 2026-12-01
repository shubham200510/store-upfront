import { DEMO_STOREFRONTS } from '@/lib/demoData';
import { formatINR } from '@/lib/format';
import { getPreviewItemPrice } from '../landingContent';

export const reelScenes = ['Scan & open', 'Choose & add', 'WhatsApp summary'] as const;
export const SCENE_MS = 3900;
export const REEL_MS = SCENE_MS * reelScenes.length;

const modes = {
  cafe: {
    label: 'Café ordering',
    slug: 'roast-house-cafe',
    itemName: 'Pepper Chicken Sandwich',
    qrLabel: 'Table 04',
    action: 'Choose a portion',
    choice: 'Full portion',
    alternate: 'Half portion',
    ticket: 'Table order',
    context: 'Table 04 · dine-in',
  },
  salon: {
    label: 'Salon bookings',
    slug: 'velvet-studio-salon',
    itemName: 'Clipper and Scissor Cut',
    qrLabel: 'Salon counter',
    action: 'Choose a service',
    choice: 'Haircut + Beard',
    alternate: 'Haircut only',
    ticket: 'Appointment request',
    context: '10:30 AM IST · preferred time',
  },
  clinic: {
    label: 'Clinic inquiries',
    slug: 'shanti-dental-care',
    itemName: 'Paediatric Dental Consultation',
    qrLabel: 'Reception desk',
    action: 'Choose a consultation slot',
    choice: '11:30 AM consultation',
    alternate: '04:00 PM consultation',
    ticket: 'Consultation request',
    context: '11:30 AM IST · preferred time',
  },
  coaching: {
    label: 'Coaching demo classes',
    slug: 'apex-scholars-academy',
    itemName: 'Class 10 Board Intensive',
    qrLabel: 'Admissions desk',
    action: 'Choose a demo class',
    choice: 'Weekend demo class',
    alternate: 'Weekday demo class',
    ticket: 'Demo class request',
    context: 'Saturday · 02:30 PM IST',
  },
  realestate: {
    label: 'Property inquiries',
    slug: 'aurelia-estates-advisory',
    itemName: 'Verandah House',
    qrLabel: 'Sales office',
    action: 'Choose your inquiry',
    choice: '2 BHK EMI inquiry',
    alternate: 'Schedule a site visit',
    ticket: 'Property inquiry',
    context: 'Verandah House · 2 BHK',
  },
} as const;

export type ProductReelMode = keyof typeof modes;

export function getReelContent(mode: ProductReelMode) {
  const content = modes[mode];
  const demo = DEMO_STOREFRONTS[content.slug];
  const item = demo.sections.filter(section => section.is_active).flatMap(section => section.items)
    .find(entry => entry.in_stock && entry.name === content.itemName);

  return {
    ...content,
    businessName: demo.business.name,
    cover: demo.business.cover_image_url,
    price: mode === 'cafe' && item ? formatINR(getPreviewItemPrice(item)) : null,
  };
}

export type ProductReelContent = ReturnType<typeof getReelContent>;

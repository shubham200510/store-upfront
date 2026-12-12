import { isSupabaseConfigured } from '@/data/supabase';
import type { AnalyticsEventType, Business, BusinessStorefrontData, GalleryOffer, Item, Section } from '@/types/business';
import { emptySummary, type BusinessWorkspace, type AnalyticsSummary } from '@/types/workspace';

const events: readonly AnalyticsEventType[] = [
  'qr_menu_scan', 'qr_review_scan', 'whatsapp_click', 'call_click', 'maps_click',
];

interface DemoData {
  businesses: Map<string, Business>;
  sections: Map<string, Section>;
  items: Map<string, Item>;
  gallery: Map<string, GalleryOffer>;
  stats: Map<string, AnalyticsSummary>;
}

let demoData: Promise<DemoData> | undefined;

export function demo(): Promise<DemoData> {
  return demoData ??= import('./storefronts/index').then(({ DEMO_STOREFRONTS }) => {
    const store: DemoData = { businesses: new Map(), sections: new Map(), items: new Map(), gallery: new Map(), stats: new Map() };
    Object.values(structuredClone(DEMO_STOREFRONTS)).forEach(({ business, sections, offers, gallery }, index) => {
      store.businesses.set(business.id, business);
      sections.forEach(({ items, ...section }) => {
        store.sections.set(section.id, section);
        items.forEach((item) => store.items.set(item.id, item));
      });
      [...offers, ...gallery].forEach((entry) => store.gallery.set(entry.id, entry));
      const stats = emptySummary();
      const counts = index === 0 ? [126, 31, 24, 11, 38] : [84, 22, 41, 13, 19];
      events.forEach((event, offset) => { stats[event] = counts[offset]; });
      stats.total = counts.reduce((total, count) => total + count, 0);
      store.stats.set(business.id, stats);
    });
    return store;
  });
}

export function required<T>(row: T | undefined): T {
  if (!row) throw new Error('The requested record is unavailable.');
  return row;
}

export function tenantRecord<T extends { business_id: string }>(row: T | undefined, businessId: string): T {
  return required(row?.business_id === businessId ? row : undefined);
}

export function demoPatch<T extends { id: string }>(rows: Map<string, T>, id: string, changes: Partial<Omit<T, 'id'>>): T {
  const row = { ...required(rows.get(id)), ...changes };
  rows.set(id, row);
  return row;
}

export function tenantRows<T extends { business_id: string; sort_order: number }>(rows: Map<string, T>, businessId: string): T[] {
  return [...rows.values()].filter((row) => row.business_id === businessId)
    .sort((left, right) => left.sort_order - right.sort_order);
}

export function demoWorkspace(store: DemoData, businessId: string): BusinessWorkspace {
  return {
    business: required(store.businesses.get(businessId)),
    sections: tenantRows(store.sections, businessId),
    items: tenantRows(store.items, businessId),
    galleryOffers: tenantRows(store.gallery, businessId),
    analyticsSummary: store.stats.get(businessId) ?? emptySummary(),
  };
}

export async function getDemoStorefront(slug: string): Promise<BusinessStorefrontData | null> {
  if (isSupabaseConfigured) return null;
  const store = await demo();
  const business = [...store.businesses.values()].find((row) => row.slug === slug && row.is_active);
  if (!business) return null;

  const { sections, items, galleryOffers } = demoWorkspace(store, business.id);
  const media = galleryOffers.filter((entry) => entry.is_active);
  return {
    business,
    sections: sections.filter((section) => section.is_active).map((section) => ({
      ...section,
      items: items.filter((item) => item.section_id === section.id),
    })),
    offers: media.filter((entry) => entry.type === 'offer_banner'),
    gallery: media.filter((entry) => entry.type !== 'offer_banner'),
  };
}

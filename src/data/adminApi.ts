import { isSupabaseConfigured, supabase } from './supabase';
import type { AnalyticsEventType, Business, BusinessStorefrontData, GalleryOffer, Item, Section } from '@/types/business';
import type { OwnerSettings } from '../features/shops/businessSettings';
import { slugProblem } from '../features/storefront/reservedSlugs';

export type AnalyticsSummary = Record<AnalyticsEventType | 'total', number>;

export interface BusinessWorkspace {
  business: Business;
  sections: Section[];
  items: Item[];
  galleryOffers: GalleryOffer[];
  analyticsSummary: AnalyticsSummary;
}

type BusinessFields = Pick<Business,
  'slug' | 'name' | 'category' | 'tagline' | 'city' | 'address' | 'phone' | 'whatsapp_number'
  | 'instagram_url' | 'google_maps_url' | 'google_review_url' | 'logo_url' | 'cover_image_url'
  | 'is_active' | 'owner_user_id'>;

export type BusinessInput = BusinessFields & { id?: string; theme_config?: Business['theme_config'] };

type Upsert<Row extends { business_id: string }, Required extends keyof Row> =
  | (Pick<Row, Required> & Partial<Omit<Row, Required | 'id'>> & { id?: never })
  | (Partial<Omit<Row, 'id' | 'business_id'>> & { id: string; business_id: string });

type SectionInput = Upsert<Omit<Section, 'created_at'>, 'business_id' | 'title'>;
export type ItemInput = Upsert<Omit<Item, 'created_at' | 'updated_at'>, 'business_id' | 'section_id' | 'name' | 'price'>;
type GalleryOfferInput = Upsert<Omit<GalleryOffer, 'created_at'>, 'business_id' | 'type'>;

const events: readonly AnalyticsEventType[] = [
  'qr_menu_scan', 'qr_review_scan', 'whatsapp_click', 'call_click', 'maps_click',
];

function emptySummary(): AnalyticsSummary {
  return { qr_menu_scan: 0, qr_review_scan: 0, whatsapp_click: 0, call_click: 0, maps_click: 0, total: 0 };
}

function client() {
  if (!supabase) throw new Error('The Supabase connection settings are invalid.');
  return supabase;
}

type ApiResult<T> = { data: T | null; error: { message: string; code?: string } | null };

function readResult<T>({ data, error }: ApiResult<T>): T {
  if (error?.code === '23505') throw new Error('That slug is already in use.');
  if (error || data === null) throw new Error(error?.message ?? 'The requested record is unavailable.');
  return data;
}

async function fetchRows<T>(readPage: (offset: number, last: number) => PromiseLike<ApiResult<T[]>>) {
  const rows: T[] = [];
  const pageSize = 500;
  while (true) {
    const result = await readPage(rows.length, rows.length + pageSize - 1);
    if (rows.length > 0 && result.error?.code === 'PGRST103') return rows;
    const page = readResult(result);
    rows.push(...page);
    if (page.length < pageSize) return rows;
  }
}

interface DemoData {
  businesses: Map<string, Business>;
  sections: Map<string, Section>;
  items: Map<string, Item>;
  gallery: Map<string, GalleryOffer>;
  stats: Map<string, AnalyticsSummary>;
}

let demoData: Promise<DemoData> | undefined;

function demo(): Promise<DemoData> {
  return demoData ??= import('../fixtures/storefronts/index').then(({ DEMO_STOREFRONTS }) => {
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

function required<T>(row: T | undefined): T {
  if (!row) throw new Error('The requested record is unavailable.');
  return row;
}

function tenantRecord<T extends { business_id: string }>(row: T | undefined, businessId: string): T {
  return required(row?.business_id === businessId ? row : undefined);
}

function demoPatch<T extends { id: string }>(rows: Map<string, T>, id: string, changes: Partial<Omit<T, 'id'>>): T {
  const row = { ...required(rows.get(id)), ...changes };
  rows.set(id, row);
  return row;
}

function tenantRows<T extends { business_id: string; sort_order: number }>(rows: Map<string, T>, businessId: string): T[] {
  return [...rows.values()].filter((row) => row.business_id === businessId)
    .sort((left, right) => left.sort_order - right.sort_order);
}

function demoWorkspace(store: DemoData, businessId: string): BusinessWorkspace {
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

export async function fetchAllBusinesses(): Promise<Business[]> {
  if (isSupabaseConfigured) {
    const db = client();
    return fetchRows((offset, last) => db.from('businesses').select('*').order('name').order('id').range(offset, last));
  }
  return [...(await demo()).businesses.values()].sort((left, right) => left.name.localeCompare(right.name));
}

export async function applyCatalogStarter(businessId: string, titles: string[]): Promise<Section[]> {
  if (isSupabaseConfigured) return readResult(await client().rpc('apply_catalog_starter', {
    p_business_id: businessId, p_titles: titles,
  }));
  const store = await demo();
  required(store.businesses.get(businessId));
  if (tenantRows(store.sections, businessId).length) throw new Error('This catalog already has sections.');
  return titles.map((title, sort_order) => {
    const section = { id: crypto.randomUUID(), business_id: businessId, title, sort_order,
      subtitle: null, is_active: true, created_at: new Date().toISOString() };
    store.sections.set(section.id, section);
    return section;
  });
}

export async function fetchOwnerBusiness(userId: string): Promise<Business | null> {
  if (!isSupabaseConfigured) {
    return (await fetchAllBusinesses()).find((business) => business.owner_user_id === userId) ?? null;
  }
  const { data, error } = await client().from('businesses').select('*')
    .eq('owner_user_id', userId).order('name').order('id').limit(1).maybeSingle();
  if (error) throw new Error(error.message);
  return data;
}

async function fetchAnalytics(businessId: string): Promise<AnalyticsSummary> {
  const counts = readResult(await client().rpc('shop_event_counts', { p_business_id: businessId }));

  const summary = emptySummary();
  counts.forEach(({ event, count }) => {
    summary[event] = count;
    summary.total += count;
  });
  return summary;
}

export async function fetchBusinessWorkspace(businessId: string): Promise<BusinessWorkspace> {
  if (!isSupabaseConfigured) return demoWorkspace(await demo(), businessId);
  const db = client();
  const [business, sections, items, galleryOffers, analyticsSummary] = await Promise.all([
    db.from('businesses').select('*').eq('id', businessId).single().then(readResult),
    fetchRows((from, to) => db.from('sections').select('*').eq('business_id', businessId).order('sort_order').order('id').range(from, to)),
    fetchRows((from, to) => db.from('items').select('*').eq('business_id', businessId).order('sort_order').order('id').range(from, to)),
    fetchRows((from, to) => db.from('gallery_offers').select('*').eq('business_id', businessId).order('sort_order').order('id').range(from, to)),
    fetchAnalytics(businessId),
  ]);
  return { business, sections, items, galleryOffers, analyticsSummary };
}

export async function upsertBusiness({ id, ...fields }: BusinessInput): Promise<Business> {
  const problem = slugProblem(fields.slug);
  if (problem) throw new Error(problem);

  if (isSupabaseConfigured) {
    const table = client().from('businesses');
    const query = id ? table.update(fields).eq('id', id) : table.insert(fields);
    return readResult(await query.select().single());
  }

  const { businesses } = await demo();
  if ([...businesses.values()].some((row) => row.slug === fields.slug && row.id !== id)) {
    throw new Error('That slug is already in use.');
  }

  const now = new Date().toISOString();
  if (id) return demoPatch(businesses, id, { ...fields, updated_at: now });

  const business: Business = {
    id: crypto.randomUUID(), bio: null, timings: {},
    theme_config: {}, created_at: now, updated_at: now, ...fields,
  };
  businesses.set(business.id, business);
  return business;
}

/** Owner-facing profile, hours and colour changes. Slug, category, status and owner are never sent. */
export async function updateBusinessSettings(id: string, fields: OwnerSettings): Promise<Business> {
  if (isSupabaseConfigured) {
    return readResult(await client().from('businesses').update(fields).eq('id', id).select().single());
  }
  return demoPatch((await demo()).businesses, id, { ...fields, updated_at: new Date().toISOString() });
}

export async function toggleBusinessActive(id: string, isActive: boolean): Promise<Business> {
  if (isSupabaseConfigured) {
    return readResult(await client().from('businesses').update({ is_active: isActive }).eq('id', id).select().single());
  }
  return demoPatch((await demo()).businesses, id, { is_active: isActive, updated_at: new Date().toISOString() });
}

export async function upsertSection(payload: SectionInput): Promise<Section> {
  if (payload.id !== undefined) {
    const { id, business_id, ...fields } = payload;
    if (isSupabaseConfigured) {
      return readResult(await client().from('sections').update(fields).eq('business_id', business_id).eq('id', id).select().single());
    }
    const { sections } = await demo();
    tenantRecord(sections.get(id), business_id);
    return demoPatch(sections, id, fields);
  }
  if (isSupabaseConfigured) return readResult(await client().from('sections').insert(payload).select().single());

  const store = await demo();
  required(store.businesses.get(payload.business_id));
  const section: Section = {
    subtitle: null, sort_order: 0, is_active: true, ...payload,
    id: crypto.randomUUID(), created_at: new Date().toISOString(),
  };
  store.sections.set(section.id, section);
  return section;
}

export async function deleteSection(businessId: string, id: string): Promise<void> {
  if (isSupabaseConfigured) {
    readResult(await client().from('sections').delete().eq('business_id', businessId).eq('id', id).select('id').single());
    return;
  }
  const store = await demo();
  tenantRecord(store.sections.get(id), businessId);
  store.sections.delete(id);
  for (const [itemId, item] of store.items) if (item.section_id === id) store.items.delete(itemId);
}

export async function upsertItem(payload: ItemInput): Promise<Item> {
  if (payload.id !== undefined) {
    const { id, business_id, ...fields } = payload;
    if (isSupabaseConfigured) return readResult(await client().from('items').update(fields).eq('business_id', business_id).eq('id', id).select().single());

    const store = await demo();
    const item = tenantRecord(store.items.get(id), business_id);
    const section = required(store.sections.get(fields.section_id ?? item.section_id));
    if (section.business_id !== business_id) throw new Error('Choose a section for this business.');
    return demoPatch(store.items, id, { ...fields, updated_at: new Date().toISOString() });
  }
  if (isSupabaseConfigured) return readResult(await client().from('items').insert(payload).select().single());

  const store = await demo();
  const section = required(store.sections.get(payload.section_id));
  if (section.business_id !== payload.business_id) throw new Error('Choose a section for this business.');
  const now = new Date().toISOString();
  const item: Item = {
    description: null, unit_label: null, image_url: null, is_veg: null, is_bestseller: false,
    in_stock: true, metadata: {}, sort_order: 0, ...payload, id: crypto.randomUUID(),
    created_at: now, updated_at: now,
  };
  store.items.set(item.id, item);
  return item;
}

export function toggleItemStock(businessId: string, id: string, inStock: boolean): Promise<Item> {
  return upsertItem({ id, business_id: businessId, in_stock: inStock });
}

export async function deleteItem(businessId: string, id: string): Promise<void> {
  if (isSupabaseConfigured) {
    readResult(await client().from('items').delete().eq('business_id', businessId).eq('id', id).select('id').single());
    return;
  }
  const { items } = await demo();
  tenantRecord(items.get(id), businessId);
  items.delete(id);
}

export async function upsertGalleryOffer(payload: GalleryOfferInput): Promise<GalleryOffer> {
  if (payload.id !== undefined) {
    const { id, business_id, ...fields } = payload;
    if (isSupabaseConfigured) {
      return readResult(await client().from('gallery_offers').update(fields).eq('business_id', business_id).eq('id', id).select().single());
    }
    const { gallery } = await demo();
    tenantRecord(gallery.get(id), business_id);
    return demoPatch(gallery, id, fields);
  }
  if (isSupabaseConfigured) return readResult(await client().from('gallery_offers').insert(payload).select().single());

  const store = await demo();
  required(store.businesses.get(payload.business_id));
  const entry: GalleryOffer = {
    title: null, subtitle: null, image_url: null, secondary_image_url: null, is_active: true, sort_order: 0,
    ...payload, id: crypto.randomUUID(), created_at: new Date().toISOString(),
  };
  store.gallery.set(entry.id, entry);
  return entry;
}

export async function deleteGalleryOffer(businessId: string, id: string): Promise<void> {
  if (isSupabaseConfigured) {
    readResult(await client().from('gallery_offers').delete().eq('business_id', businessId).eq('id', id).select('id').single());
    return;
  }
  const { gallery } = await demo();
  tenantRecord(gallery.get(id), businessId);
  gallery.delete(id);
}

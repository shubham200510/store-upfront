import type { MenuEntry } from '@/types/shopTools';
import { client, readResult } from './query';
import { isSupabaseConfigured } from './supabase';
import { demo, demoPatch, required, tenantRows, tenantRecord } from '@/fixtures/demoStore';
import type { Section, Item, GalleryOffer } from '@/types/business';

type Upsert<Row extends { business_id: string }, Required extends keyof Row> =
  | (Pick<Row, Required> & Partial<Omit<Row, Required | 'id'>> & { id?: never })
  | (Partial<Omit<Row, 'id' | 'business_id'>> & { id: string; business_id: string });

type SectionInput = Upsert<Omit<Section, 'created_at'>, 'business_id' | 'title'>;
export type ItemInput = Upsert<Omit<Item, 'created_at' | 'updated_at'>, 'business_id' | 'section_id' | 'name' | 'price'>;
type GalleryOfferInput = Upsert<Omit<GalleryOffer, 'created_at'>, 'business_id' | 'type'>;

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

export function importReviewedMenu(shop: string, rows: MenuEntry[]) {
  return client().rpc('import_reviewed_menu', { p_shop: shop, p_rows: rows });
}

export function updateStock(shop: string, id: string, version: string, next: boolean) {
  return client().from('items').update({ in_stock: next }).eq('business_id', shop)
    .eq('id', id).eq('updated_at', version).eq('in_stock', !next).select('*').maybeSingle();
}

export function readStock(shop: string, id: string) {
  return client().from('items').select('*').eq('business_id', shop).eq('id', id).maybeSingle();
}

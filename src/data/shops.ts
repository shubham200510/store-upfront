import { client, fetchRows, readResult } from './query';
import { isSupabaseConfigured } from './supabase';
import { emptySummary, type AnalyticsSummary, type BusinessWorkspace } from '@/types/workspace';
import { demo, demoPatch, demoWorkspace } from '@/fixtures/demoStore';
import type { Business, OwnerSettings } from '@/types/business';
import { slugProblem } from '../config/reservedSlugs';

type BusinessFields = Pick<Business,
  'slug' | 'name' | 'category' | 'tagline' | 'city' | 'address' | 'phone' | 'whatsapp_number'
  | 'instagram_url' | 'google_maps_url' | 'google_review_url' | 'logo_url' | 'cover_image_url'
  | 'is_active' | 'owner_user_id'>;

export type BusinessInput = BusinessFields & { id?: string; theme_config?: Business['theme_config'] };

export async function fetchAllBusinesses(): Promise<Business[]> {
  if (isSupabaseConfigured) {
    const db = client();
    return fetchRows((offset, last) => db.from('businesses').select('*').order('name').order('id').range(offset, last));
  }
  return [...(await demo()).businesses.values()].sort((left, right) => left.name.localeCompare(right.name));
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

export function setOrderAvailability(shop: string, accepting: boolean) {
  return client().from('businesses').update({ accepting_orders: accepting }).eq('id', shop).select().single();
}

export function ownerDay(shop: string) {
  return client().rpc('owner_day', { p_shop: shop });
}

export function tableCode(shop: string, seat: number, reset: boolean) {
  return client().rpc('table_code', { p_shop: shop, p_seat: seat, p_reset: reset });
}

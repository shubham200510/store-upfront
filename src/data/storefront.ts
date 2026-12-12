import { allowed } from '@/shared/lib/consent';
import { isSupabaseConfigured, supabase } from './supabase';
import { guest } from './query';
import type { AnalyticsEventType, Business, BusinessStorefrontData } from '@/types/business';

async function getDemoStorefront(slug: string): Promise<BusinessStorefrontData | null> {
  const { getDemoStorefront: readStorefront } = await import('@/fixtures/demoStore');
  return readStorefront(slug);
}

export async function resolveActiveBusiness(slug: string, signal: AbortSignal): Promise<Pick<Business,'id'|'slug'|'google_review_url'> | null> {
  if (!isSupabaseConfigured) {
    const demo = await getDemoStorefront(slug);
    return demo?.business.is_active ? demo.business : null;
  }

  const { data, error } = await guest()
    .from('businesses')
    .select('id,slug,google_review_url')
    .eq('slug', slug)
    .eq('is_active', true)
    .abortSignal(signal)
    .maybeSingle();

  if (error) throw new Error('Unable to load business details. Please try again.');
  return data;
}

export async function loadStorefront(slug: string, signal: AbortSignal, previous?: BusinessStorefrontData) {
  if (!isSupabaseConfigured) return getDemoStorefront(slug);
  const { data, error } = await guest().rpc('read_storefront', {
    p_slug: slug, p_revision: previous?.revision ?? null,
  }).abortSignal(signal);
  if (error) throw new Error('Unable to load this storefront. Please try again.');
  if (!data) return null;
  if ('unchanged' in data) {
    if (previous?.business.slug === slug) return previous;
    throw new Error('Reload the shop to refresh your catalog.');
  }
  return { ...data, business: { ...data.business, owner_user_id: null } };
}

export async function recordBusinessEvent(businessId: string, eventType: AnalyticsEventType): Promise<void> {
  if (!supabase || !allowed('analytics')) return;

  try {
    const { error } = await supabase.rpc('record_analytics_event', {
      p_business_id: businessId,
      p_event_type: eventType,
      p_referrer: null,
    });
    if (error) console.warn('Could not record the storefront event.', error.message);
  } catch (error) {
    console.warn('Could not record the storefront event.', error);
  }
}


export function sellerDetails(slug: string, signal: AbortSignal) {
  return guest().from('businesses').select('name,address,slug,city,whatsapp_number,phone')
    .eq('is_active', true).eq('slug', slug).abortSignal(signal).maybeSingle();
}

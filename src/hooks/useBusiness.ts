import { useCallback, useEffect, useState } from 'react';
import { isSupabaseConfigured, publicCatalog, supabase } from '@/lib/supabase';
import type {
  AnalyticsEventType,
  Business,
  BusinessStorefrontData,
  Item,
  ItemAddon,
} from '@/types/business';
import type { TrackEventFn } from '@/types/template';

type BusinessState =
  | { status: 'loading' | 'not_found'; data: null; errorMessage: null }
  | { status: 'ready'; data: BusinessStorefrontData; errorMessage: null }
  | { status: 'error'; data: null; errorMessage: string };

const loading: BusinessState = { status: 'loading', data: null, errorMessage: null };
const notFound: BusinessState = { status: 'not_found', data: null, errorMessage: null };

// Keep this list aligned with the anon column grant in the foundation-hardening migration.
// owner_user_id is deliberately private and must never be shipped in a public storefront response.
const publicBusinessFields = 'id,slug,name,category,tagline,bio,address,city,phone,whatsapp_number,instagram_url,google_review_url,google_maps_url,logo_url,cover_image_url,theme_config,timings,is_active,created_at,updated_at' as const;

async function getDemoStorefront(slug: string): Promise<BusinessStorefrontData | null> {
  const { getDemoStorefront: readStorefront } = await import('@/lib/adminApi');
  return readStorefront(slug);
}

function getClient() {
  if (!publicCatalog) throw new Error('The storefront connection is misconfigured.');
  return publicCatalog;
}

export async function resolveActiveBusiness(slug: string, signal: AbortSignal): Promise<Business | null> {
  if (!isSupabaseConfigured) {
    const demo = await getDemoStorefront(slug);
    return demo?.business.is_active ? demo.business : null;
  }

  const { data, error } = await getClient()
    .from('businesses')
    .select(publicBusinessFields)
    .eq('slug', slug)
    .eq('is_active', true)
    .abortSignal(signal)
    .maybeSingle();

  if (error) throw new Error('Unable to load business details. Please try again.');
  return data ? { ...data, owner_user_id: null } : null;
}

async function loadStorefront(slug: string, signal: AbortSignal): Promise<BusinessStorefrontData | null> {
  if (!isSupabaseConfigured) {
    const demo = await getDemoStorefront(slug);
    return demo?.business.is_active ? demo : null;
  }

  const business = await resolveActiveBusiness(slug, signal);
  if (!business || signal.aborted) return null;

  const client = getClient();
  const [sections, items, addons, media] = await Promise.all([
    client.from('sections').select('*').eq('business_id', business.id).eq('is_active', true)
      .order('sort_order').order('id').abortSignal(signal),
    client.from('items').select('*').eq('business_id', business.id)
      .order('sort_order').order('id').abortSignal(signal),
    client.from('item_addons').select('*').eq('business_id', business.id).eq('is_active', true)
      .order('sort_order').order('id').abortSignal(signal),
    client.from('gallery_offers').select('*').eq('business_id', business.id).eq('is_active', true)
      .order('sort_order').order('id').abortSignal(signal),
  ]);

  if (sections.error || items.error || addons.error || media.error) {
    throw new Error('Unable to load this storefront\u2019s content. Please try again.');
  }

  const addonsByItem = new Map<string, ItemAddon[]>();
  for (const addon of addons.data) {
    const itemAddons = addonsByItem.get(addon.item_id);
    if (itemAddons) {
      itemAddons.push(addon);
    } else {
      addonsByItem.set(addon.item_id, [addon]);
    }
  }

  const itemsBySection = new Map<string, Item[]>();
  for (const item of items.data) {
    const itemWithAddons: Item = { ...item, addons: addonsByItem.get(item.id) ?? [] };
    const sectionItems = itemsBySection.get(item.section_id);
    if (sectionItems) {
      sectionItems.push(itemWithAddons);
    } else {
      itemsBySection.set(item.section_id, [itemWithAddons]);
    }
  }

  return {
    business,
    sections: sections.data.map((section) => ({
      ...section,
      items: itemsBySection.get(section.id) ?? [],
    })),
    offers: media.data.filter((entry) => entry.type === 'offer_banner'),
    gallery: media.data.filter((entry) => entry.type === 'gallery_photo' || entry.type === 'before_after'),
  };
}

export async function recordBusinessEvent(businessId: string, eventType: AnalyticsEventType): Promise<void> {
  if (!supabase) return;

  try {
    const { error } = await supabase.from('analytics_events').insert({
      business_id: businessId,
      event_type: eventType,
      referrer: typeof document === 'undefined' ? null : document.referrer || null,
    });
    if (error) console.warn('Could not record the storefront event.', error.message);
  } catch (error) {
    console.warn('Could not record the storefront event.', error);
  }
}

export function useBusiness(slug: string | undefined): BusinessState & { trackEvent: TrackEventFn } {
  const [resolved, setResolved] = useState<{ slug: string; state: BusinessState }>();
  const state = !slug ? notFound : resolved?.slug === slug ? resolved.state : loading;
  const businessId = state.data?.business.id;

  useEffect(() => {
    if (!slug) return;

    const controller = new AbortController();
    const timeout = window.setTimeout(() => {
      controller.abort();
      setResolved({ slug, state: { status: 'error', data: null, errorMessage: 'The store took too long to respond. Reload to try again.' } });
    }, 10000);
    void loadStorefront(slug, controller.signal).then(
      (data) => {
        if (controller.signal.aborted) return;
        setResolved({ slug, state: data ? { status: 'ready', data, errorMessage: null } : notFound });
      },
      (error: unknown) => {
        if (controller.signal.aborted) return;
        const errorMessage = error instanceof Error ? error.message : 'Unable to load this storefront.';
        setResolved({ slug, state: { status: 'error', data: null, errorMessage } });
      },
    ).finally(() => window.clearTimeout(timeout));

    return () => {
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [slug]);

  // Live catalogue: refetch quietly when the owner changes anything, plus a 30-second safety refresh.
  useEffect(() => {
    if (!slug || !businessId || !publicCatalog) return;

    const client = publicCatalog;
    let disposed = false;
    let activeRefresh: AbortController | null = null;
    let debounce: number | undefined;

    const refresh = () => {
      activeRefresh?.abort();
      const current = new AbortController();
      activeRefresh = current;

      void loadStorefront(slug, current.signal).then(
        (data) => {
          if (disposed || current.signal.aborted) return;
          setResolved({ slug, state: data ? { status: 'ready', data, errorMessage: null } : notFound });
        },
        (error: unknown) => {
          // A failed background refresh keeps the last good catalogue on screen.
          if (!current.signal.aborted) console.warn('Could not refresh the storefront.', error);
        },
      );
    };

    const scheduleRefresh = () => {
      window.clearTimeout(debounce);
      debounce = window.setTimeout(refresh, 400);
    };

    const filter = `business_id=eq.${businessId}`;
    const channel = client
      .channel(`storefront:${businessId}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'items', filter }, scheduleRefresh)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'sections', filter }, scheduleRefresh)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'item_addons', filter }, scheduleRefresh)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'gallery_offers', filter }, scheduleRefresh)
      .subscribe();

    const fallback = window.setInterval(refresh, 30000);

    return () => {
      disposed = true;
      window.clearTimeout(debounce);
      window.clearInterval(fallback);
      activeRefresh?.abort();
      void client.removeChannel(channel);
    };
  }, [slug, businessId]);

  const trackEvent = useCallback<TrackEventFn>((eventType) => {
    if (businessId) void recordBusinessEvent(businessId, eventType);
  }, [businessId]);

  return { ...state, trackEvent };
}

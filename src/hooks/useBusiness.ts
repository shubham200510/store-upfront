import { useCallback, useEffect, useRef, useState } from 'react';
import { pollWhileVisible } from '@/lib/pollWhileVisible';
import { normalizeCatalogMedia } from '@/lib/catalogMedia';
import { analyticsChoice } from '@/lib/analyticsConsent';
import { isDemoMode, supabase } from '@/lib/supabase';
import type { AnalyticsEventType, Business, BusinessStorefrontData } from '@/types/business';
import type { TrackEventFn } from '@/types/template';

type BusinessState =
  | { status: 'loading' | 'not_found'; data: null; errorMessage: null }
  | { status: 'ready'; data: BusinessStorefrontData; errorMessage: string | null }
  | { status: 'error'; data: null; errorMessage: string };

const loading: BusinessState = { status: 'loading', data: null, errorMessage: null };
const notFound: BusinessState = { status: 'not_found', data: null, errorMessage: null };

async function getDemoStorefront(slug: string): Promise<BusinessStorefrontData | null> {
  const { getDemoStorefront: readStorefront } = await import('@/lib/adminApi');
  return readStorefront(slug);
}

function getClient() {
  if (!supabase) throw new Error('The storefront connection is misconfigured.');
  return supabase;
}

export async function resolveActiveBusiness(slug: string, signal: AbortSignal): Promise<Business | null> {
  if (isDemoMode) {
    const demo = await getDemoStorefront(slug);
    return demo?.business.is_active ? demo.business : null;
  }

  const { data, error } = await getClient().from('businesses')
    .select('*').eq('slug', slug).eq('is_active', true).abortSignal(signal).maybeSingle();
  if (error) throw new Error('Unable to load business details. Please try again.');
  return data;
}

async function loadStorefront(slug: string, signal: AbortSignal): Promise<BusinessStorefrontData | null> {
  if (isDemoMode) return getDemoStorefront(slug);
  const { data, error } = await getClient().rpc('get_storefront_snapshot', { p_slug: slug }).abortSignal(signal);
  if (error) throw new Error('Unable to load the storefront.');
  return data;
}

export async function recordBusinessEvent(businessId: string, eventType: AnalyticsEventType): Promise<void> {
  if (!supabase || analyticsChoice() !== 'accepted') return;
  try {
    const { error } = await supabase.from('analytics_events').insert({ business_id: businessId, event_type: eventType });
    if (error) console.warn('Could not record the storefront event.', error.message);
  } catch (error) {
    console.warn('Could not record the storefront event.', error);
  }
}

export function useBusiness(slug: string | undefined) {
  const [resolved, setResolved] = useState<{ slug: string; state: BusinessState }>();
  const poll = useRef<ReturnType<typeof pollWhileVisible> | null>(null);
  const state = !slug ? notFound : resolved?.slug === slug ? resolved.state : loading;
  const businessId = state.data?.business.id;

  useEffect(() => {
    if (!slug) return;
    let lastSnapshot: string | undefined;
    let lastData: BusinessStorefrontData | null = null;

    async function refresh(signal: AbortSignal) {
      if (!slug) return;
      const data = await loadStorefront(slug, signal);
      if (signal.aborted) return;
      const snapshot = JSON.stringify(data);
      if (snapshot !== lastSnapshot) {
        lastData = data && normalizeCatalogMedia(data);
        lastSnapshot = snapshot;
      }
      const currentData = lastData;
      setResolved(previous => {
        if (previous?.slug === slug && previous.state.data === currentData
          && previous.state.errorMessage === null) return previous;
        return { slug, state: currentData ? { status: 'ready', data: currentData, errorMessage: null } : notFound };
      });
    }

    function onError(offline: boolean) {
      if (!slug) return;
      const message = offline ? 'You are offline.' : 'The storefront could not refresh.';
      setResolved({
        slug,
        state: lastData
          ? { status: 'ready', data: lastData, errorMessage: message + ' Prices and stock will refresh when the connection returns.' }
          : { status: 'error', data: null, errorMessage: message + ' Try reconnecting or retry the request.' },
      });
    }

    if (isDemoMode || !supabase) {
      const controller = new AbortController();
      void refresh(controller.signal).catch(() => {
        if (!controller.signal.aborted) onError(false);
      });
      return () => controller.abort();
    }

    const active = pollWhileVisible({ interval: 5000, refresh, onError });
    poll.current = active;
    return () => {
      active.stop();
      poll.current = null;
    };
  }, [slug]);

  const refresh = useCallback(() => poll.current?.refreshNow(), []);
  const trackEvent = useCallback<TrackEventFn>((eventType) => {
    if (businessId) void recordBusinessEvent(businessId, eventType);
  }, [businessId]);

  return { ...state, refresh, trackEvent };
}

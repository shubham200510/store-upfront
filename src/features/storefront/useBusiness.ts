import { publicCatalog } from '@/data/supabase';
import {cachedCatalog,saveCatalog} from '@/features/storefront/offline';
import { useCallback, useEffect, useState } from 'react';
import { loadStorefront, recordBusinessEvent } from '@/data/storefront';
import type { BusinessStorefrontData } from '@/types/business';
import type { TrackEventFn } from '@/types/template';

type BusinessState =
  | { status: 'loading' | 'not_found'; data: null; errorMessage: null }
  | { status: 'ready'; data: BusinessStorefrontData; errorMessage: null }
  | { status: 'error'; data: null; errorMessage: string };

const loading: BusinessState = { status: 'loading', data: null, errorMessage: null };
const notFound: BusinessState = { status: 'not_found', data: null, errorMessage: null };

export function useBusiness(slug: string | undefined): BusinessState & { trackEvent: TrackEventFn; cached:boolean } {
  const [savedSlug,setSavedSlug]=useState<string>();
  const [resolved, setResolved] = useState<{ slug: string; state: BusinessState }>();
  const state = !slug ? notFound : resolved?.slug === slug ? resolved.state : loading;
  const businessId = state.data?.business.id;
  const snapshot = state.data;

  useEffect(() => {
    if (!slug) return;

    const recover=()=>{
      const cached=cachedCatalog(slug);
      if(!cached)return false;
      setSavedSlug(slug);
      setResolved({slug,state:{status:'ready',data:cached,errorMessage:null}});
      return true;
    };
    if(!navigator.onLine&&recover())return;
    const controller = new AbortController();
    const timeout = window.setTimeout(() => {
      controller.abort();
      if(recover())return;
      setResolved({ slug, state: { status: 'error', data: null, errorMessage: 'The store took too long to respond. Reload to try again.' } });
    }, 10000);
    void loadStorefront(slug, controller.signal).then(
      (data) => {
        if (controller.signal.aborted) return;
        setSavedSlug(undefined);
        saveCatalog(slug,data);
        setResolved({ slug, state: data ? { status: 'ready', data, errorMessage: null } : notFound });
      },
      (error: unknown) => {
        if (controller.signal.aborted) return;
        if(recover())return;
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
    if (!slug || !snapshot || !businessId || !publicCatalog) return;

    const client = publicCatalog;
    let latest = snapshot;
    let disposed = false;
    let activeRefresh: AbortController | null = null;
    let debounce: number | undefined;

    const refresh = () => {
      if (document.hidden || disposed || !navigator.onLine) return;
      if (activeRefresh) { pending = true; return; }
      const current = new AbortController();
      activeRefresh = current;

      const deadline = window.setTimeout(() => current.abort(), 10000);
      void loadStorefront(slug, current.signal, latest).then(
        (data) => {
          if (disposed || current.signal.aborted) return;
          setSavedSlug(undefined);
          if(data===latest)return;
          saveCatalog(slug,data);
          if (data) latest = data;
          setResolved({ slug, state: data ? { status: 'ready', data, errorMessage: null } : notFound });
        },
        (error: unknown) => {
          // A failed background refresh keeps the last good catalogue on screen.
          if (!current.signal.aborted) console.warn('Could not refresh the storefront.', error);
        },
      ).finally(() => {
        window.clearTimeout(deadline);
        activeRefresh = null;
        if (pending && !disposed) { pending = false; scheduleRefresh(); }
      });
    };

    let pending = false;
    const scheduleRefresh = () => {
      window.clearTimeout(debounce);
      debounce = window.setTimeout(refresh, 400);
    };

    const filter = `business_id=eq.${businessId}`;
    const channel = client
      .channel(`storefront:${businessId}`)
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'storefront_versions', filter }, scheduleRefresh)
      .subscribe();

    const fallback = window.setInterval(refresh, 30000);
    window.addEventListener('online', refresh);
    document.addEventListener('visibilitychange', scheduleRefresh);

    return () => {
      disposed = true;
      window.clearTimeout(debounce);
      window.clearInterval(fallback);
      window.removeEventListener('online', refresh);
      document.removeEventListener('visibilitychange', scheduleRefresh);
      activeRefresh?.abort();
      void client.removeChannel(channel);
    };
  }, [slug, businessId]);

  const trackEvent = useCallback<TrackEventFn>((eventType) => {
    if (businessId) void recordBusinessEvent(businessId, eventType);
  }, [businessId]);

  return { ...state, trackEvent,cached:!!slug&&slug===savedSlug };
}

import { allowed } from '@/shared/lib/consent';
import { createClient } from '@supabase/supabase-js';
import type { Database } from '@/types/database';

const url: unknown = import.meta.env.VITE_SUPABASE_URL;
const anonKey: unknown = import.meta.env.VITE_SUPABASE_ANON_KEY;
const supabaseUrl = typeof url === 'string' ? url.trim() : '';
const supabaseAnonKey = typeof anonKey === 'string' ? anonKey.trim() : '';

export const isSupabaseConfigured: boolean = Boolean(supabaseUrl && supabaseAnonKey);

const fetchWithAnalyticsKeepalive: typeof fetch = (input, init) => {
  const requestUrl = input instanceof Request ? input.url : input;
  if (init?.method === 'POST' && new URL(requestUrl).pathname.endsWith('/rest/v1/rpc/record_analytics_event')) {
    if (!allowed('analytics')) return Promise.resolve(new Response(null, {status:204}));
    return fetch(input, { ...init, keepalive: true, referrerPolicy: 'no-referrer' });
  }
  return fetch(input, init);
};

function initializeSupabase(publicReads = false) {
  if (!isSupabaseConfigured) return null;

  try {
    return createClient<Database>(supabaseUrl, supabaseAnonKey, {
      ...(publicReads ? { accessToken: async () => null } : {}),
      auth: { flowType: 'pkce' },
      global: { fetch: fetchWithAnalyticsKeepalive },
    });
  } catch {
    return null;
  }
}

export const supabase = initializeSupabase();
// Published catalog queries use the guest role even while an owner session is renewing.
export const publicCatalog = initializeSupabase(true);

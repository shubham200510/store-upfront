import { createAuthStorage } from './authStorage';
import { createClient } from '@supabase/supabase-js';
import type { BusinessOwnerInvitation, ClientProfile } from '@/types/clientAuth';
import type { AnalyticsEvent, Business, BusinessStorefrontData, GalleryOffer, Item, Section, StoreOrder } from '@/types/business';

type Table<Row, RequiredOnInsert extends keyof Row> = {
  Row: { [Column in keyof Row]: Row[Column] };
  Insert: Pick<Row, RequiredOnInsert> & Partial<Omit<Row, RequiredOnInsert>>;
  Update: Partial<Row>;
  Relationships: [];
};

type Database = {
  public: {
    Tables: {
      orders: Table<StoreOrder, 'business_id'>;
      businesses: Table<Business, 'slug' | 'name' | 'category' | 'whatsapp_number'>;
      sections: Table<Section, 'business_id' | 'title'>;
      items: Table<Item, 'business_id' | 'section_id' | 'name' | 'price'>;
      gallery_offers: Table<GalleryOffer, 'business_id' | 'type'>;
      analytics_events: Table<AnalyticsEvent, 'business_id' | 'event_type'>;
      client_profiles: Table<ClientProfile, 'id'>;
      business_owner_invitations: Table<BusinessOwnerInvitation, 'business_id' | 'email'>;
    };
    Views: Record<string, never>;
    Functions: {
      get_recent_store_orders: { Args: { p_business_id: string }; Returns: StoreOrder[] };
      get_storefront_snapshot: { Args: { p_slug: string }; Returns: BusinessStorefrontData | null };
      submit_store_order: { Args: { p_business_id: string; p_request_id: string; p_lines: Array<{ item_id: string; variant_id: string | null; quantity: number; expected_price: number }> }; Returns: string };
      claim_matching_business: { Args: Record<string, never>; Returns: number };
      set_business_owner_invitation: { Args: { p_business_id: string; p_email: string | null }; Returns: undefined };
    };
  };
};

const url: unknown = import.meta.env.VITE_SUPABASE_URL;
const anonKey: unknown = import.meta.env.VITE_SUPABASE_ANON_KEY;
const supabaseUrl = typeof url === 'string' ? url.trim() : '';
const supabaseAnonKey = typeof anonKey === 'string' ? anonKey.trim() : '';

export const isSupabaseConfigured: boolean = Boolean(supabaseUrl && supabaseAnonKey);

export const isDemoMode = !isSupabaseConfigured && import.meta.env.DEV && import.meta.env.VITE_ENABLE_DEMO === 'true';

const fetchSupabase: typeof fetch = (input, init) => {
  const requestUrl = input instanceof Request ? input.url : input;
  const pathname = new URL(requestUrl).pathname;
  if (init?.method === 'POST' && pathname.endsWith('/rest/v1/analytics_events')) {
    return fetch(input, { ...init, keepalive: true });
  }
  if (pathname.startsWith('/rest/v1/')) return fetch(input, { ...init, cache: 'no-store' });
  return fetch(input, init);
};

function initializeSupabase() {
  if (!isSupabaseConfigured) return null;

  try {
    return createClient<Database>(supabaseUrl, supabaseAnonKey, {
      auth: {
        ...createAuthStorage(supabaseUrl),
        flowType: 'pkce',
        autoRefreshToken: true,
        detectSessionInUrl: ['/manage', '/super-admin', '/reset-password'].includes(window.location.pathname),
      },
      global: { fetch: fetchSupabase },
    });
  } catch {
    return null;
  }
}

export const supabase = initializeSupabase();

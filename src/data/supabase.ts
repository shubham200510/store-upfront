import { allowed } from '../shared/lib/consent';
import type { Board } from '@/features/queue/queue';
import { createClient } from '@supabase/supabase-js';
import type { MenuEntry, Receipt } from '@/types/shopTools';
import type { ShopOps, ConsolePlan, Collection, DayStats, PlatformPreferences } from '@/types/console';
import type { BusinessOwnerInvitation, ClientProfile } from '@/types/clientAuth';
import type {   
  CreateWhatsappOrderPayload,
  AnalyticsEvent,
  Business, BusinessStorefrontData, StoreVersion, StoreLayout,
  CreateWhatsappOrderResult,
  Customer,
  GalleryOffer,
  Item,
  ItemAddon,
  Order,
  OrderLine,
  OrderLineAddon,
  OrderStatus,
  Section,
} from '@/types/business';

type Table<Row, RequiredOnInsert extends keyof Row> = {
  Row: { [Column in keyof Row]: Row[Column] };
  Insert: Pick<Row, RequiredOnInsert> & Partial<Omit<Row, RequiredOnInsert>>;
  Update: Partial<Row>;
  Relationships: [];
};

export type CareSettings={business_id:string;receptionist:boolean;earning:boolean;goal:number;reward:string};
export type StampCard={business_id:string;customer_id:string;active:boolean;stamps:number;redeemed:number};
export type Callback={business_id:string;message_id:string;phone:string;created_at:string;state:string};
type Database = {
  public: {
    Tables: {
      care_settings:Table<CareSettings,'business_id'>;
      stamp_cards:Table<StampCard,'business_id'|'customer_id'>;
      care_inbox:Table<Callback,'business_id'|'message_id'>;
      website_enquiries: Table<{ id:string; phone:string; category:string; created_at:string; contacted:boolean },'phone'|'category'>;
      storefront_versions: Table<StoreVersion, 'business_id'>;
      storefront_layout_history: Table<{ business_id:string;version:number;previous_layout:StoreLayout;layout:StoreLayout;changed_at:string;changed_by:string }, 'business_id' | 'version'>;
      shop_operations: Table<ShopOps, 'business_id'>;
      platform_plans: Table<ConsolePlan, 'name' | 'monthly' | 'annual' | 'standees'>;
      published_plans: Table<ConsolePlan, 'name' | 'monthly' | 'annual' | 'standees'>;
      subscription_collections: Table<Collection, 'business_id' | 'amount' | 'reference'>;
      platform_preferences: Table<PlatformPreferences, 'id'>;
      businesses: Table<Business, 'slug' | 'name' | 'category' | 'whatsapp_number'>;
      sections: Table<Section, 'business_id' | 'title'>;
      items: Table<Item, 'business_id' | 'section_id' | 'name' | 'price'>;
      gallery_offers: Table<GalleryOffer, 'business_id' | 'type'>;
      analytics_events: Table<AnalyticsEvent, 'business_id' | 'event_type'>;
      client_profiles: Table<ClientProfile, 'id'>;
      business_owner_invitations: Table<BusinessOwnerInvitation, 'business_id' | 'email'>;
      item_addons: Table<ItemAddon, 'business_id' | 'item_id' | 'name'>;
      customers: Table<Customer, 'business_id' | 'name' | 'phone'>;
      orders: Table<Order, 'business_id' | 'order_number' | 'request_id' | 'customer_name' | 'customer_phone'>;
      order_lines: Table<OrderLine, 'order_id' | 'item_name' | 'quantity' | 'unit_price' | 'line_total'>;
      order_line_addons: Table<OrderLineAddon, 'order_line_id' | 'addon_name' | 'quantity' | 'unit_price' | 'total'>;
    };
    Views: Record<string, never>;
    Functions: {
      manage_care:{Args:{p_shop:string;p_action:string;p_data:Record<string,string|number|boolean>};Returns:undefined};
      queue_view:{Args:{p_shop:string;p_key:string|null;p_owner:boolean};Returns:Board|null};
      queue_manage:{Args:{p_shop:string;p_action:string;p_day:string;p_number:number|null;p_minutes:number};Returns:Board};
      queue_join:{Args:{p_shop:string;p_key:string;p_items:string[]};Returns:Board};
      queue_leave:{Args:{p_shop:string;p_key:string;p_cancel:boolean};Returns:Board};
      read_storefront: { Args: {p_slug:string;p_revision:string|null}; Returns: BusinessStorefrontData | {unchanged:true} | null };
      agency_directory:{Args:{p_search:string;p_categories:string[];p_filter:string;p_page:number;p_demos:boolean;p_overview:boolean};Returns:import('@/features/agency/useAgencyDirectory').DirectoryPage};
      publish_shop_layout: { Args: {p_shop:string;p_layout:StoreLayout;p_expected:number}; Returns: StoreVersion };
      annual_subscription_collections: { Args: Record<string, never>; Returns: number };
      request_callback: { Args: {p_phone:string;p_category:string}; Returns: undefined };
      owner_day: { Args: { p_shop: string }; Returns: DayStats };
      table_code: {Args:{p_shop:string;p_seat:number;p_reset:boolean};Returns:string};
      configure_quick_orders: {Args:{p_shop:string;p_enable:boolean};Returns:undefined};
      checkout_receipt: {Args:{p_shop:string;p_order:string;p_key:string};Returns:Receipt|null};
      checkout_progress: {Args:{p_shop:string;p_order:string;p_key:string};Returns:{status:OrderStatus;paid:boolean;number:string;total:number;gateway:boolean}|null};
      place_store_order: { Args: { payload: CreateWhatsappOrderPayload; method: 'later' | 'upi' }; Returns: CreateWhatsappOrderResult };
      confirm_bank_receipt: { Args: { p_shop: string; p_order: string; p_reference: string }; Returns: undefined };
      publish_plan_prices: { Args: Record<string, never>; Returns: undefined };
      import_reviewed_menu: { Args: { p_shop: string; p_rows: MenuEntry[] }; Returns: { sections: Section[]; items: Item[]; skipped: number } };
      order_receipt: { Args: { p_shop: string; p_order: string }; Returns: Receipt | null };
      apply_catalog_starter: { Args: { p_business_id: string; p_titles: string[] }; Returns: Section[] };
      shop_event_counts: { Args: { p_business_id: string }; Returns: { event: AnalyticsEvent['event_type']; count: number }[] };
      claim_matching_business: { Args: Record<string, never>; Returns: number };
      set_business_owner_invitation: { Args: { p_business_id: string; p_email: string | null }; Returns: undefined };
      create_whatsapp_order: { Args: { payload: CreateWhatsappOrderPayload }; Returns: CreateWhatsappOrderResult };
      record_analytics_event: { Args: { p_business_id: string; p_event_type: string; p_referrer: string | null }; Returns: undefined };
      mark_order_whatsapp_opened: { Args: { target_order_id: string }; Returns: undefined };
      update_order_status: { Args: { target_order_id: string; target_status: OrderStatus }; Returns: undefined };
    };
  };
};
  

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

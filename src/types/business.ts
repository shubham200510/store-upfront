export const BUSINESS_CATEGORIES = [
  'cafe',
  'salon',
  'sweet_shop',
  'cosmetics',
  'gym',
  'clothing',
  'grocery',
  'hotel',
  'clinic',
  'electronics',
  'chemist',
  'bar',
  'dry_cleaner',
  'education',
  'real_estate',
] as const;

export type BusinessCategory = (typeof BUSINESS_CATEGORIES)[number];

export const BUSINESS_CATEGORY_LABELS: Record<BusinessCategory, string> = {
  cafe: 'Café & Restaurant',
  salon: 'Salon',
  sweet_shop: 'Sweet Shop',
  cosmetics: 'Cosmetics',
  gym: 'Gym',
  clothing: 'Clothing Store',
  grocery: 'Grocery & Kirana',
  hotel: 'Hotel & Stay',
  clinic: 'Clinic & Healthcare',
  electronics: 'Electronics Store',
  chemist: 'Chemist & Pharmacy',
  bar: 'Bar & Lounge',
  dry_cleaner: 'Dry Cleaner & Laundry',
  education: 'School & Coaching',
  real_estate: 'Real Estate & Property',
};

export type AnalyticsEventType =
  | 'qr_menu_scan'
  | 'qr_review_scan'
  | 'whatsapp_click'
  | 'call_click'
  | 'maps_click';

export type GalleryOfferType = 'offer_banner' | 'gallery_photo' | 'before_after';

export interface ThemeConfig {
  template_key?: string;
  background?: string;
  text?: string;
  accent?: string;
  heading_font?: string;
  body_font?: string;
}

export const WEEKDAYS = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'] as const;

export type Weekday = (typeof WEEKDAYS)[number];

export interface DayHours {
  /** Local time in 24-hour HH:mm format. */
  open: string;
  close: string;
}

export interface BusinessTimings {
  timezone?: 'Asia/Kolkata';
  /** A null entry marks a closed day. An omitted entry has no configured hours. */
  hours?: Partial<Record<Weekday, DayHours | null>>;
}

export interface ItemVariant {
  id: string;
  name: string;
  price: number;
}

export interface ItemMetadata {
  variants?: ItemVariant[];
  gender?: 'women' | 'men' | 'unisex';
  duration_minutes?: number;
}

export interface Business {
  instant_upi?: boolean;
  auto_accept?: boolean;
  upi_vpa?: string | null;
  upi_mcc?: string | null;
  accepting_orders?: boolean;
  id: string;
  slug: string;
  name: string;
  category: BusinessCategory;
  tagline: string | null;
  bio: string | null;
  address: string | null;
  city: string | null;
  phone: string | null;
  whatsapp_number: string;
  instagram_url: string | null;
  google_review_url: string | null;
  google_maps_url: string | null;
  logo_url: string | null;
  cover_image_url: string | null;
  theme_config: ThemeConfig;
  timings: BusinessTimings;
  is_active: boolean;
  owner_user_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface Section {
  id: string;
  business_id: string;
  title: string;
  subtitle: string | null;
  sort_order: number;
  is_active: boolean;
  created_at: string;
}

export interface Item {
  id: string;
  business_id: string;
  section_id: string;
  name: string;
  description: string | null;
  price: number;
  unit_label: string | null;
  image_url: string | null;
  is_veg: boolean | null;
  is_bestseller: boolean;
  in_stock: boolean;
  metadata: ItemMetadata;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface GalleryOffer {
  id: string;
  business_id: string;
  type: GalleryOfferType;
  title: string | null;
  subtitle: string | null;
  image_url: string | null;
  secondary_image_url: string | null;
  is_active: boolean;
  sort_order: number;
  created_at: string;
}

export interface AnalyticsEvent {
  id: string;
  business_id: string;
  event_type: AnalyticsEventType;
  referrer: string | null;
  created_at: string;
}

export interface SectionWithItems extends Section {
  items: Item[];
}

export type StoreLayout = 'classic' | 'editorial' | 'market' | 'studio';

export interface StoreVersion {
  instant_upi:boolean;
  auto_accept:boolean;
  business_id: string;
  revision: string;
  layout: StoreLayout;
  layout_version: number;
}

export interface BusinessStorefrontData {
  layout?: StoreLayout;
  revision?: string;
  business: Business;
  sections: SectionWithItems[];
  offers: GalleryOffer[];
  gallery: GalleryOffer[];
}
export interface ItemAddon {
  id: string;
  business_id: string;
  item_id: string;
  name: string;
  price: number;
  is_active: boolean;
  max_quantity: number;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface Item {
  addons?: ItemAddon[];
}

export type OrderStatus =
  | 'pending_whatsapp'
  | 'sent_to_whatsapp'
  | 'confirmed'
  | 'preparing'
  | 'ready'
  | 'completed'
  | 'cancelled'
  | 'expired';

export interface Customer {
  id: string;
  business_id: string;
  auth_user_id: string | null;
  name: string;
  phone: string;
  whatsapp_number: string | null;
  address: string | null;
  created_at: string;
  updated_at: string;
  last_order_at: string | null;
}

export interface Order {
  gateway_id?: string | null;
  table_number?: number | null;
  payment_method?: 'later' | 'upi';
  received_at?: string | null;
  bank_reference?: string | null;
  payee_vpa?: string | null;
  payee_name?: string | null;
  payee_mcc?: string | null;
  id: string;
  business_id: string;
  customer_id: string | null;
  order_number: string;
  request_id: string;
  status: OrderStatus;
  channel: string;
  customer_name: string;
  customer_phone: string | null;
  delivery_address: string | null;
  customer_note: string | null;
  subtotal: number;
  addon_total: number;
  grand_total: number;
  currency: string;
  whatsapp_opened_at: string | null;
  confirmed_at: string | null;
  cancelled_at: string | null;
  expires_at: string;
  created_at: string;
  updated_at: string;
}

export interface OrderLine {
  id: string;
  order_id: string;
  item_id: string | null;
  item_name: string;
  quantity: number;
  unit_price: number;
  line_total: number;
  created_at: string;
}

export interface OrderLineAddon {
  id: string;
  order_line_id: string;
  addon_id: string | null;
  addon_name: string;
  quantity: number;
  unit_price: number;
  total: number;
  created_at: string;
}

export interface CreateWhatsappOrderPayload {
  expected_paise?: number;
  require_gateway?: boolean;
  table_token?:string;
  table_number?:number;
  business_id: string;
  customer_name: string;
  customer_phone: string;
  delivery_address?: string | null;
  customer_note?: string | null;
  request_id: string;
  items: Array<{
    item_id: string;
    variant_id?: string | null;
    quantity: number;
    addons?: Array<{
      addon_id: string;
      quantity: number;
    }>;
  }>;
}

export interface CreateWhatsappOrderResult {
  status?: OrderStatus;
  gateway?: boolean;
  received_at?: string | null;
  payee_vpa?: string | null;
  payee_name?: string | null;
  payee_mcc?: string | null;
  order_id: string;
  order_number: string;
  subtotal: number;
  addon_total: number;
  grand_total: number;
  expires_at: string;
}

/** Fields an owner may change from the dashboard. Slug, category, status and owner stay agency-controlled. */
export type OwnerSettings = Pick<Business,
  'name' | 'tagline' | 'bio' | 'city' | 'address' | 'phone' | 'whatsapp_number' | 'instagram_url'
  | 'google_maps_url' | 'google_review_url' | 'logo_url' | 'cover_image_url' | 'timings' | 'theme_config' | 'upi_vpa' | 'upi_mcc'>;

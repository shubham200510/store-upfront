import type { ItemVariant } from '@/types/business';

// Keep these fixtures aligned with supabase/seed.sql. The timestamps are fixed for local previews.
export const seededAt = '2026-01-01T00:00:00.000Z';

export const businessDefaults = {
  phone: null,
  instagram_url: null,
  google_review_url: null,
  google_maps_url: null,
  logo_url: null,
  owner_user_id: null,
  is_active: true,
  created_at: seededAt,
  updated_at: seededAt,
} as const;

export const sectionDefaults = {
  is_active: true,
  created_at: seededAt,
} as const;

export const itemDefaults = {
  unit_label: null,
  image_url: null,
  is_veg: null,
  is_bestseller: false,
  in_stock: true,
  metadata: {},
  created_at: seededAt,
  updated_at: seededAt,
} as const;

export const mediaDefaults = {
  secondary_image_url: null,
  is_active: true,
  created_at: seededAt,
} as const;

export function taggedMetadata(variants: ItemVariant[], tags: string[]) {
  return { variants, tags };
}

import type { BusinessStorefrontData, GalleryOffer } from '../types/business';

export function httpsUrl(value: unknown): string | null {
  if (typeof value !== 'string' || !URL.canParse(value)) return null;
  const url = new URL(value);
  return url.protocol === 'https:' && !url.username && !url.password ? url.href : null;
}

function galleryMedia(entry: GalleryOffer): GalleryOffer {
  return { ...entry, image_url: httpsUrl(entry.image_url), secondary_image_url: httpsUrl(entry.secondary_image_url) };
}

export function normalizeCatalogMedia(data: BusinessStorefrontData): BusinessStorefrontData {
  const { business } = data;
  return {
    business: { ...business, logo_url: httpsUrl(business.logo_url), cover_image_url: httpsUrl(business.cover_image_url) },
    sections: data.sections.map(section => ({
      ...section, items: section.items.map(item => ({ ...item, image_url: httpsUrl(item.image_url) })),
    })),
    offers: data.offers.map(galleryMedia),
    gallery: data.gallery.map(galleryMedia),
  };
}

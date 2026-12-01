import { pricingPlans } from '../config/pricing.ts';
import { BUSINESS_CATEGORY_LABELS } from '../types/business.ts';
import type { Business } from '../types/business.ts';
import { getStorefrontUrl } from './qr.ts';

export const SITE_ORIGIN = 'https://store-upfront-mu.vercel.app';
const shareImage = 'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=1200&h=630&q=80';

export interface PageSeo {
  title: string;
  description: string;
  keywords?: readonly string[];
  url?: string;
  image?: string;
  robots?: string;
  structuredData?: Readonly<Record<string, unknown>>;
}

const homeTitle = 'StoreUpfront — 0% Commission WhatsApp Storefront & QR Menu for Indian Businesses';
const homeDescription = 'Build a QR menu or digital storefront for your Indian business. Take WhatsApp orders with 0% commission and share a direct Google review link.';

export const homeSeo: PageSeo = {
  title: homeTitle,
  description: homeDescription,
  keywords: ['QR menu India', 'WhatsApp ordering without commission', 'digital storefront for Indian shops', 'Google review QR code', 'Kirana digital catalog', 'StoreUpfront', 'Local Growth Kit'],
  url: new URL('/', SITE_ORIGIN).href,
  image: shareImage,
  structuredData: {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'StoreUpfront',
    alternateName: 'Local Growth Kit',
    applicationCategory: 'BusinessApplication',
    operatingSystem: 'Web',
    inLanguage: 'en-IN',
    url: SITE_ORIGIN + '/',
    description: homeDescription,
    image: shareImage,
    offers: {
      '@type': 'Offer',
      price: pricingPlans[0].prices.monthly.amount,
      priceCurrency: 'INR',
      url: SITE_ORIGIN + '/#pricing',
    },
  },
};

function webUrl(value: string | null): string | undefined {
  if (!value) return undefined;
  try {
    const url = new URL(value, SITE_ORIGIN);
    return (url.protocol === 'https:' || url.protocol === 'http:') && !url.username && !url.password ? url.href : undefined;
  } catch {
    return undefined;
  }
}

export function getStorefrontSeo(business: Business): PageSeo {
  const { name, city, address, phone, category, slug, tagline, bio, cover_image_url, logo_url, instagram_url, google_maps_url } = business;
  const categoryLabel = BUSINESS_CATEGORY_LABELS[category];
  const location = city ? ` in ${city}` : '';
  const detail = tagline?.trim() || bio?.trim() || 'Browse the catalog, opening hours and contact options.';
  const description = `${name}, ${categoryLabel}${location}. ${detail}`;
  const url = getStorefrontUrl(slug, SITE_ORIGIN);
  const cover = webUrl(cover_image_url);
  const logo = webUrl(logo_url);
  const instagram = webUrl(instagram_url);
  const maps = webUrl(google_maps_url);
  const publicPhone = phone && !/^(?:91)?0{8}\d{2}$/.test(phone.replace(/\D/g, '')) ? phone : undefined;

  return {
    title: `${name} | ${categoryLabel}${location}`,
    description,
    keywords: [name, categoryLabel, ...(city ? [city, `${categoryLabel} ${city}`] : [])],
    url,
    image: cover ?? logo ?? shareImage,
    structuredData: {
      '@context': 'https://schema.org',
      '@type': 'LocalBusiness',
      '@id': `${url}#business`,
      name,
      url,
      description,
      image: cover ?? logo,
      logo,
      telephone: publicPhone,
      address: address || city ? {
        '@type': 'PostalAddress',
        streetAddress: address || undefined,
        addressLocality: city || undefined,
        addressCountry: 'IN',
      } : undefined,
      hasMap: maps,
      sameAs: instagram ? [instagram] : undefined,
    },
  };
}

export function getSeoMeta(seo: PageSeo) {
  return [
    ['name', 'description', seo.description],
    ['name', 'keywords', seo.keywords?.join(', ')],
    ['name', 'robots', seo.robots],
    ['property', 'og:site_name', 'StoreUpfront'],
    ['property', 'og:title', seo.title],
    ['property', 'og:description', seo.description],
    ['property', 'og:type', 'website'],
    ['property', 'og:url', seo.url],
    ['property', 'og:image', seo.image],
    ['name', 'twitter:card', seo.image ? 'summary_large_image' : 'summary'],
    ['name', 'twitter:title', seo.title],
    ['name', 'twitter:description', seo.description],
    ['name', 'twitter:image', seo.image],
  ] as const;
}

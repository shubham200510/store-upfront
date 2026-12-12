import type {AnalyticsEventType, Business, GalleryOffer, Item, Section} from './business';

export type AnalyticsSummary = Record<AnalyticsEventType | 'total', number>;

export interface BusinessWorkspace {
  business: Business;
  sections: Section[];
  items: Item[];
  galleryOffers: GalleryOffer[];
  analyticsSummary: AnalyticsSummary;
}
export function emptySummary(): AnalyticsSummary {
  return { qr_menu_scan: 0, qr_review_scan: 0, whatsapp_click: 0, call_click: 0, maps_click: 0, total: 0 };
}

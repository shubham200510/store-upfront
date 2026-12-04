import type { AnalyticsEventType, BusinessStorefrontData, Item, ItemVariant } from './business';

export interface CartItem {
  item: Item;
  quantity: number;
  selectedVariant?: ItemVariant;
  unitPrice: number;
}

export interface CartState {
  items: CartItem[];
  subtotal: number;
  totalItems: number;
}

export interface CartActions {
  addItem(item: Item, selectedVariant?: ItemVariant, quantity?: number): void;
  removeItem(itemId: Item['id'], variantId?: ItemVariant['id']): void;
  updateQuantity(itemId: Item['id'], quantity: number, variantId?: ItemVariant['id']): void;
  clearCart(): void;
}

export interface StorefrontCart extends CartState, CartActions {
  changes: string[];
  acceptChanges(): void;
  refreshCatalog(): void;
  catalogUnavailable: boolean;
}

export type TrackEventFn = (eventType: AnalyticsEventType) => void;

export interface TemplateProps {
  data: BusinessStorefrontData;
  cart: StorefrontCart;
  onTrackEvent: TrackEventFn;
}

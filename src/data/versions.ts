import { client } from './query';
import type { StoreLayout } from '@/types/business';

export function storefrontVersion(shop: string) {
  return client().from('storefront_versions').select('*').eq('business_id', shop).single();
}

export function previousLayout(shop: string, version: number) {
  return client().from('storefront_layout_history').select('previous_layout')
    .eq('business_id', shop).eq('version', version).maybeSingle();
}

export function publishLayout(shop: string, layout: StoreLayout, expected: number) {
  return client().rpc('publish_shop_layout', { p_shop: shop, p_layout: layout, p_expected: expected });
}

export function quickOrderSettings(shop: string) {
  return client().from('storefront_versions').select('auto_accept,instant_upi').eq('business_id', shop).single();
}

export function configureQuickOrders(shop: string, enable: boolean) {
  return client().rpc('configure_quick_orders', { p_shop: shop, p_enable: enable });
}

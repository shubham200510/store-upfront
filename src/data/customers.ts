import { client } from './query';

export function listCustomers(shop: string, phone: string, page: number) {
  let query = client().from('customers').select('id,name,phone,last_order_at').eq('business_id', shop);
  if (phone) query = query.like('phone', '%' + phone + '%');
  return query.order('last_order_at', { ascending: false }).order('id').range(page * 25, page * 25 + 25);
}

export function customerCards(shop: string, ids: string[]) {
  return client().from('stamp_cards').select('*').eq('business_id', shop).in('customer_id', ids);
}

export function readCare(shop: string) {
  const db = client();
  return Promise.all([
    db.from('care_settings').select('*').eq('business_id', shop).maybeSingle(),
    db.from('care_inbox').select('*').eq('business_id', shop).in('state', ['help', 'failed'])
      .order('created_at', { ascending: false }).limit(25),
  ]);
}

export function manageCare(shop: string, action: string, data: Record<string, string | number | boolean>) {
  return client().rpc('manage_care', { p_shop: shop, p_action: action, p_data: data });
}

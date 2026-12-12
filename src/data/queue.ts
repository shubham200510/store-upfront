import { client, guest } from './query';

export function readQueue(shop: string, owner: boolean, key: string | null) {
  const db = owner ? client() : guest();
  return db.rpc('queue_view', { p_shop: shop, p_owner: owner, p_key: key });
}

export function joinQueue(shop: string, key: string, items: string[]) {
  return guest().rpc('queue_join', { p_shop: shop, p_key: key, p_items: items });
}

export function leaveQueue(shop: string, key: string, cancel: boolean) {
  return guest().rpc('queue_leave', { p_shop: shop, p_key: key, p_cancel: cancel });
}

export function manageQueue(shop: string, day: string, action: string, number: number | null, minutes: number) {
  return client().rpc('queue_manage', {
    p_shop: shop, p_day: day, p_action: action, p_number: number, p_minutes: minutes,
  });
}

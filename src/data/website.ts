import { guest } from './query';

export function readPublishedWebsite() {
  const db = guest();
  return Promise.all([
    db.from('platform_preferences').select('*').eq('id', true).maybeSingle(),
    db.from('published_plans').select('*').order('annual'),
  ]);
}

export function requestCallback(phone: string, category: string) {
  return guest().rpc('request_callback', { p_phone: phone, p_category: category });
}

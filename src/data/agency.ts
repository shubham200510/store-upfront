import { client, fetchRows } from './query';
import type { Business } from '@/types/business';
import type { ShopOps, ConsolePlan, PlatformPreferences } from '@/types/console';

export async function readOperations(tab:string) {
  const db = client();
  const [p, l, total, requests, g] = await Promise.all([
    db.from('platform_plans').select('*').order('annual').throwOnError(),
    tab === 'billing'
      ? db
          .from('subscription_collections')
          .select('*')
          .order('recorded_at', { ascending: false })
          .order('id')
          .limit(25)
          .throwOnError()
      : Promise.resolve({ data: [] }),
    tab === 'overview'
      ? db.rpc('annual_subscription_collections').throwOnError()
      : Promise.resolve({ data: 0 }),
    tab === 'billing'
      ? db
          .from('website_enquiries')
          .select('*')
          .eq('contacted', false)
          .order('created_at')
          .limit(50)
          .throwOnError()
      : Promise.resolve({ data: [] }),
    db.from('platform_preferences').select('*').eq('id', true).single().throwOnError(),
  ]);
  const names = l.data.length
    ? (
        await db
          .from('businesses')
          .select('id,name')
          .in(
            'id',
            l.data.map((row) => row.business_id),
          )
          .throwOnError()
      ).data
    : [];
  return {names, plans:p.data, ledger:l.data, collectionsTotal:total.data, leads:requests.data, prefs:g.data};
}

export async function readCollectionHistory() {
  const db = client();
  const [history, names] = await Promise.all([
    fetchRows((first,last) => db.from('subscription_collections').select('*')
      .order('recorded_at', { ascending:false }).order('id').range(first,last)),
    fetchRows((first,last) => db.from('businesses').select('id,name').order('id').range(first,last)),
  ]);
  return {history, names};
}

export const savePreferences = (fields: Omit<PlatformPreferences,'id'>) =>
  client().from('platform_preferences').update(fields).eq('id',true);
export const saveWorkflow = (fields:ShopOps) => client().from('shop_operations').upsert(fields);
export const savePrices = (name:string,fields:Omit<ConsolePlan,'name'>) =>
  client().from('platform_plans').update(fields).eq('name',name);
export const publishPrices = () => client().rpc('publish_plan_prices');
export const markContacted = (id:string) => client().from('website_enquiries').update({contacted:true}).eq('id',id);
export const addCollection = (business_id:Business['id'],amount:number,reference:string) =>
  client().from('subscription_collections').insert({business_id,amount,reference});

export function readDirectory(search: string, categories: string[], filter: string, page: number, tab: string) {
  return client().rpc('agency_directory', {
    p_search: search,
    p_categories: categories,
    p_filter: filter,
    p_page: page,
    p_demos: tab === 'demos',
    p_overview: tab === 'overview',
  });
}

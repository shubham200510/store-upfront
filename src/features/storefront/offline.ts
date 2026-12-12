import type {BusinessStorefrontData} from '@/types/business';
import type {CartItem} from '@/types/template';

const catalogKey='su:catalog:1:';
const lifetime=6*60*60*1000;
export function saveCatalog(slug:string,data:BusinessStorefrontData|null){
  try{
    const key=catalogKey+slug;
    if(!data||data.business.slug!==slug||!data.business.is_active){sessionStorage.removeItem(key);return;}
    if(import.meta.env.PROD && 'serviceWorker' in navigator)
      void navigator.serviceWorker.register('/store-worker.js').catch(()=>{});
    const value=JSON.stringify({expires:Date.now()+lifetime,data});
    if(value.length<1200000)sessionStorage.setItem(key,value);
    else sessionStorage.removeItem(key);
  }catch{ /* Private tabs and quotas may prevent recovery. */ }
}
export function cachedCatalog(slug:string):BusinessStorefrontData|null{
  try{
    const saved=JSON.parse(sessionStorage.getItem(catalogKey+slug)??'null');
    if(saved?.expires>Date.now()&&saved.data.business.slug===slug&&saved.data.business.is_active)return saved.data;
    sessionStorage.removeItem(catalogKey+slug);
  }catch{ /* No local snapshot. */ }
  return null;
}
function draftKey(shop:string){
  const table=new URLSearchParams(location.search).get('table')??'';
  return 'su:bag:1:'+shop+':'+table;
}
export function storeBag(shop:string,lines:CartItem[]){
  try{
    const key=draftKey(shop);
    if(!lines.length){sessionStorage.removeItem(key);return;}
    const rows=lines.map(l=>({id:l.item.id,variant:l.selectedVariant?.id,quantity:l.quantity,price:l.unitPrice}));
    sessionStorage.setItem(key,JSON.stringify({rows,expires:Date.now()+lifetime}));
  }catch{ /* Keep the in-memory cart operational. */ }
}
export function recoverBag(data:BusinessStorefrontData){
  const result:CartItem[]=[];
  try{
    const saved=JSON.parse(sessionStorage.getItem(draftKey(data.business.id))??'null');
    if(saved?.expires>Date.now()&&Array.isArray(saved.rows)){
      const catalog=new Map(data.sections.filter(s=>s.is_active&&s.business_id===data.business.id)
        .flatMap(s=>s.items).map(i=>[i.id,i]));
      for(const row of saved.rows.slice(0,100)){
        const item=catalog.get(row.id);
        if(!item?.in_stock||item.business_id!==data.business.id||!Number.isSafeInteger(row.quantity)||row.quantity<1)continue;
        const variant=item.metadata?.variants?.find(v=>v.id===row.variant);
        if(row.variant&&!variant)continue;
        const price=variant?.price??item.price;
        if(price===row.price)result.push({item,quantity:row.quantity,selectedVariant:variant,unitPrice:price});
      }
    }
  }catch{ /* Malformed or unavailable session. */ }
  return result;
}

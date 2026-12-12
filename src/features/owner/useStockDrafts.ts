import {useEffect,useRef,useState} from 'react';
import {useOnline} from '@/shared/hooks/useOnline';
import type {Item} from '@/types/business';
import {supabase} from '@/data/supabase';
import {saveRow} from '@/shared/console/adminUi';
import type {BusinessWorkspace} from '@/data/adminApi';

type Change={id:string;version:string;next:boolean};
type Update=(update:(w:BusinessWorkspace)=>BusinessWorkspace)=>void;
export function useStockDrafts(shop:string,update:Update){
  const online=useOnline();
  const [changes,setChanges]=useState<Change[]>([]);
  const [message,setMessage]=useState('');
  const [syncing,setSyncing]=useState(false);
  const running=useRef(false);
  const notify=useRef(update);
  notify.current=update;
  const queue=(item:Item)=>{
    if(item.business_id!==shop)return;
    setChanges(old=>old.some(c=>c.id===item.id)?old.filter(c=>c.id!==item.id):
      [...old,{id:item.id,version:item.updated_at,next:!item.in_stock}]);
  };
  async function send(){
    const db=supabase;
    if(!online||!db||running.current||!changes.length)return;
    running.current=true;
    setSyncing(true);
    let conflict=false,failed=false;
    try{
      for(const c of changes){
        const result=await db.from('items').update({in_stock:c.next}).eq('business_id',shop)
          .eq('id',c.id).eq('updated_at',c.version).eq('in_stock',!c.next).select('*').maybeSingle();
        if(result.error){failed=true;break;}
        let row=result.data;
        if(!row){
          const current=await db.from('items').select('*').eq('business_id',shop).eq('id',c.id).maybeSingle();
          if(current.error){failed=true;break;}
          row=current.data;
          if(!row||row.in_stock!==c.next)conflict=true;
        }
        const item=row;
        notify.current(w=>w.business.id!==shop?w:{...w,items:item?saveRow(w.items,item):w.items.filter(i=>i.id!==c.id)});
        setChanges(old=>old.filter(x=>x.id!==c.id));
      }
    }catch{failed=true;}
    finally{
      setMessage(failed?'Some changes are still pending. Retry when connected.':conflict?
        'Stock changed elsewhere. The latest shop values were kept.':'Stock changes synced.');
      running.current=false;setSyncing(false);
    }
  }
  useEffect(()=>{if(online)void send();},[online]);
  useEffect(()=>{
    if(!changes.length)return;
    const warn=(e:BeforeUnloadEvent)=>{e.preventDefault();e.returnValue=true;};
    window.addEventListener('beforeunload',warn);
    return ()=>window.removeEventListener('beforeunload',warn);
  },[changes.length]);
  return {online,queue,changes,syncing,message,send};
}

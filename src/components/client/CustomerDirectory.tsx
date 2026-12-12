import { useState, useEffect } from 'react';
import { supabase, type CareSettings, type StampCard } from '@/lib/supabase';
import { buttonClass,fieldClass,primaryClass } from '@/components/admin/adminUi';
import type { Customer } from '@/types/business';
type Row=Pick<Customer,'id'|'phone'|'name'|'last_order_at'> & {card?:StampCard};
export function CustomerDirectory({shop,config,revision,save,busy}:{
  shop:string;config?:CareSettings;revision:number;busy:boolean;
  save:(action:string,data:Record<string,string|number|boolean>)=>Promise<void>;
}) {
  const [page,setPage]=useState(0),[phone,setPhone]=useState('');
  const [rows,setRows]=useState<Row[]>(),[error,setError]=useState('');
  useEffect(()=>{
    const client=supabase;
    if(!client)return;
    let active=true;
    const timer=setTimeout(async()=>{
      let query=client.from('customers').select('id,name,phone,last_order_at').eq('business_id',shop);
      if(phone)query=query.like('phone','%'+phone+'%');
      const list=await query.order('last_order_at',{ascending:false}).order('id').range(page*25,page*25+25);
      if(!active)return;
      if(list.error){setError('Customer list unavailable.');return;}
      const cards=list.data.length&&config?await client.from('stamp_cards').select('*').eq('business_id',shop)
        .in('customer_id',list.data.map(c=>c.id)):{data:[],error:null};
      if(!active)return;
      setError(cards.error?'Unable to check balances.':'');
      setRows(list.data.map(c=>({...c,card:cards.data?.find(a=>a.customer_id===c.id)})));
    },160);
    return ()=>{active=false;clearTimeout(timer);};
  },[shop,page,phone,revision,!!config]);
  return <section className="su-panel">
    <h3>Customers</h3>
    <input aria-label="Find by phone" className={fieldClass+' mb-3'} inputMode="tel" placeholder="Find by phone number" value={phone}
      onChange={e=>{setPhone(e.target.value.replace(/\D/g,'').slice(0,15));setPage(0);}}/>
    <p role="status">{error||(!rows?'Loading…':!rows.length?'No matching customers yet.':'')}</p>
    {rows?.slice(0,25).map(({id,name,phone,last_order_at,card})=><article className="su-row" key={id}>
      <div><strong>{name}</strong> · <a className="underline" href={'tel:'+phone}>{phone}</a>
        <small className="block">Last order {last_order_at?new Date(last_order_at).toLocaleDateString('en-IN'):'—'}</small>
        {card&&config&&<div className="mt-2 text-sm font-medium text-emerald-800">
          {card.stamps} / {config.goal} stamps · {card.redeemed} redeemed {!card.active&&'· Paused'}
          <progress className="block h-2 w-36 accent-emerald-700" aria-label="Reward progress" value={Math.min(card.stamps,config.goal)} max={config.goal}/>
        </div>}
      </div>
      {config&&!error&&<div className="flex flex-wrap gap-2">
        {card&&card.stamps>=config.goal&&<button className={primaryClass} disabled={busy} onClick={()=>{
          if(confirm('Verified '+phone+' and given “'+config.reward+'”? Use '+config.goal+' stamps?'))
            void save('redeem',{customer:id,expected:card.redeemed,request:crypto.randomUUID()});
        }}>Redeem reward</button>}
        {card?.active?<button disabled={busy} className={buttonClass} onClick={()=>void save('leave',{customer:id})}>Pause stamps</button>:
          config.earning&&<button disabled={busy} className={buttonClass} onClick={()=>{
            if(confirm('Has the customer agreed to use this phone number for the stamp card?'))
              void save('join',{customer:id,consent:true});
          }}>{card?'Resume':'Join loyalty'}</button>}
      </div>}
    </article>)}
    <div className="mt-3 flex gap-2">
      <button className={buttonClass} disabled={!page} onClick={()=>setPage(page-1)}>Previous</button>
      <button className={buttonClass} disabled={!rows||rows.length<=25} onClick={()=>setPage(page+1)}>Next</button>
    </div>
  </section>;
}

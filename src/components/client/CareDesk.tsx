import {useEffect, useState} from 'react';
import { Gift, MessagesSquare } from 'lucide-react';
import {supabase} from '@/lib/supabase';
import {buttonClass,fieldClass,primaryClass} from '@/components/admin/adminUi';
import {answer} from '../../../supabase/functions/queue-alerts/reception';
import type {BusinessWorkspace} from '@/lib/adminApi';
import type {CareSettings, Callback} from '@/lib/supabase';
import {CustomerDirectory} from './CustomerDirectory';

function Rehearsal({workspace}:{workspace:BusinessWorkspace}) {
  const [query,setQuery]=useState('When do you close?');
  const {business,items,sections}=workspace;
  const sample=answer({...business,address:[business.address,business.city].filter(Boolean).join(', '),
    hours:business.timings?.hours??null,call:business.phone,goal:5,balance:null,reward:'',earning:false,
    items:items.filter(i=>sections.some(s=>s.id===i.section_id&&s.is_active)).slice(0,250).map(i=>({
      name:i.name,price:i.price,available:i.in_stock,unit:i.unit_label,variants:!!i.metadata?.variants?.length,
    }))},query,window.location.origin);
  return <details className="mt-3">
    <summary className="cursor-pointer font-semibold">Try a question without sending</summary>
    <label className="mt-3 block text-sm">Test a menu item, hours or location
      <input className={fieldClass} maxLength={240} value={query} onChange={e=>setQuery(e.target.value)}/>
    </label>
    {query.trim()&&<p className="mt-3 whitespace-pre-wrap break-words rounded-lg bg-emerald-50 p-3 text-sm">{sample.text}</p>}
  </details>;
}

export function CareDesk({workspace}:{workspace:BusinessWorkspace}) {
  const shop=workspace.business.id;
  const [config,setConfig]=useState<CareSettings>();
  const [calls,setCalls]=useState<Callback[]>([]);
  const [revision,refresh]=useState(0);
  const [busy,setBusy]=useState(false);
  const [notice,setNotice]=useState('');
  useEffect(()=>{
    const db=supabase;
    if(!db){setNotice('Connect the shop database to use customer tools.');return;}
    let active=true,serial=0;
    async function load(){
      if(!db||document.hidden)return;
      const id=++serial;
      const [cfg,rows]=await Promise.all([
        db.from('care_settings').select('*').eq('business_id',shop).maybeSingle(),
        db.from('care_inbox').select('*').eq('business_id',shop).in('state',['help','failed'])
          .order('created_at',{ascending:false}).limit(25),
      ]);
      if(!active||id!==serial)return;
      if(rows.error||cfg.error){setNotice('Customer tools unavailable. Check your connection and shop setup.');return;}
      setConfig(cfg.data??{business_id:shop,goal:5,earning:false,reward:'',receptionist:false});
      setCalls(rows.data);
    }
    void load();
    let wait=0;
    const ping=()=>{window.clearTimeout(wait);wait=window.setTimeout(()=>{refresh(v=>v+1);void load();},300);};
    const stream=db.channel('care:'+shop);
    for(const table of ['care_settings','stamp_cards','care_inbox','customers']){
      stream.on('postgres_changes',{event:'*',schema:'public',table,filter:'business_id=eq.'+shop},ping);
    }
    stream.subscribe();
    const timer=window.setInterval(()=>{if(!document.hidden)ping();},30000);
    document.addEventListener('visibilitychange',ping);
    window.addEventListener('online',ping);
    window.addEventListener('care-updated',ping);
    return ()=>{active=false;clearInterval(timer);clearTimeout(wait);void db.removeChannel(stream);
      document.removeEventListener('visibilitychange',ping);
      window.removeEventListener('online',ping);window.removeEventListener('care-updated',ping);};
  },[shop]);
  async function save(action:string,data:Record<string,string|number|boolean>){
    if(busy||!supabase)return;
    setNotice('');setBusy(true);
    const {error}=await supabase.rpc('manage_care',{p_shop:shop,p_action:action,p_data:data});
    setBusy(false);
    if(error){
      setNotice(error.message.includes('Connect WhatsApp')?'Connect your verified WhatsApp Business sender before enabling replies.':
        error.message.includes('Existing members')?'Members already joined. Keep the original reward and stamp target.':
        'Could not confirm this change. Refresh the balance before trying again.');
    }else{
      setNotice(action==='redeem'?'Reward recorded.':'Saved');
      window.dispatchEvent(new Event('care-updated'));
    }
  }
  return <>
    {notice&&<p role="status" className="mb-3 rounded-lg border bg-white p-3">{notice}</p>}
    <div className="su-split">
      <div>
        {config&&<form key={JSON.stringify(config)} className="su-panel space-y-3" onSubmit={event=>{
          event.preventDefault();
          const form=new FormData(event.currentTarget);
          void save('configure',{earning:form.has('earning'),goal:Number(form.get('goal')),
            reward:String(form.get('reward')).trim(),receptionist:config.receptionist});
        }}>
          <h3 className="flex items-center gap-2"><Gift size={19}/> Loyalty cards</h3>
          <label className="flex items-center gap-2 font-medium"><input type="checkbox" name="earning" defaultChecked={config.earning}/> Earn one stamp per completed order</label>
          <div className="flex flex-wrap gap-3">
            <label className="w-24 text-sm">Stamps<input type="number" required name="goal" min="2" max="50" defaultValue={config.goal} className={fieldClass}/></label>
            <label className="min-w-36 flex-1 text-sm">Counter reward<input name="reward" maxLength={80} defaultValue={config.reward} placeholder="e.g. A cup of chai" className={fieldClass}/></label>
          </div>
          <p className="text-sm">Set the reward before the first member joins. Give it at the counter after verifying the phone. No review is required.</p>
          <button disabled={busy} className={primaryClass}>Save loyalty settings</button>
        </form>}
        <CustomerDirectory shop={shop} config={config} revision={revision} save={save} busy={busy}/>
      </div>
      <div>
        <section className="su-panel">
          <h3 className="flex items-center gap-2"><MessagesSquare size={19}/> WhatsApp receptionist</h3>
          <p className="mb-3 text-sm">Replies to incoming questions about your hours, address, prices and stamp balance. Unclear requests go to staff.</p>
          {config&&<button disabled={busy} className={buttonClass} onClick={()=>void save('configure',{...config,receptionist:!config.receptionist})}>
            {config.receptionist?'Pause replies':'Enable replies'}</button>}
          <Rehearsal workspace={workspace}/>
        </section>
        <section className="su-panel">
          <h3>Needs a reply</h3>
          {!calls.length&&<p className="text-sm">No outstanding WhatsApp requests.</p>}
          {calls.map(c=><div className="su-row" key={c.message_id}>
            <div><a href={'https://wa.me/'+c.phone} target="_blank" rel="noreferrer" className="font-semibold underline">+{c.phone} ↗</a>
              <small className="block">{c.state==='failed'?'Check reply':'Staff requested'} · {new Date(c.created_at).toLocaleTimeString()}</small></div>
            <button className={buttonClass} disabled={busy} onClick={()=>void save('resolve',{id:c.message_id})}>Resolved</button>
          </div>)}
          <small>Use your connected shop inbox. Automatic replies pause for up to 24 hours or until resolved.</small>
        </section>
      </div>
    </div>
  </>;
}

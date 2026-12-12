import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { consentChanged, consentKey, essentialOnly, openSettings, readConsent, saveConsent } from '@/shared/lib/consent';
import type { Preferences } from '@/shared/lib/consent';
import './legal.css';

export function CookieSettings(){
  return <button type="button" className="su-cookie-settings" onClick={()=>window.dispatchEvent(new Event(openSettings))}>Cookie Settings</button>;
}

const categories = [
  ['essential','Essential Cookies','Required for sign-in, order recovery, queue tokens and remembering this choice.'],
  ['analytics','Analytics Cookies','Allow shops to count QR scans and clicks on calls, directions and WhatsApp.'],
  ['marketing','Marketing Cookies','Allow advertising and campaign measurement. No marketing pixel is currently active.'],
] as const;

export function CookieControls(){
  const [saved,setSaved]=useState(readConsent);
  const [draft,setDraft]=useState<Preferences>(essentialOnly);
  const modal=useRef<HTMLDialogElement>(null);
  const banner=useRef<HTMLElement>(null);
  const [height,setHeight]=useState(0);
  function manage(){
    setDraft(readConsent()??essentialOnly);
    modal.current?.showModal();
  }
  useEffect(()=>{
    const sync=()=>setSaved(readConsent());
    const storage=(event:StorageEvent)=>{
      if(event.key===consentKey || event.key===null) {
        sync();setDraft(readConsent()??essentialOnly);
      }
    };
    window.addEventListener('storage',storage);
    window.addEventListener('pageshow',sync);
    window.addEventListener(consentChanged,sync);
    window.addEventListener(openSettings,manage);
    sync();
    return ()=>{
      window.removeEventListener('storage',storage);
      window.removeEventListener('pageshow',sync);
      window.removeEventListener(consentChanged,sync);
      window.removeEventListener(openSettings,manage);
    };
  },[]);
  useEffect(()=>{
    const el=banner.current;
    if(!el)return;
    const resize=new ResizeObserver(()=>setHeight(el.offsetHeight+30));
    resize.observe(el);
    return ()=>resize.disconnect();
  },[saved]);
  function choose(next:Preferences){
    saveConsent(next);
    modal.current?.close();
  }
  return <>
    {!saved && <>
      <div aria-hidden="true" style={{height}}/>
      <aside className="su-consent" ref={banner} aria-label="Cookie consent">
        <div>
          <strong>Cookie choices</strong>
          <p>Essential storage keeps your orders and sign-in working. You choose whether to allow analytics and marketing. <a href="/cookie-policy" target="_blank" rel="noopener noreferrer">Cookie Policy</a></p>
        </div>
        <div className="su-consent-actions">
          <button type="button" onClick={()=>choose({analytics:true,marketing:true})}>Accept All</button>
          <button type="button" onClick={()=>choose(essentialOnly)}>Reject Non-Essential</button>
          <button type="button" onClick={manage}>Manage Preferences</button>
        </div>
      </aside>
    </>}
    <dialog className="su-preferences" ref={modal} aria-labelledby="su-pref-title">
      <div className="flex items-center justify-between gap-4">
        <h2 id="su-pref-title" className="text-xl font-semibold">Cookie preferences</h2>
        <button type="button" className="grid size-11 place-items-center" onClick={()=>modal.current?.close()} aria-label="Close preferences"><X size={19}/></button>
      </div>
      <p>Applies to all storeupfront.com shops in this browser. Change your choice at any time.</p>
      {categories.map(([code,title,description])=><label key={code} className="su-pref-option">
        <span><strong>{title}</strong><small>{description}</small></span>
        <input type="checkbox" role="switch" disabled={code==='essential'} aria-label={title}
          checked={code==='essential'||draft[code]}
          onChange={e=>{if(code!=='essential')setDraft({...draft,[code]:e.target.checked})}}/>
      </label>)}
      <div className="su-consent-actions">
        <button type="button" onClick={()=>choose(essentialOnly)}>Reject Non-Essential</button>
        <button type="button" onClick={()=>choose(draft)}>Save Preferences</button>
      </div>
    </dialog>
  </>;
}

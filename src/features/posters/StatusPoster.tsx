import { useEffect, useRef, useState } from 'react';
import { QRCodeCanvas } from 'qrcode.react';
import { Download, Copy } from 'lucide-react';
import { buttonClass, fieldClass, primaryClass } from '@/shared/console/adminUi';
import type { BusinessWorkspace } from '@/data/adminApi';
import { getStorefrontUrl } from '@/features/qr/qr';
import { supabase } from '@/data/supabase';
import { paintPoster, posterChoices, posterLanguages, type PosterLanguage } from '@/features/posters/posterCanvas';

export function StatusPoster({ workspace }: {workspace: BusinessWorkspace}) {
  const {business} = workspace;
  const choices = posterChoices(workspace);
  const [selection,setSelection] = useState('');
  const [language,setLanguage] = useState<PosterLanguage>('en');
  const [custom,setCustom] = useState('');
  const [offer,setOffer] = useState('');
  const [draft,setDraft] = useState('');
  const [busy,setBusy] = useState(false);
  const [message,setMessage] = useState('');
  const qr = useRef<HTMLCanvasElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const selected = choices.find(c => c.id === selection);
  const heading = selected?.label ?? offer.trim();
  const price = selected?.price ?? '';
  const copy = posterLanguages[language];
  const caption = selected ? custom.trim() || copy.caption : '';
  const url = getStorefrontUrl(business.slug);
  const ai = import.meta.env.VITE_CATALOG_AI_ENABLED === 'true' && business.is_active &&
    !['clinic','chemist','bar'].includes(business.category);
  useEffect(() => {
    if (canvas.current && qr.current) paintPoster(canvas.current,qr.current,business.name,heading,price,caption,copy.scan);
  },[business.name,heading,price,caption,copy.scan,url]);

  function reset() {
    setDraft(''); setCustom(''); setMessage('');
  }
  async function suggest() {
    if(!supabase || !selected || busy || !ai) return;
    setBusy(true); setDraft(''); setMessage('');
    try {
      const {data,error} = await supabase.functions.invoke<{draft:string}>('catalog-draft',{
        body:{businessId:business.id,mode:'poster',itemId:selected.item,language},
      });
      if(error || !data?.draft) throw Error();
      setDraft(data.draft);
    } catch {
      setMessage('AI is unavailable for this item. You can still edit and download your poster.');
    } finally { setBusy(false); }
  }
  function download() {
    canvas.current?.toBlob(blob => {
      if(!blob) { setMessage('Could not create poster.'); return; }
      const src = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = src;
      link.download = business.slug+'-status.png';
      link.click();
      setTimeout(() => URL.revokeObjectURL(src),3000);
    },'image/png');
  }
  async function copyText(){
    try {
      await navigator.clipboard.writeText([business.name,[heading,price].filter(Boolean).join(' · '),caption,url].filter(Boolean).join('\n'));
      setMessage('Caption and store link copied.');
    } catch { setMessage('Clipboard unavailable. You can still download the poster.'); }
  }

  return <section className="su-panel grid items-start gap-6 lg:grid-cols-[1fr_340px]">
    <div className="grid min-w-0 gap-5">
      <div><h3>WhatsApp status poster</h3>
        <p className="mt-1 text-sm text-stone-600">Choose an item to add its price and your store QR. Nothing is posted automatically.</p>
      </div>
      <fieldset disabled={busy} className="grid min-w-0 gap-4">
        <label className="grid min-w-0 gap-1 text-sm font-medium">Feature an item or service
          <select className={fieldClass+' min-w-0'} value={selection} onChange={e=>{reset();setSelection(e.target.value);}}>
            <option value="">Write an announcement</option>
            {choices.map(c=><option key={c.id} value={c.id}>{c.label} · {c.price}</option>)}
          </select>
        </label>
        <div className="flex flex-wrap gap-2">
          {Object.entries(posterLanguages).map(([code,entry])=>
            <button key={code} type="button" className={code===language?primaryClass:buttonClass}
              aria-pressed={code===language} onClick={()=>{if(code!==language){reset();setLanguage(code as PosterLanguage);}}}>
              {entry.label}
            </button>)}
        </div>
        {selected ? <>
          <p className="text-sm text-emerald-900">{heading} · {price}</p>
          <label className="grid gap-1 text-sm font-medium">Caption
            <input className={fieldClass} maxLength={90} value={custom} placeholder={copy.caption} onChange={e=>setCustom(e.target.value)}/>
          </label>
          {ai && <>
            <button type="button" className={buttonClass} onClick={suggest}>{busy?'Writing…':'Suggest a caption with AI'}</button>
            <p className="text-xs text-stone-600">Only the public item name goes to AI. Review the wording before sharing.</p>
            {draft && <div className="grid gap-2 rounded-lg bg-emerald-50 p-3" role="status">
              <p>{draft}</p><button className={buttonClass} type="button" onClick={()=>{setCustom(draft);setDraft('');}}>Use caption</button>
            </div>}
          </>}
        </> : <label className="grid gap-1 text-sm font-medium">Offer or announcement
          <input className={fieldClass} maxLength={100} value={offer} onChange={e=>setOffer(e.target.value)}/>
        </label>}
      </fieldset>
      <div className="flex flex-wrap gap-2">
        <button type="button" className={primaryClass+' gap-2'} disabled={!heading} onClick={download}>
          <Download size={16}/>Download status poster
        </button>
        <button type="button" className={buttonClass+' gap-2'} disabled={!heading} onClick={copyText}>
          <Copy size={16}/>Copy caption &amp; link
        </button>
      </div>
      {message && <p role="status">{message}</p>}
    </div>
    <div className="mx-auto w-full max-w-[340px]">
      <QRCodeCanvas className="hidden" ref={qr} value={url} size={420} marginSize={4}/>
      <canvas className="h-auto w-full rounded-xl" width={1080} height={1350} ref={canvas} aria-label="Status poster preview"/>
    </div>
  </section>;
}

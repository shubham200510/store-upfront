import {useState} from 'react';
import type {BusinessCategory} from '@/types/business';
import {reviewDraft} from '@/features/reviews/reviewDraft';
import {buttonClass,fieldClass,primaryClass} from '@/shared/console/adminUi';

const topics:Partial<Record<BusinessCategory,string>>={
  cafe:'What did you order? How was the food or service?',
  salon:'Which service did you try? How did it turn out?',
  clinic:'How was check-in or the wait? Leave medical details out.',
  chemist:'How was the wait or service? Leave medicine names out.',
  hotel:'How was the room or check-in?',
  grocery:'What did you buy? How was the selection?',
};
export function ReviewWriter({category,href,track}:{category:BusinessCategory;href:string|null;track:()=>void}){
  const [notes,setNotes]=useState('');
  const [detail,setDetail]=useState('');
  const [draft,setDraft]=useState('');
  const [busy,setBusy]=useState(false);
  const [status,setStatus]=useState('');
  const question=topics[category]??'What did you try and how was your experience?';
  async function compose(){
    setBusy(true);setStatus('');
    try{
      const next=await reviewDraft(notes,detail);
      setDraft(next.text);
      setStatus(next.ai?'On-device AI suggestion. Check that every detail is accurate.':
        'Your notes are combined below. On-device AI is unavailable here.');
    }finally{setBusy(false);}
  }
  async function copy(){
    try{await navigator.clipboard.writeText(draft);setStatus('Copied. Paste it on Google if you wish.');}
    catch{setStatus('Select the draft and copy it manually.');}
  }
  return <details className="basis-full text-left text-sm">
    <summary className="cursor-pointer py-2 font-semibold underline underline-offset-4">Help me write a review</summary>
    <div className="mt-2 max-w-xl space-y-3 rounded-xl border border-stone-200 bg-stone-50 p-4 text-stone-900">
      <p>Share your own experience, positive or negative. Keep private information out. Nothing is posted automatically.</p>
      <label className="block">{question}
        <textarea className={fieldClass} rows={2} value={notes} maxLength={450} disabled={busy}
          onChange={e=>{setNotes(e.target.value);setDraft('');setStatus('');}}/></label>
      <label className="block">What stood out or could improve? (optional)
        <input className={fieldClass} value={detail} maxLength={250} disabled={busy}
          onChange={e=>{setDetail(e.target.value);setDraft('');setStatus('');}}/></label>
      <button type="button" className={primaryClass} disabled={busy||!notes.trim()} onClick={()=>void compose()}>
        {busy?'Preparing…':'Suggest wording'}</button>
      <p className="text-xs">Uses on-device AI when available. Otherwise it joins your notes.</p>
      {status&&<p role="status">{status}</p>}
      {draft&&<><label className="block">Edit your review
        <textarea className={fieldClass} rows={4} value={draft} onChange={e=>setDraft(e.target.value)}/></label>
        <div className="flex flex-wrap gap-2">
          <button type="button" className={buttonClass} onClick={()=>void copy()}>Copy draft</button>
          {href&&<a className={primaryClass} href={href} target="_blank" rel="noopener noreferrer" onClick={track}>Open Google</a>}
        </div></>}
    </div>
  </details>;
}

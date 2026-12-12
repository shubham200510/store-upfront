import { useState } from 'react';
import { supabase } from '@/data/supabase';
import type { BusinessWorkspace } from '@/data/adminApi';
import { buttonClass, fieldClass, saveRow } from '@/shared/console/adminUi';

import { readPriceList, type PriceListRow } from '@/features/catalog/import/priceList';
import type { BusinessCategory } from '@/types/business';

const listKinds: Partial<Record<BusinessCategory, string>> = {
  cafe: 'Menu', bar: 'Menu', sweet_shop: 'Menu', salon: 'Services', dry_cleaner: 'Services',
  clinic: 'Services', gym: 'Memberships', hotel: 'Rooms', education: 'Courses', real_estate: 'Listings',
};
interface Result { items: { section: string; name: string; price: number | null }[]; incomplete: boolean }
async function photoData(file: File) {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 12 * 1024 * 1024)
    throw new Error('Choose a JPG, PNG or WebP menu photo under 12 MB.');
  const bitmap = await createImageBitmap(file);
  try {
    const scale = Math.min(1, 2000 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Could not read this photo.');
    context.fillStyle = 'white'; context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const data = canvas.toDataURL('image/jpeg', 0.85);
    if (data.length >= 2800000) throw new Error('Crop the menu to one page and try again.');
    return data;
  } finally { bitmap.close(); }
}

export function MenuImport({ shop, category, aiEnabled, onChange }: {
  shop: string; category: BusinessCategory; aiEnabled: boolean; onChange: (update: (w: BusinessWorkspace) => BusinessWorkspace) => void;
}) {
  const [text, setText] = useState('');
  const [photo, setPhoto] = useState<File>();
  const [rows, setRows] = useState<PriceListRow[]>([]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [fileKey, setFileKey] = useState(0);
  const section = listKinds[category] ?? 'Products';
  const examples = section === 'Menu' ? 'Chai ₹20' : section === 'Services' ? 'Haircut ₹150' : 'Item name ₹100';
  async function extract() {
    if (!supabase || busy) return;
    setBusy(true); setMessage('');
    try {
      const local = photo ? [] : readPriceList(text, section);
      if (local.length > 80) throw new Error('Use up to 80 entries in each batch.');
      if (!photo && (!aiEnabled || (local.length && local.every(row => row.price !== '')))) {
        if (!local.length) throw new Error('Paste at least one item and its price.');
        setRows(local); setMessage('Review the list and fill any missing prices.'); return;
      }
      const source = photo ? { photo: await photoData(photo) } : { text: text.trim() };
      const { data, error } = await supabase.functions.invoke<Result>('catalog-draft', { body: { businessId: shop, mode: 'menu', ...source } });
      if (error || !data?.items?.length) {
        if (local.length) {
          setRows(local); setMessage('AI is unavailable. Your pasted lines are ready to review. Fill any missing prices.'); return;
        }
        throw new Error('Photo reading is unavailable. Remove the photo and paste your price list, or try again later.');
      }
      setRows(data.items.map(row => ({ ...row, price: row.price === null ? '' : String(row.price) })));
      setMessage(data.incomplete ? 'Some entries were unclear or omitted. Compare with your menu before saving.' : 'Check the names and prices before adding these items.');
    } catch (e) { setMessage(e instanceof Error ? e.message : 'Could not read this list.'); }
    finally { setBusy(false); }
  }
  async function publish() {
    if (!supabase || busy) return;
    setBusy(true); setMessage('');
    try {
      const entries = rows.map(r => ({ section: r.section.trim(), name: r.name.trim(), price: Number(r.price) }));
      const { data, error } = await supabase.rpc('import_reviewed_menu', { p_shop: shop, p_rows: entries });
      if (error || !data) throw new Error('Could not confirm the import. Keep your preview and retry.');
      onChange(w => ({ ...w, sections: data.sections.reduce((a,v) => saveRow(a,v), w.sections),
        items: data.items.reduce((a,v) => saveRow(a,v), w.items) }));
      setMessage(`Added ${entries.length - data.skipped} items. ${data.skipped} existing entries kept their original prices.`);
      setRows([]); setText(''); setPhoto(undefined); setFileKey(k => k + 1);
    } catch (e) { setMessage(e instanceof Error ? e.message : 'Could not import menu.'); }
    finally { setBusy(false); }
  }
  return <section className="space-y-3 rounded-xl border bg-white p-4">
    <h3 className="font-semibold">Add your price list</h3>
    <fieldset disabled={busy} className="grid gap-3">
      {!rows.length ? <>
        <label>Paste your items or services<textarea placeholder={examples} className={fieldClass} rows={4} disabled={!!photo}
          maxLength={12000} value={text} onChange={e => setText(e.target.value)} /></label>
        {aiEnabled && <label>Or choose a price list photo<input key={fileKey} type="file" accept="image/jpeg,image/png,image/webp" disabled={!!text.trim()}
          onChange={e => setPhoto(e.target.files?.[0])} /></label>}
        {photo && <button type="button" onClick={() => { setPhoto(undefined); setFileKey(k => k+1); }}>Remove photo</button>}
        <p className="text-sm">One item per line, up to 80 at a time. {aiEnabled && 'Photos and unstructured lists go to AI. Only use public price lists. Do not upload prescriptions, bills, customer details or private information.'}</p>
        <button type="button" className={buttonClass} disabled={!photo && !text.trim()} onClick={() => void extract()}>{busy ? 'Reading…' : 'Preview items'}</button>
      </> : <form onSubmit={e => { e.preventDefault(); void publish(); }} className="space-y-2">
        {rows.map((row,index) => <div key={index} className="grid gap-2 sm:grid-cols-4">
          {(['section','name','price'] as const).map(field => <label key={field} className="text-sm">
            {field === 'price' ? 'Price (₹)' : field === 'section' ? 'Section' : 'Item'}
            <input className={fieldClass} required type={field === 'price' ? 'number' : 'text'} min="0" max="99999999.99" step="0.01"
              maxLength={field === 'section' ? 80 : 120} value={row[field]} onChange={e => setRows(prev => prev.map((r,i) => i === index ? { ...r, [field]: e.target.value } : r))} />
          </label>)}
          <button type="button" aria-label={`Remove ${row.name}`} onClick={() => setRows(prev => prev.filter((_,i) => i !== index))}>Remove</button>
        </div>)}
        <button className={buttonClass} type="submit">{busy ? 'Saving…' : `Add ${rows.length} reviewed items`}</button>
        <button type="button" className={buttonClass} onClick={() => { setRows([]); setMessage(''); }}>Back to source</button>
      </form>}
    </fieldset>
    {message && <p role="status" className="text-sm">{message}</p>}
  </section>;
}

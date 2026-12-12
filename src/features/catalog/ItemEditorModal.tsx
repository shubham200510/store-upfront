import { useState } from 'react';
import type { FormEvent } from 'react';
import { BottomSheet } from '@/shared/animations/BottomSheet';
import { upsertItem } from '@/data/adminApi';
import { supabase } from '@/data/supabase';
import type { Item, Section } from '@/types/business';
import { ImageUploadField } from './ImageUploadField';
import { buttonClass, errorText, fieldClass, formText, formUrl, primaryClass } from '@/shared/console/adminUi';

interface ItemEditorModalProps {
  section: Section;
  item?: Item;
  sortOrder: number;
  onClose: () => void;
  onSaved: (item: Item) => void;
}

export function ItemEditorModal({ section, item, sortOrder, onClose, onSaved }: ItemEditorModalProps) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [description, setDescription] = useState(item?.description ?? '');
  const [draft, setDraft] = useState('');
  const [drafting, setDrafting] = useState(false);

  async function suggest(name: string) {
    if (!supabase || drafting) return;
    setDraft('');
    setError('');
    if (!name || name.length > 120) { setError('Enter an item name of up to 120 characters first.'); return; }
    setDrafting(true);
    try {
      const result = await supabase.functions.invoke<{ draft: string }>('catalog-draft', { body: { businessId: section.business_id, name } });
      if (result.error || !result.data?.draft) {
        throw new Error(result.error?.context?.status === 429 ? 'Daily AI draft limit reached.' : 'AI drafting is unavailable. You can enter a description and save.');
      }
      setDraft(result.data.draft);
    } catch (failure) { setError(errorText(failure)); }
    finally { setDrafting(false); }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setError('');

    try {
      const name = formText(form, 'name');
      const priceInput = formText(form, 'price');
      const price = Number(priceInput);
      if (!name || !priceInput || !Number.isFinite(price) || price < 0 || price > 99_999_999.99
        || Math.abs(price * 100 - Math.round(price * 100)) > 0.000002) {
        throw new Error('Enter an item name and a valid price with up to two decimal places.');
      }

      const diet = formText(form, 'is_veg');
      const fields = {
        business_id: section.business_id,
        section_id: section.id,
        name,
        price,
        description: formText(form, 'description') || null,
        unit_label: formText(form, 'unit_label') || null,
        image_url: formUrl(form, 'image_url'),
        is_veg: diet === 'veg' ? true : diet === 'non_veg' ? false : null,
        is_bestseller: form.has('is_bestseller'),
        in_stock: form.has('in_stock'),
        sort_order: item?.sort_order ?? sortOrder,
      };
      onSaved(await upsertItem(item ? { ...fields, id: item.id } : fields));
    } catch (failure) {
      setError(errorText(failure));
    } finally {
      setBusy(false);
    }
  }

  return (
    <BottomSheet isOpen onClose={() => { if (!busy) onClose(); }} title={item ? 'Edit item' : 'Add item'}>
      <form onSubmit={(event) => void submit(event)} className="grid gap-3 pb-2 text-sm font-semibold">
        <p className="text-sm font-normal text-stone-700">{section.title}</p>
        <fieldset disabled={busy} className="grid gap-3 sm:grid-cols-2">
          <label className="grid gap-1 sm:col-span-2">
            Item name
            <input name="name" defaultValue={item?.name} required className={fieldClass} />
          </label>
          <label className="grid gap-1 sm:col-span-2">
            Description
            <textarea name="description" rows={2} value={description} onChange={(event) => setDescription(event.target.value)} className={fieldClass} />
          </label>
          {supabase && import.meta.env.VITE_CATALOG_AI_ENABLED === 'true' && <div className="sm:col-span-2">
            <button type="button" className={buttonClass} disabled={drafting} onClick={(event) => {
              const form = event.currentTarget.form;
              if (form) void suggest(formText(new FormData(form), 'name'));
            }}>{drafting ? 'Drafting…' : 'Draft from item name with AI'}</button>
            <p className="mt-1 text-xs text-stone-600">AI receives the item name. Use only public product information.</p>
            {draft && <div role="status"><p>{draft}</p><button type="button" className={buttonClass}
              onClick={() => { setDescription(draft); setDraft(''); }}>Use this draft</button></div>}
          </div>}
          <label className="grid gap-1">
            Price (₹)
            <input name="price" type="number" inputMode="decimal" step="0.01" min="0" max="99999999.99"
              defaultValue={item?.price} required className={fieldClass} />
          </label>
          <label className="grid gap-1">
            Unit label
            <input name="unit_label" defaultValue={item?.unit_label ?? ''} className={fieldClass} />
          </label>
          <label className="grid gap-1">
            Dietary label
            <select name="is_veg" defaultValue={item?.is_veg === true ? 'veg' : item?.is_veg === false ? 'non_veg' : ''} className={fieldClass}>
              <option value="">Unspecified</option>
              <option value="veg">Vegetarian</option>
              <option value="non_veg">Non-vegetarian</option>
            </select>
          </label>
          <ImageUploadField name="image_url" label="Item photo" kind="photo" businessId={section.business_id} defaultValue={item?.image_url} />
          <label className="inline-flex min-h-11 items-center gap-2">
            <input type="checkbox" name="is_bestseller" defaultChecked={item?.is_bestseller} className="size-4 accent-stone-900" />
            Bestseller
          </label>
          <label className="inline-flex min-h-11 items-center gap-2">
            <input type="checkbox" name="in_stock" defaultChecked={item?.in_stock ?? true} className="size-4 accent-stone-900" />
            In stock
          </label>
        </fieldset>
        {error && <p role="alert" className="text-red-800">{error}</p>}
        <div className="flex flex-wrap gap-2">
          <button type="submit" disabled={busy} className={primaryClass}>{busy ? 'Saving…' : 'Save Item'}</button>
          <button type="button" disabled={busy} onClick={onClose} className={buttonClass}>Cancel</button>
        </div>
      </form>
    </BottomSheet>
  );
}

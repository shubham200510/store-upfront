import { useState } from 'react';
import type { FormEvent } from 'react';
import { BottomSheet } from '@/components/animations/BottomSheet';
import { upsertItem } from '@/lib/adminApi';
import type { Item, Section } from '@/types/business';
import { buttonClass, errorText, fieldClass, formText, formUrl, primaryClass } from './adminUi';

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

      const stockInput = formText(form, 'stock_quantity');
      const stockQuantity = stockInput ? Number(stockInput) : null;
      if (stockQuantity !== null && (!Number.isInteger(stockQuantity) || stockQuantity < 0 || stockQuantity > 2147483647)) {
        throw new Error('Enter a whole, nonnegative stock quantity.');
      }
      const stock = stockQuantity === (item?.stock_quantity ?? null) ? {} : { stock_quantity: stockQuantity };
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
        ...stock,
        sort_order: item?.sort_order ?? sortOrder,
      };
      onSaved(await upsertItem(item ? { ...fields, id: item.id } : fields, item?.stock_quantity ?? null));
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
            <textarea name="description" rows={2} defaultValue={item?.description ?? ''} className={fieldClass} />
          </label>
          <label className="grid gap-1">
            Price (₹)
            <input name="price" type="number" inputMode="decimal" step="0.01" min="0" max="99999999.99"
              defaultValue={item?.price} required className={fieldClass} />
          </label>
          <label className="grid gap-1">
            Stock quantity (leave blank for uncounted stock)
            <input name="stock_quantity" type="number" min="0" max="2147483647" step="1"
              defaultValue={item?.stock_quantity ?? ''} className={fieldClass} />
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
          <label className="grid gap-1">
            Image URL
            <input name="image_url" type="url" defaultValue={item?.image_url ?? ''} className={fieldClass} />
          </label>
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

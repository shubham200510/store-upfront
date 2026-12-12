import { useState } from 'react';
import type { FormEvent } from 'react';
import { formatINR } from '@/shared/lib/format';
import type { Item, Section } from '@/types/business';
import { buttonClass, fieldClass, formText } from '@/shared/console/adminUi';

interface CatalogSectionsProps {
  sections: readonly Section[];
  items: readonly Item[];
  busy: boolean;
  onSaveSection: (title: string, id?: string) => Promise<boolean>;
  onDeleteSection: (section: Section) => void;
  onEditItem: (section: Section, item?: Item) => void;
  onToggleStock: (item: Item) => void;
  onDeleteItem: (item: Item) => void;
}

export function CatalogSections({
  sections, items, busy, onSaveSection, onDeleteSection, onEditItem, onToggleStock, onDeleteItem,
}: CatalogSectionsProps) {
  const [renamingId, setRenamingId] = useState<string>();

  async function submit(event: FormEvent<HTMLFormElement>, id?: string) {
    event.preventDefault();
    const form = event.currentTarget;
    const title = formText(new FormData(form), 'sectionTitle');
    if (!title) return;

    if (await onSaveSection(title, id)) {
      if (id) setRenamingId(undefined);
      else form.reset();
    }
  }

  return (
    <section className="space-y-3" aria-label="Sections and items">
      <h3 className="font-serif text-xl font-semibold">Sections and items</h3>
      <form onSubmit={(event) => void submit(event)} className="flex flex-wrap items-end gap-2">
        <label className="min-w-40 flex-1 text-sm font-medium">
          New section name
          <input type="text" name="sectionTitle" required className={`mt-1 ${fieldClass}`} disabled={busy} />
        </label>
        <button type="submit" className={buttonClass} disabled={busy}>Add Section</button>
      </form>

      {sections.length === 0 && <p className="text-sm text-stone-700">Add a section to start your catalog.</p>}
      {sections.map((section) => (
        <article key={section.id} className="rounded-md border border-stone-300 bg-[#FFFCF7]">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-200 p-3">
            <h4 className="break-words text-base font-bold">{section.title}</h4>
            <div className="flex flex-wrap gap-2">
              <button type="button" className={buttonClass} disabled={busy} onClick={() => onEditItem(section)}>Add Item</button>
              <button type="button" className={buttonClass} disabled={busy}
                aria-expanded={renamingId === section.id} onClick={() => setRenamingId(section.id)}>Rename</button>
              <button type="button" className={`${buttonClass} text-red-800`} disabled={busy}
                aria-label={`Delete section ${section.title}`} onClick={() => onDeleteSection(section)}>Delete</button>
            </div>
          </div>
          {renamingId === section.id && (
            <form onSubmit={(event) => void submit(event, section.id)} className="flex flex-wrap items-end gap-2 border-b border-stone-200 p-3">
              <label className="min-w-40 flex-1 text-sm font-medium">
                Section name
                <input name="sectionTitle" defaultValue={section.title} required disabled={busy} className={`mt-1 ${fieldClass}`} />
              </label>
              <button type="submit" className={buttonClass} disabled={busy}>Save Name</button>
              <button type="button" className={buttonClass} disabled={busy} onClick={() => setRenamingId(undefined)}>Cancel</button>
            </form>
          )}
          <ul className="divide-y divide-stone-200">
            {items.filter((item) => item.section_id === section.id).map((item) => (
              <li key={item.id} className="flex flex-wrap items-center justify-between gap-2 p-3">
                <div className="min-w-0">
                  <p className="break-words text-sm font-semibold">{item.name}</p>
                  <p className="text-sm tabular-nums text-stone-700">{formatINR(item.price)}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button type="button" disabled={busy} onClick={() => onToggleStock(item)}
                    aria-label={`${item.name}: ${item.in_stock ? 'In Stock' : 'Sold Out'}`}
                    className={`${buttonClass} ${item.in_stock ? 'border-emerald-800/25 text-emerald-900' : 'border-amber-800/25 text-amber-950'}`}>
                    {item.in_stock ? 'In Stock' : 'Sold Out'}
                  </button>
                  <button type="button" className={buttonClass} disabled={busy} aria-label={`Edit ${item.name}`}
                    onClick={() => onEditItem(section, item)}>Edit</button>
                  <button type="button" className={`${buttonClass} text-red-800`} disabled={busy}
                    aria-label={`Delete ${item.name}`} onClick={() => onDeleteItem(item)}>Delete</button>
                </div>
              </li>
            ))}
          </ul>
        </article>
      ))}
    </section>
  );
}

import { useRef, useState } from 'react';
import {
  applyCatalogStarter, deleteGalleryOffer, deleteItem, deleteSection, toggleItemStock, upsertGalleryOffer, upsertSection,
} from '@/data/catalog';
import type { BusinessWorkspace } from '@/types/workspace';
import type { Item, Section } from '@/types/business';
import { CatalogMediaEditor } from './CatalogMediaEditor';
import { CatalogBulkImport } from './import/CatalogBulkImport';
import { MenuImport } from './import/MenuImport';
import { supabase } from '@/data/supabase';
import { CatalogSections } from './CatalogSections';
import { catalogStarters } from '@/features/catalog/catalogStarters';
import { ItemEditorModal } from './ItemEditorModal';
import { errorText, nextSortOrder, saveRow } from '@/shared/console/adminUi';

type WorkspaceChange = (previous: BusinessWorkspace) => BusinessWorkspace;

interface CatalogEditorProps {
  workspace: BusinessWorkspace;
  onChange: (update: WorkspaceChange) => void;
}

export function CatalogEditor({ workspace, onChange }: CatalogEditorProps) {
  const { business, sections, items, galleryOffers } = workspace;
  const [editor, setEditor] = useState<{ section: Section; item?: Item }>();
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ message: string; error?: boolean }>();
  const inFlight = useRef(false);

  async function mutate(action: () => Promise<WorkspaceChange>, message: string): Promise<boolean> {
    if (inFlight.current) return false;
    inFlight.current = true;
    setBusy(true);
    setFeedback(undefined);

    try {
      onChange(await action());
      setFeedback({ message });
      return true;
    } catch (failure) {
      setFeedback({ message: errorText(failure), error: true });
      return false;
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  }

  return (
    <section className="space-y-5" aria-label="Catalog and offers">
      <h2 className="font-serif text-2xl font-semibold">Catalog &amp; Offers</h2>
      {feedback && <p role={feedback.error ? 'alert' : 'status'} className={`text-sm ${feedback.error ? 'text-red-800' : 'text-stone-700'}`}>{feedback.message}</p>}
      {supabase && <MenuImport key={business.id} shop={business.id} category={business.category}
        aiEnabled={import.meta.env.VITE_CATALOG_AI_ENABLED === 'true'} onChange={onChange} />}
      {items.length > 0 && <button type="button" disabled={busy} className="rounded-lg border px-4 py-2"
        onClick={async () => {
          setBusy(true);
          try {
            const { buildPriceList, downloadPdf } = await import('@/features/orders/receiptPdf');
            downloadPdf(buildPriceList(workspace));
          } catch (failure) { setFeedback({message:errorText(failure),error:true}); }
          finally { setBusy(false); }
        }}>Download price list PDF</button>}
      <details><summary className="cursor-pointer text-sm">Import a spreadsheet</summary>
        <CatalogBulkImport workspace={workspace} disabled={busy} onChange={onChange} /></details>
      {!sections.length && <button type="button" disabled={busy} className="rounded-lg border px-4 py-2"
        onClick={() => void mutate(async () => {
          const added = await applyCatalogStarter(business.id, catalogStarters[business.category]);
          return (previous) => ({ ...previous, sections: added.reduce((rows, section) => saveRow(rows, section), previous.sections) });
        }, 'Starter sections added. You can rename them and add your own items.')}>
        Start with {catalogStarters[business.category].join(' · ')}
      </button>}
      <CatalogSections
        sections={sections}
        items={items}
        busy={busy}
        onSaveSection={(title, id) => mutate(async () => {
          const saved = await upsertSection(id ? { id, business_id: business.id, title } : { business_id: business.id, title, sort_order: nextSortOrder(sections) });
          return (previous) => ({ ...previous, sections: saveRow(previous.sections, saved) });
        }, 'Section saved.')}
        onDeleteSection={(section) => {
          if (!window.confirm(`Delete "${section.title}" and all its items?`)) return;
          void mutate(async () => {
            await deleteSection(business.id, section.id);
            return (previous) => ({
              ...previous,
              sections: previous.sections.filter((row) => row.id !== section.id),
              items: previous.items.filter((row) => row.section_id !== section.id),
            });
          }, 'Section deleted.');
        }}
        onEditItem={(section, item) => setEditor({ section, item })}
        onToggleStock={(item) => void mutate(async () => {
          const saved = await toggleItemStock(business.id, item.id, !item.in_stock);
          return (previous) => ({ ...previous, items: saveRow(previous.items, saved) });
        }, 'Stock status updated.')}
        onDeleteItem={(item) => {
          if (!window.confirm(`Delete "${item.name}"?`)) return;
          void mutate(async () => {
            await deleteItem(business.id, item.id);
            return (previous) => ({ ...previous, items: previous.items.filter((row) => row.id !== item.id) });
          }, 'Item deleted.');
        }}
      />
      <CatalogMediaEditor
        businessId={business.id}
        entries={galleryOffers}
        busy={busy}
        onAdd={(fields) => mutate(async () => {
          const saved = await upsertGalleryOffer({ ...fields, business_id: business.id, sort_order: nextSortOrder(galleryOffers) });
          return (previous) => ({ ...previous, galleryOffers: saveRow(previous.galleryOffers, saved) });
        }, 'Content added.')}
        onToggle={(entry) => void mutate(async () => {
          const saved = await upsertGalleryOffer({ id: entry.id, business_id: business.id, is_active: !entry.is_active });
          return (previous) => ({ ...previous, galleryOffers: saveRow(previous.galleryOffers, saved) });
        }, 'Visibility updated.')}
        onDelete={(entry) => {
          if (!window.confirm(`Delete "${entry.title || 'this entry'}"?`)) return;
          void mutate(async () => {
            await deleteGalleryOffer(business.id, entry.id);
            return (previous) => ({ ...previous, galleryOffers: previous.galleryOffers.filter((row) => row.id !== entry.id) });
          }, 'Content deleted.');
        }}
      />
      {editor && (
        <ItemEditorModal
          section={editor.section}
          item={editor.item}
          sortOrder={nextSortOrder(items.filter((item) => item.section_id === editor.section.id))}
          onClose={() => setEditor(undefined)}
          onSaved={(item) => {
            onChange((previous) => ({ ...previous, items: saveRow(previous.items, item) }));
            setEditor(undefined);
            setFeedback({ message: 'Item saved.' });
          }}
        />
      )}
    </section>
  );
}

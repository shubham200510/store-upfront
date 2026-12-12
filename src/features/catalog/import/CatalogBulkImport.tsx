import { useMemo, useState } from 'react';
import { Upload } from 'lucide-react';
import type { BusinessWorkspace } from '@/types/workspace';
import { downloadTemplate } from './template';
import { mergeById, saveCatalogCsv } from './saveCatalogCsv';

interface CatalogBulkImportProps {
  workspace: BusinessWorkspace;
  disabled?: boolean;
  onChange: (update: (previous: BusinessWorkspace) => BusinessWorkspace) => void;
}

export function CatalogBulkImport({ workspace, disabled, onChange }: CatalogBulkImportProps) {
  const { sections, items } = workspace;
  const [file, setFile] = useState<File | null>(null);
  const [isImporting, setIsImporting] = useState(false);
  const [feedback, setFeedback] = useState<{ message: string; error?: boolean }>();

  const existingSectionCount = sections.length;
  const existingItemCount = items.length;

  const selectedFileLabel = useMemo(() => {
    if (!file) return 'No CSV selected';
    return `${file.name} · ${(file.size / 1024).toFixed(1)} KB`;
  }, [file]);

  async function handleImport() {
    if (!file || isImporting || disabled) return;

    setIsImporting(true);
    setFeedback(undefined);

    try {
      const text = await file.text();
      const { savedItems, savedSections } = await saveCatalogCsv(workspace, text);
      onChange((previous) => ({
        ...previous,
        sections: mergeById(previous.sections, savedSections),
        items: mergeById(previous.items, savedItems),
      }));

      setFile(null);
      setFeedback({
        message: `Imported ${savedItems.length} items and ${savedSections.length} new sections.`,
      });
    } catch (error) {
      setFeedback({
        message: error instanceof Error ? error.message : 'Import failed.',
        error: true,
      });
    } finally {
      setIsImporting(false);
    }
  }

  return (
    <section className="rounded-xl border border-dashed border-stone-300 bg-stone-50 p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-semibold text-stone-950">Bulk import catalogue</h3>
          <p className="mt-1 text-sm text-stone-600">
            Add sections, items and size variants from one CSV file. Current catalogue: {existingSectionCount} sections, {existingItemCount} items.
          </p>
          <p className="mt-1 text-xs text-stone-500">
            Required columns: section, name, price. Optional: description, image_url, in_stock, unit_label, is_bestseller, is_veg, variants.
          </p>
        </div>

        <button
          type="button"
          onClick={downloadTemplate}
          className="min-h-10 rounded-lg border border-stone-300 bg-white px-3 text-sm font-semibold text-stone-800 hover:bg-stone-100"
        >
          Download CSV template
        </button>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-[1fr_auto]">
        <label className="block">
          <span className="sr-only">Choose CSV file</span>
          <input
            type="file"
            accept=".csv,text/csv"
            disabled={disabled || isImporting}
            onChange={(event) => setFile(event.target.files?.[0] ?? null)}
            className="block w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm file:mr-3 file:rounded-md file:border-0 file:bg-stone-900 file:px-3 file:py-2 file:text-sm file:font-semibold file:text-white disabled:opacity-60"
          />
          <span className="mt-1 block text-xs text-stone-500">{selectedFileLabel}</span>
        </label>

        <button
          type="button"
          onClick={handleImport}
          disabled={!file || disabled || isImporting}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-stone-950 px-4 text-sm font-semibold text-white hover:bg-stone-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Upload size={16} aria-hidden="true" />
          {isImporting ? 'Importing...' : 'Import CSV'}
        </button>
      </div>

      {feedback && (
        <p role={feedback.error ? 'alert' : 'status'} className={`mt-3 text-sm font-medium ${feedback.error ? 'text-red-800' : 'text-stone-700'}`}>
          {feedback.message}
        </p>
      )}
    </section>
  );
}

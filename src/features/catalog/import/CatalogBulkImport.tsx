import { useMemo, useState } from 'react';
import { Upload } from 'lucide-react';
import { upsertItem, upsertSection } from '@/data/adminApi';
import type { BusinessWorkspace } from '@/data/adminApi';
import type { Item, ItemMetadata, Section } from '@/types/business';

interface CatalogBulkImportProps {
  workspace: BusinessWorkspace;
  disabled?: boolean;
  onChange: (update: (previous: BusinessWorkspace) => BusinessWorkspace) => void;
}

interface CsvRow {
  rowNumber: number;
  values: Record<string, string>;
}

interface ParsedVariant {
  id: string;
  name: string;
  price: number;
}

const templateRows = [
  ['section', 'name', 'description', 'price', 'image_url', 'in_stock', 'unit_label', 'is_bestseller', 'is_veg', 'variants'],
  ['Lipstick', 'Matte Red Lipstick', 'Long lasting matte lipstick', '249', '', 'true', 'pc', 'true', '', ''],
  ['Skincare', 'Aloe Vera Gel', 'Fresh aloe vera gel', '199', '', 'true', '200g', '', '', ''],
  ['Hair Care', 'Herbal Shampoo', 'Sulphate-free shampoo', '299', '', 'true', '', '', '', 'Small:299|Large:499'],
];

function csvEscape(value: string): string {
  if (/[",\n]/.test(value)) return `"${value.replace(/"/g, '""')}"`;
  return value;
}

function downloadTemplate() {
  const csv = templateRows.map((row) => row.map(csvEscape).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = 'storeupfront-catalog-import-template.csv';
  anchor.click();
  URL.revokeObjectURL(url);
}

function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let inQuotes = false;

  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];
    const next = text[index + 1];

    if (char === '"') {
      if (inQuotes && next === '"') {
        cell += '"';
        index += 1;
      } else {
        inQuotes = !inQuotes;
      }
      continue;
    }

    if (char === ',' && !inQuotes) {
      row.push(cell.trim());
      cell = '';
      continue;
    }

    if ((char === '\n' || char === '\r') && !inQuotes) {
      if (char === '\r' && next === '\n') index += 1;
      row.push(cell.trim());
      if (row.some((value) => value.length > 0)) rows.push(row);
      row = [];
      cell = '';
      continue;
    }

    cell += char;
  }

  row.push(cell.trim());
  if (row.some((value) => value.length > 0)) rows.push(row);

  return rows;
}

function normalizeHeader(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, '_');
}

function parseRows(text: string): CsvRow[] {
  const rows = parseCsv(text);
  if (rows.length < 2) throw new Error('CSV needs a header row and at least one item row.');

  const headers = rows[0].map(normalizeHeader);

  return rows.slice(1).map((row, index) => {
    const values: Record<string, string> = {};
    headers.forEach((header, headerIndex) => {
      values[header] = row[headerIndex]?.trim() ?? '';
    });

    return {
      rowNumber: index + 2,
      values,
    };
  }).filter((row) => Object.values(row.values).some(Boolean));
}

function readValue(row: CsvRow, names: string[]): string {
  for (const name of names) {
    const value = row.values[name];
    if (value) return value;
  }

  return '';
}

function parseMoney(value: string, rowNumber: number, fieldName: string): number {
  const cleaned = value.replace(/[₹,\s]/g, '');
  const parsed = Number(cleaned);

  if (!Number.isFinite(parsed) || parsed < 0) {
    throw new Error(`Row ${rowNumber}: "${fieldName}" must be a valid number.`);
  }

  return Math.round(parsed * 100) / 100;
}

function parseBoolean(value: string, fallback: boolean): boolean {
  const normalized = value.trim().toLowerCase();
  if (!normalized) return fallback;
  return ['true', 'yes', 'y', '1', 'in stock', 'available'].includes(normalized);
}

function slugify(value: string): string {
  const slug = value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

  return slug || crypto.randomUUID();
}

function parseVariants(value: string, rowNumber: number): ParsedVariant[] {
  if (!value.trim()) return [];

  return value.split('|').map((part, index) => {
    const [rawName, rawPrice] = part.split(':');
    const name = rawName?.trim();
    const priceText = rawPrice?.trim();

    if (!name || !priceText) {
      throw new Error(`Row ${rowNumber}: variant format should be "Small:299|Large:499".`);
    }

    return {
      id: `${slugify(name)}-${index + 1}`,
      name,
      price: parseMoney(priceText, rowNumber, 'variant price'),
    };
  });
}

function mergeById<T extends { id: string }>(existing: T[], updates: T[]): T[] {
  const byId = new Map(existing.map((row) => [row.id, row]));

  for (const update of updates) {
    byId.set(update.id, update);
  }

  return Array.from(byId.values()).sort((a, b) => {
    const first = 'sort_order' in a && typeof a.sort_order === 'number' ? a.sort_order : 0;
    const second = 'sort_order' in b && typeof b.sort_order === 'number' ? b.sort_order : 0;
    return first - second;
  });
}

export function CatalogBulkImport({ workspace, disabled, onChange }: CatalogBulkImportProps) {
  const { business, sections, items } = workspace;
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
      const rows = parseRows(text);

      if (rows.length > 300) {
        throw new Error('Maximum 300 items can be imported at once.');
      }

      const workingSections: Section[] = [...sections];
      const savedSections: Section[] = [];
      const savedItems: Item[] = [];
      const sectionByTitle = new Map(
        workingSections.map((section) => [section.title.trim().toLowerCase(), section]),
      );

      for (const row of rows) {
        const sectionTitle = readValue(row, ['section', 'category', 'collection']);
        const itemName = readValue(row, ['name', 'item', 'product', 'item_name']);
        const description = readValue(row, ['description', 'desc']);
        const priceText = readValue(row, ['price', 'rate', 'amount']);
        const imageUrl = readValue(row, ['image_url', 'image', 'photo_url']);
        const inStockText = readValue(row, ['in_stock', 'stock', 'available']);
        const unitLabel = readValue(row, ['unit_label', 'unit']);
        const bestsellerText = readValue(row, ['is_bestseller', 'bestseller']);
        const vegText = readValue(row, ['is_veg', 'veg']);
        const variantText = readValue(row, ['variants', 'sizes', 'options']);

        if (!sectionTitle) throw new Error(`Row ${row.rowNumber}: section is required.`);
        if (!itemName) throw new Error(`Row ${row.rowNumber}: name is required.`);

        const variants = parseVariants(variantText, row.rowNumber);
        const price = priceText
          ? parseMoney(priceText, row.rowNumber, 'price')
          : variants[0]?.price;

        if (price === undefined) {
          throw new Error(`Row ${row.rowNumber}: price is required when variants are empty.`);
        }

        let section = sectionByTitle.get(sectionTitle.trim().toLowerCase());

        if (!section) {
          section = await upsertSection({
            business_id: business.id,
            title: sectionTitle,
            sort_order: workingSections.length,
          });

          workingSections.push(section);
          savedSections.push(section);
          sectionByTitle.set(sectionTitle.trim().toLowerCase(), section);
        }

        const metadata: ItemMetadata = variants.length > 0 ? { variants } : {};

        const item = await upsertItem({
          business_id: business.id,
          section_id: section.id,
          name: itemName,
          description: description || null,
          price,
          image_url: imageUrl || null,
          unit_label: unitLabel || null,
          in_stock: parseBoolean(inStockText, true),
          is_bestseller: parseBoolean(bestsellerText, false),
          is_veg: vegText ? parseBoolean(vegText, false) : null,
          metadata,
          sort_order: items.filter((existingItem) => existingItem.section_id === section?.id).length
            + savedItems.filter((savedItem) => savedItem.section_id === section?.id).length,
        });

        savedItems.push(item);
      }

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

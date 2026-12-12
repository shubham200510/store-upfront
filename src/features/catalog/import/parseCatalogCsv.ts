import type { ItemMetadata } from '@/types/business';

interface CsvRow {
  rowNumber: number;
  values: Record<string, string>;
}

interface ParsedVariant {
  id: string;
  name: string;
  price: number;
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

  if (inQuotes) throw new Error('CSV has an unfinished quoted field.');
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

export function parseCatalogCsv(text: string) {
  const rows = parseRows(text);

  if (rows.length > 300) {
    throw new Error('Maximum 300 items can be imported at once.');
  }

  return rows.map(row => {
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
    const metadata: ItemMetadata = variants.length > 0 ? { variants } : {};
    return {
      sectionTitle,
      fields: {
        name: itemName,
        description: description || null,
        price,
        image_url: imageUrl || null,
        unit_label: unitLabel || null,
        in_stock: parseBoolean(inStockText, true),
        is_bestseller: parseBoolean(bestsellerText, false),
        is_veg: vegText ? parseBoolean(vegText, false) : null,
        metadata,
      },
    };
  });
}

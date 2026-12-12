import { upsertItem, upsertSection } from '@/data/catalog';
import type { BusinessWorkspace } from '@/types/workspace';
import type { Item, Section } from '@/types/business';
import { parseCatalogCsv } from './parseCatalogCsv';

export async function saveCatalogCsv(workspace: BusinessWorkspace, text: string) {
  const { business, sections, items } = workspace;
  // Validate every row before the first database write.
  const rows = parseCatalogCsv(text);
  const workingSections: Section[] = [...sections];
  const savedSections: Section[] = [];
  const savedItems: Item[] = [];
  const sectionByTitle = new Map(
    workingSections.map((section) => [section.title.trim().toLowerCase(), section]),
  );

  for (const { sectionTitle, fields } of rows) {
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

    const item = await upsertItem({
      business_id: business.id,
      section_id: section.id,
      ...fields,
      sort_order: items.filter((existingItem) => existingItem.section_id === section?.id).length
        + savedItems.filter((savedItem) => savedItem.section_id === section?.id).length,
    });

    savedItems.push(item);
  }

  return { savedItems, savedSections };
}

export function mergeById<T extends { id: string }>(existing: T[], updates: T[]): T[] {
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

import { Check, Search } from 'lucide-react';
import { useState } from 'react';
import { formatINR } from '@/shared/lib/format';
import type { Item, ItemMetadata, SectionWithItems } from '@/types/business';

function getCareTags(metadata: ItemMetadata): string[] {
  const raw: unknown = 'tags' in metadata ? metadata.tags : undefined;
  const tags: readonly unknown[] = Array.isArray(raw) ? raw : [];
  return [...new Set(tags.filter((tag): tag is string => typeof tag === 'string').map((tag) => tag.trim()).filter(Boolean))];
}

const pill = 'min-h-10 rounded-full border border-slate-300 px-2.5 text-xs font-semibold text-slate-700 aria-pressed:border-[var(--laundry-accent)] aria-pressed:bg-sky-50 aria-pressed:text-sky-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-sky-700';

function RateRow({ item, noted, onToggle }: { item: Item; noted: boolean; onToggle: () => void }) {
  const [selectedId, setSelectedId] = useState<string>();
  const variants = item.metadata.variants ?? [];
  const variant = variants.find((option) => option.id === selectedId) ?? variants[0];
  const tags = getCareTags(item.metadata);

  return (
    <li className="space-y-2 px-3 py-3 sm:px-4">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
        <div className="min-w-0">
          <h4 className="break-words text-sm font-bold">{item.name}</h4>
          {item.description && <p className="mt-0.5 text-xs leading-relaxed text-[var(--laundry-muted)]">{item.description}</p>}
        </div>
        <p className="text-right tabular-nums" aria-live="polite">
          <span className="block text-sm font-bold">{formatINR(variant?.price ?? item.price)}</span>
          {item.unit_label && <span className="block text-xs text-[var(--laundry-muted)]">{item.unit_label}</span>}
        </p>
      </div>
      {tags.length > 0 && <ul aria-label="Care tags" className="flex flex-wrap gap-1">
        {tags.map(tag => <li key={tag} className="rounded-full bg-slate-100 px-1.5 py-0.5 text-[11px] text-slate-700">{tag}</li>)}
      </ul>}
      <div className="flex flex-wrap items-center justify-between gap-2">
        {variants.length > 0 && <div role="group" aria-label={`Turnaround options for ${item.name}`} className="flex flex-wrap gap-1.5">
          {variants.map(option => <button key={option.id} type="button" aria-pressed={option.id === variant?.id}
            onClick={() => setSelectedId(option.id)} className={pill}>{option.name}</button>)}
        </div>}
        <button type="button" aria-pressed={noted} onClick={onToggle} aria-label={`Pickup note for ${item.name}`}
          className={`ml-auto inline-flex shrink-0 items-center gap-1 border-sky-200 text-sky-800 ${pill}`}>
          {noted ? <><Check size={14} aria-hidden="true" /> Added</> : '+ Note'}
        </button>
      </div>
    </li>
  );
}

export function RateCardList({ sections, notedIds, onToggle, onBookPickup }: {
  sections: readonly SectionWithItems[];
  notedIds: ReadonlySet<Item['id']>;
  onToggle: (item: Item) => void;
  onBookPickup: () => void;
}) {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const active = sections.filter(section => section.is_active && section.items.length > 0);
  const tagCounts = new Map<string, number>();
  for (const item of active.flatMap(section => section.items)) {
    for (const tag of getCareTags(item.metadata)) tagCounts.set(tag, (tagCounts.get(tag) ?? 0) + 1);
  }
  const sectionLabels = new Set(['all', ...active.map(section => section.title.toLowerCase())]);
  const filters = [
    { id: 'all', label: 'All' },
    ...active.map(({ id, title }) => ({ id: `section:${id}`, label: title })),
    ...[...tagCounts].filter(([tag, count]) => count > 1 && !sectionLabels.has(tag.toLowerCase()))
      .map(([tag]) => ({ id: `tag:${tag}`, label: tag })),
  ];
  const selected = filters.some(option => option.id === filter) ? filter : 'all';
  const query = search.trim().toLowerCase();
  const visible = active.map(section => ({
    ...section,
    items: section.items.filter(item => {
      const tags = getCareTags(item.metadata);
      const matchesFilter = selected === 'all' || selected === `section:${section.id}` || tags.some(tag => selected === `tag:${tag}`);
      return matchesFilter && [item.name, item.description, item.unit_label, section.title, ...tags]
        .some(value => value?.toLowerCase().includes(query));
    }),
  })).filter(section => section.items.length > 0);

  return (
    <section className="space-y-3">
      <label className="flex items-center gap-2 rounded-lg border border-slate-300 bg-[var(--laundry-surface)] px-3 focus-within:outline focus-within:outline-2 focus-within:outline-offset-1 focus-within:outline-sky-700">
        <Search size={16} className="shrink-0 text-slate-500" aria-hidden="true" />
        <span className="sr-only">Search the rate card</span>
        <input type="search" value={search} onChange={event => setSearch(event.target.value)}
          placeholder="Search saree, blazer, curtains, wash & fold..."
          className="min-h-11 min-w-0 flex-1 bg-transparent text-base placeholder:text-xs focus:outline-none" />
      </label>
      <div role="group" aria-label="Rate card filters" className="no-scrollbar flex gap-1.5 overflow-x-auto px-0.5 py-1">
        {filters.map(({ id, label }) => <button key={id} type="button" className={`shrink-0 whitespace-nowrap ${pill}`}
          aria-pressed={id === selected} onClick={() => setFilter(id)}>{label}</button>)}
      </div>
      {notedIds.size > 0 && (
        <div className="sticky top-2 z-10 flex items-center justify-between gap-2 rounded-lg border border-sky-200 bg-sky-50 px-3 py-1.5 text-sky-950">
          <p role="status" className="text-xs font-semibold">{notedIds.size} noted {notedIds.size === 1 ? 'item' : 'items'}</p>
          <button type="button" onClick={onBookPickup} className="min-h-10 px-1.5 text-xs font-bold text-sky-800 underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-700">Go to Pickup Booking</button>
        </div>
      )}
      {visible.length === 0 && <p role="status" className="rounded-lg border border-slate-200 bg-white px-4 py-6 text-sm text-slate-700">No matching rates.</p>}
      {visible.map(section => (
        <section key={section.id} className="overflow-hidden rounded-xl border border-slate-200 bg-[var(--laundry-surface)]">
          <div className="flex flex-wrap items-end justify-between gap-2 border-b border-slate-200 bg-slate-50 px-3 py-2.5 sm:px-4">
            <div>
              <h3 className="[font-family:var(--laundry-heading)] text-base font-bold">{section.title}</h3>
              {section.subtitle && <p className="mt-0.5 text-xs text-[var(--laundry-muted)]">{section.subtitle}</p>}
            </div>
            <span className="text-xs font-semibold text-slate-600">Rate</span>
          </div>
          <ul aria-label={section.title} className="divide-y divide-slate-100">
            {section.items.map(item => <RateRow key={item.id} item={item} noted={notedIds.has(item.id)} onToggle={() => onToggle(item)} />)}
          </ul>
        </section>
      ))}
    </section>
  );
}

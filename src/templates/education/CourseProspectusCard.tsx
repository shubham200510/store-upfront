import { ChevronDown } from 'lucide-react';
import { useId, useState } from 'react';
import { formatINR } from '@/shared/lib/format';
import type { Item, ItemMetadata } from '@/types/business';

export function getCourseTags(metadata: ItemMetadata): string[] {
  const raw: unknown = 'tags' in metadata ? metadata.tags : undefined;
  const tags: readonly unknown[] = Array.isArray(raw) ? raw : [];
  return [...new Set(tags.filter((tag): tag is string => typeof tag === 'string').map(tag => tag.trim()).filter(Boolean))];
}

export function CourseProspectusCard({ item, onSelectCourse }: {
  item: Item;
  onSelectCourse: (item: Item, selectedVariantName?: string) => void;
}) {
  const descriptionId = useId();
  const [expanded, setExpanded] = useState(false);
  const [selectedId, setSelectedId] = useState<string>();
  const variants = item.metadata.variants ?? [];
  const selected = variants.find(variant => variant.id === selectedId) ?? variants[0];
  const tags = getCourseTags(item.metadata);

  return (
    <li className="space-y-3 rounded-xl border border-slate-200/90 bg-white p-4">
      <div>
        {item.is_bestseller && <span className="mb-1.5 inline-flex rounded bg-blue-50 px-1.5 py-0.5 text-[11px] font-bold text-blue-900">Popular Batch</span>}
        <h3 className="break-words [font-family:var(--edu-heading)] text-lg font-extrabold leading-snug tracking-tight">{item.name}</h3>
        {tags.length > 0 && <ul aria-label="Program highlights" className="mt-2 flex flex-wrap gap-1.5">
          {tags.map(tag => <li key={tag} className="rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-medium text-slate-700">{tag}</li>)}
        </ul>}
      </div>
      {variants.length > 0 && <fieldset>
        <legend className="text-xs font-semibold text-slate-700">Batch / Fee Plan</legend>
        <div className="mt-1.5 flex flex-wrap gap-1.5">
          {variants.map(variant => <button key={variant.id} type="button" aria-pressed={selected?.id === variant.id}
            onClick={() => setSelectedId(variant.id)}
            className="min-h-10 rounded-full border border-slate-300 px-2.5 text-xs font-semibold text-slate-700 aria-pressed:border-[var(--edu-accent)] aria-pressed:bg-blue-50 aria-pressed:text-blue-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1">
            {variant.name}
          </button>)}
        </div>
      </fieldset>}
      {item.description && <div className="border-t border-slate-200 pt-2">
        <button type="button" aria-expanded={expanded} aria-controls={descriptionId} onClick={() => setExpanded(previous => !previous)}
          className="group flex min-h-10 w-full items-center justify-between gap-2 text-left text-xs font-bold text-[var(--edu-accent)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1">
          Program &amp; Syllabus Overview
          <ChevronDown size={16} aria-hidden="true" className="shrink-0 group-aria-expanded:rotate-180" />
        </button>
        <p id={descriptionId} className={`whitespace-pre-line break-words text-sm leading-relaxed text-[var(--edu-muted)] ${expanded ? '' : 'line-clamp-2'}`}>{item.description}</p>
      </div>}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-3">
        {item.in_stock ? <p aria-live="polite" className="text-sm tabular-nums">
          <span className="sr-only">Fee </span><strong className="text-lg font-extrabold">{formatINR(selected?.price ?? item.price)}</strong>
          {item.unit_label && <span className="ml-1 text-xs text-slate-600">{item.unit_label}</span>}
        </p> : <span className="rounded bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-600">Seats Full</span>}
        <button type="button" disabled={!item.in_stock} onClick={() => onSelectCourse(item, selected?.name)}
          className="min-h-11 rounded-md bg-[var(--edu-accent)] px-3 text-sm font-bold text-white hover:brightness-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 disabled:bg-slate-200 disabled:text-slate-600">
          Book Free Demo
        </button>
      </div>
    </li>
  );
}

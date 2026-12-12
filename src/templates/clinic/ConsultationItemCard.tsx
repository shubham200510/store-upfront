import { Check, Clock } from 'lucide-react';
import { useState } from 'react';
import { formatINR } from '@/shared/lib/format';
import type { Item, ItemMetadata, ItemVariant } from '@/types/business';
import type { TemplateProps } from '@/types/template';

export function getCareTags(metadata: ItemMetadata): string[] {
  const raw: unknown = 'tags' in metadata ? metadata.tags : undefined;
  const tags: readonly unknown[] = Array.isArray(raw) ? raw : [];
  return [...new Set(tags.filter((tag): tag is string => typeof tag === 'string').map((tag) => tag.trim()).filter(Boolean))];
}

export function ConsultationItemCard({ item, cart }: { item: Item; cart: TemplateProps['cart'] }) {
  const [variantId, setVariantId] = useState<string>();
  const variants = item.metadata.variants ?? [];
  const line = cart.items.find((entry) => entry.item.id === item.id);
  const visit = variants.find((option) => option.id === (variantId ?? line?.selectedVariant?.id)) ?? variants[0];
  const tags = getCareTags(item.metadata);

  function selectVisit(option: ItemVariant) {
    setVariantId(option.id);
    if (line && item.in_stock && line.selectedVariant?.id !== option.id) {
      cart.removeItem(item.id, line.selectedVariant?.id);
      cart.addItem(item, option);
    }
  }

  function toggleService() {
    if (line) cart.removeItem(item.id, line.selectedVariant?.id);
    else cart.addItem(item, visit);
  }

  const actionLabel = !item.in_stock ? 'Slots Full' : line ? 'Selected' : 'Select';

  return (
    <li className="space-y-3 border-y border-[var(--clinic-border)] bg-[var(--clinic-surface)] px-4 py-4">
      <div>
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <h3 className="break-words [font-family:var(--clinic-heading)] text-base font-bold leading-tight">{item.name}</h3>
          {item.is_bestseller && <span className="rounded-sm bg-[#E4F4F1] px-1.5 py-0.5 text-[10px] font-semibold text-teal-900">Most Booked</span>}
        </div>
        {item.description && <p className="mt-1.5 text-sm leading-relaxed text-[var(--clinic-muted)]">{item.description}</p>}
      </div>
      {(item.unit_label || tags.length > 0) && <ul aria-label="Care details" className="flex flex-wrap gap-1.5">
        {item.unit_label && <li className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-1 text-xs font-medium text-slate-700">
          <Clock size={13} aria-hidden="true" /> {item.unit_label}
        </li>}
        {tags.map((tag) => <li key={tag} className="rounded-full border border-[var(--clinic-border)] px-2 py-1 text-xs text-[var(--clinic-muted)]">{tag}</li>)}
      </ul>}
      {variants.length > 0 && <div role="group" aria-label={`Visit options for ${item.name}`} className="flex flex-wrap gap-1.5">
        {variants.map((option) => <button key={option.id} type="button" aria-pressed={option.id === visit?.id} onClick={() => selectVisit(option)}
          className="min-h-9 rounded-full border border-[var(--clinic-border)] px-2.5 text-xs font-semibold aria-pressed:border-[var(--clinic-accent)] aria-pressed:bg-[#E4F4F1] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1">
          {option.name}
        </button>)}
      </div>}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--clinic-border)] pt-3">
        <p aria-live="polite" className="text-base font-bold tabular-nums">{formatINR(visit?.price ?? item.price)}</p>
        <button type="button" disabled={!item.in_stock} aria-pressed={Boolean(line)} onClick={toggleService}
          aria-label={`${actionLabel}: ${item.name}`}
          className="inline-flex min-h-11 min-w-20 items-center justify-center gap-1.5 rounded-full border border-teal-700 px-3 text-xs font-semibold text-teal-800 hover:bg-[#E4F4F1] aria-pressed:bg-teal-700 aria-pressed:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 disabled:border-slate-200 disabled:bg-slate-100 disabled:text-slate-600">
          {actionLabel}
          {line && item.in_stock && <Check size={14} aria-hidden="true" />}
        </button>
      </div>
    </li>
  );
}

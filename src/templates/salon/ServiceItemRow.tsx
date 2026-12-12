import { Check, Clock } from 'lucide-react';
import { useState } from 'react';
import { formatINR } from '@/shared/lib/format';
import type { Item, ItemMetadata } from '@/types/business';
import type { TemplateProps } from '@/types/template';

export const genderLabels = {
  women: 'Women',
  men: 'Men',
  unisex: 'Unisex',
} satisfies Record<NonNullable<ItemMetadata['gender']>, string>;

export function ServiceItemRow({ item, cart }: { item: Item; cart: TemplateProps['cart'] }) {
  const [variantId, setVariantId] = useState<string>();
  const line = cart.items.find(({ item: selected }) => selected.id === item.id);
  const variants = item.metadata.variants ?? [];
  const variant = variants.find(({ id }) => id === (variantId ?? line?.selectedVariant?.id)) ?? variants[0];
  const selected = Boolean(line && line.selectedVariant?.id === variant?.id);
  const actionName = variant ? `${item.name} (${variant.name})` : item.name;
  const duration = item.unit_label?.trim() || (item.metadata.duration_minutes ? `${item.metadata.duration_minutes} min` : null);

  function toggle() {
    if (line) cart.removeItem(item.id, line.selectedVariant?.id);
    if (!selected) cart.addItem(item, variant);
  }

  return (
    <li className="grid grid-cols-[minmax(0,1fr)_auto] gap-4 border-b border-[var(--salon-border)] py-4 last:border-b-0">
      <div className="min-w-0">
        <h3 className="[font-family:var(--salon-heading)] [overflow-wrap:anywhere] text-[1.4rem] font-bold leading-tight">{item.name}</h3>
        {(item.is_bestseller || item.metadata.gender) && (
          <div className="mt-1 flex flex-wrap gap-x-2 text-[11px] font-medium text-[var(--salon-muted)]">
            {item.is_bestseller && <span className="text-[#775434]">Signature</span>}
            {item.metadata.gender && <span>{genderLabels[item.metadata.gender]}</span>}
          </div>
        )}
        {item.description && <p className="mt-1.5 text-xs leading-relaxed text-[var(--salon-muted)]">{item.description}</p>}
        {duration && (
          <span className="mt-2 inline-flex items-center gap-1 rounded-full border border-[var(--salon-border)] px-2 py-0.5 text-[11px] text-[var(--salon-muted)]">
            <Clock size={12} aria-hidden="true" />{duration}
          </span>
        )}
        {variants.length > 0 && (
          <div role="group" aria-label={`${item.name} options`} className="mt-2 flex flex-wrap gap-1.5">
            {variants.map((option) => (
              <button key={option.id} type="button" aria-pressed={option.id === variant?.id} onClick={() => setVariantId(option.id)}
                className="min-h-9 rounded-full border border-[var(--salon-border)] px-2.5 text-xs aria-pressed:border-[var(--salon-accent)] aria-pressed:bg-[#F1E4D5] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2">
                {option.name}
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="flex min-w-24 flex-col items-end gap-2">
        <span className="text-sm font-semibold tabular-nums">{formatINR(variant?.price ?? item.price)}</span>
        {!item.in_stock ? <span className="py-2 text-xs text-[var(--salon-muted)]">Unavailable</span> : (
          <button type="button" aria-label={`Select ${actionName}`} aria-pressed={selected} onClick={toggle}
            className="inline-flex min-h-11 items-center justify-center gap-1 rounded-full border border-[#A67C52] px-3 text-xs font-semibold hover:bg-[#F5EBE0] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 aria-pressed:bg-[#EAD6BF] aria-pressed:text-[#4A3323]">
            {selected ? <>Selected <Check size={14} aria-hidden="true" /></> : 'Select'}
          </button>
        )}
      </div>
    </li>
  );
}

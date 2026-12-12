import { Check } from 'lucide-react';
import { useState } from 'react';
import { formatINR } from '@/shared/lib/format';
import type { Item, ItemMetadata } from '@/types/business';
import type { TemplateProps } from '@/types/template';

export function getProgramTags(metadata: ItemMetadata): string[] {
  const raw: unknown = 'tags' in metadata ? metadata.tags : undefined;
  const tags: readonly unknown[] = Array.isArray(raw) ? raw : [];
  return [...new Set(tags.filter((tag): tag is string => typeof tag === 'string').map((tag) => tag.trim()).filter(Boolean))];
}

export function MembershipCard({ item, cart }: { item: Item; cart: TemplateProps['cart'] }) {
  const [variantId, setVariantId] = useState<string>();
  const variants = item.metadata.variants ?? [];
  const line = cart.items.find((entry) => entry.item.id === item.id);
  const variant = variants.find(({ id }) => id === (variantId ?? line?.selectedVariant?.id)) ?? variants[0];
  const selected = Boolean(line && line.selectedVariant?.id === variant?.id);
  const label = variant ? `${item.name} (${variant.name})` : item.name;
  const tags = getProgramTags(item.metadata);

  function toggle() {
    if (line) cart.removeItem(item.id, line.selectedVariant?.id);
    if (!selected) cart.addItem(item, variant);
  }

  return (
    <li className="space-y-3 border border-white/10 bg-[var(--gym-surface)] p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <h3 className="min-w-0 flex-1 [font-family:var(--gym-heading)] [overflow-wrap:anywhere] text-xl font-semibold uppercase leading-tight">{item.name}</h3>
        {item.is_bestseller && <span className="border border-[#A3E635]/55 px-2 py-0.5 text-[10px] font-bold text-[#C3F47C]">Popular</span>}
      </div>
      {item.description && <p className="text-xs leading-relaxed text-[var(--gym-muted)]">{item.description}</p>}
      {tags.length > 0 && <ul aria-label="Program features" className="flex flex-wrap gap-1.5">
        {tags.map((tag) => <li key={tag} className="border border-white/15 px-2 py-0.5 text-[11px] text-[var(--gym-muted)]">{tag}</li>)}
      </ul>}
      {variants.length > 0 && (
        <div role="group" aria-label={`${item.name} options`} className="flex flex-wrap gap-1.5">
          {variants.map((option) => (
            <button key={option.id} type="button" aria-pressed={option.id === variant?.id} onClick={() => setVariantId(option.id)}
              className="min-h-10 border border-[#676D76] px-2.5 text-xs font-medium hover:bg-white/10 aria-pressed:border-[#A3E635] aria-pressed:bg-[#26351A] aria-pressed:text-[#E4FFB9] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A3E635]">
              {option.name}
            </button>
          ))}
        </div>
      )}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3">
        <p aria-live="polite" className="text-base font-semibold tabular-nums">
          {formatINR(variant?.price ?? item.price)}
          {item.unit_label && <span className="ml-1 text-xs font-normal text-[var(--gym-muted)]">/ {item.unit_label}</span>}
        </p>
        {!item.in_stock ? <button type="button" disabled className="min-h-11 border border-white/10 px-3 text-xs font-medium text-[#B0B3B8]">Batch Full</button>
          : <button type="button" aria-label={`Select plan ${label}`} aria-pressed={selected} onClick={toggle}
            className="inline-flex min-h-11 items-center gap-1.5 border border-[#A3E635] px-3 text-xs font-bold text-[#D4FAA9] hover:bg-[#26351A] aria-pressed:bg-[#A3E635] aria-pressed:text-[#0D0E10] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A3E635]">
            {selected ? <>Selected <Check size={14} aria-hidden="true" /></> : 'Select Plan'}
          </button>}
      </div>
    </li>
  );
}

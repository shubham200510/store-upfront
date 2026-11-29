import { Minus, Plus } from 'lucide-react';
import { useState } from 'react';
import { VegIndicator } from '@/components/shared/VegIndicator';
import { formatINR } from '@/lib/format';
import type { Item, ItemMetadata } from '@/types/business';
import type { TemplateProps } from '@/types/template';

export function getMithaiTags(metadata: ItemMetadata): string[] {
  const tags: unknown = 'tags' in metadata ? metadata.tags : undefined;
  const candidates: readonly unknown[] = Array.isArray(tags) ? tags : [];
  return [...new Set(candidates
    .filter((tag): tag is string => typeof tag === 'string')
    .map((tag) => tag.trim())
    .filter(Boolean))];
}

export function MithaiQuantity({ label, quantity, onDecrease, onIncrease, canIncrease = true }: {
  label: string;
  quantity: number;
  onDecrease: () => void;
  onIncrease: () => void;
  canIncrease?: boolean;
}) {
  const button = 'grid size-11 place-items-center rounded-sm hover:bg-white/15 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6B1D2B] disabled:opacity-50';
  return (
    <div className="inline-flex items-center rounded-sm bg-[#6B1D2B] text-white">
      <button type="button" className={button} aria-label={`Decrease ${label} quantity`} onClick={onDecrease}><Minus size={15} aria-hidden="true" /></button>
      <span aria-live="polite" className="min-w-4 text-center text-xs font-bold tabular-nums">{quantity}</span>
      <button type="button" className={button} aria-label={`Increase ${label} quantity`} onClick={onIncrease} disabled={!canIncrease}><Plus size={15} aria-hidden="true" /></button>
    </div>
  );
}

export function MithaiItemCard({ item, cart }: { item: Item; cart: TemplateProps['cart'] }) {
  const [variantId, setVariantId] = useState<string>();
  const variants = item.metadata.variants ?? [];
  const variant = variants.find((option) => option.id === variantId) ?? variants[0];
  const line = cart.items.find((entry) => entry.item.id === item.id && entry.selectedVariant?.id === variant?.id);
  const label = variant ? `${item.name} (${variant.name})` : item.name;
  const tags = getMithaiTags(item.metadata);

  return (
    <li className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-b border-[var(--mithai-border)] py-4 last:border-b-0">
      <div className="min-w-0">
        {(item.is_veg != null || item.is_bestseller) && (
          <div className="mb-1.5 flex items-center gap-2">
            <VegIndicator isVeg={item.is_veg} />
            {item.is_bestseller && <span className="rounded-sm bg-[#FCEAC6] px-1.5 py-0.5 text-[10px] font-semibold tracking-wide text-[#764017]">Bestseller</span>}
          </div>
        )}
        <h3 className="[font-family:var(--mithai-heading)] [overflow-wrap:anywhere] text-xl font-bold leading-tight">{item.name}</h3>
        {item.description && <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[var(--mithai-muted)]">{item.description}</p>}
        {tags.length > 0 && <ul aria-label="Product tags" className="mt-2 flex flex-wrap gap-1">
          {tags.map((tag) => <li key={tag} className="rounded-full bg-[var(--mithai-surface)] px-2 py-0.5 text-[10px] font-medium text-[var(--mithai-muted)]">{tag}</li>)}
        </ul>}
        {variants.length > 0 && (
          <div role="group" aria-label={`${item.name} sizes`} className="mt-2 flex flex-wrap gap-1">
            {variants.map((option) => (
              <button key={option.id} type="button" aria-pressed={option.id === variant?.id} onClick={() => setVariantId(option.id)}
                className="min-h-9 rounded-full border border-[var(--mithai-border)] px-2.5 text-xs font-semibold aria-pressed:border-[#6B1D2B] aria-pressed:bg-[#F9E3DE] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2">
                {option.name}
              </button>
            ))}
          </div>
        )}
        <p aria-live="polite" className="mt-2 text-sm font-semibold tabular-nums">
          {formatINR(variant?.price ?? item.price)}
          {item.unit_label && !variant && <span className="ml-1 text-xs font-normal text-[var(--mithai-muted)]">/ {item.unit_label}</span>}
        </p>
      </div>
      <div className="grid min-w-24 justify-items-center">
        {item.image_url && <img src={item.image_url} alt="" width={96} height={96} loading="lazy" className="h-24 w-24 rounded-md object-cover" />}
        <div className={item.image_url ? 'relative -mt-4' : ''}>
          {!item.in_stock ? <span className="inline-flex min-h-11 items-center rounded-sm border border-[var(--mithai-border)] bg-[var(--mithai-paper)] px-3 text-xs font-medium text-[var(--mithai-muted)]">Sold Out</span>
            : line ? <MithaiQuantity label={label} quantity={line.quantity}
              onDecrease={() => cart.updateQuantity(item.id, line.quantity - 1, variant?.id)}
              onIncrease={() => cart.addItem(item, variant)} />
              : <button type="button" aria-label={`Add ${label} to box`} onClick={() => cart.addItem(item, variant)}
                className="min-h-11 min-w-[4.5rem] rounded-sm border border-[#6B1D2B] bg-[#FFFBF5] px-3 text-xs font-bold text-[#6B1D2B] hover:bg-[#F9E3DE] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2">ADD</button>}
        </div>
      </div>
    </li>
  );
}

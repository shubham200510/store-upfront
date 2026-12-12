import { Minus, Plus, Shirt } from 'lucide-react';
import { useState } from 'react';
import { formatINR } from '@/shared/lib/format';
import type { Item, ItemMetadata } from '@/types/business';
import type { TemplateProps } from '@/types/template';

export function getGarmentTags(metadata: ItemMetadata): string[] {
  const raw: unknown = 'tags' in metadata ? metadata.tags : undefined;
  const tags: readonly unknown[] = Array.isArray(raw) ? raw : [];
  return [...new Set(tags.filter((tag): tag is string => typeof tag === 'string').map((tag) => tag.trim()).filter(Boolean))];
}

export function GarmentQuantity({ label, quantity, onDecrease, onIncrease, canIncrease = true }: {
  label: string;
  quantity: number;
  onDecrease: () => void;
  onIncrease: () => void;
  canIncrease?: boolean;
}) {
  const button = 'grid size-11 place-items-center hover:bg-[#F1E7DD] focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 disabled:opacity-50';
  return (
    <div className="inline-flex items-center border border-[#B9A697] bg-white text-[#38271E]">
      <button type="button" aria-label={`Decrease ${label} quantity`} onClick={onDecrease} className={button}><Minus size={15} aria-hidden="true" /></button>
      <span aria-live="polite" className="min-w-5 px-1 text-center text-xs font-semibold tabular-nums">{quantity}</span>
      <button type="button" aria-label={`Increase ${label} quantity`} onClick={onIncrease} className={button} disabled={!canIncrease}><Plus size={15} aria-hidden="true" /></button>
    </div>
  );
}

export function GarmentPhoto({ item, detail = false }: { item: Item; detail?: boolean }) {
  const [failedSrc, setFailedSrc] = useState<string>();
  const image = item.image_url && item.image_url !== failedSrc;
  return (
    <div className={`relative grid w-full place-items-center overflow-hidden bg-[#EDE8DF] text-[#75695C] ${detail ? 'aspect-[4/3]' : 'aspect-[3/4]'}`}>
      {image ? <img src={item.image_url ?? undefined} alt={detail ? item.name : ''} width={360} height={480}
        loading={detail ? 'eager' : 'lazy'} onError={() => setFailedSrc(item.image_url ?? undefined)}
        className={`absolute inset-0 size-full object-cover ${detail ? 'object-[center_35%]' : 'object-center'}`} />
        : <Shirt size={29} strokeWidth={1} aria-hidden="true" />}
      {!detail && (!item.in_stock || item.is_bestseller) &&
        <span className="absolute left-2 top-2 rounded-full bg-[#FAF9F6] px-2 py-1 text-[10px] font-semibold text-[#493226]">
          {item.in_stock ? 'Bestseller' : 'Sold Out'}
        </span>}
    </div>
  );
}

const action = 'min-h-11 w-full border border-[#B9A697] px-2 text-xs font-semibold hover:bg-[#F1E7DD] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2';

export function GarmentCard({ item, cart, onOpen }: {
  item: Item;
  cart: TemplateProps['cart'];
  onOpen: (item: Item, variantId?: string) => void;
}) {
  const [variantId, setVariantId] = useState<string>();
  const variants = item.metadata.variants ?? [];
  const lastLine = cart.items.filter((entry) => entry.item.id === item.id).at(-1);
  const chosen = variants.find((variant) => variant.id === (variantId ?? lastLine?.selectedVariant?.id));
  const variant = chosen ?? (variants.length === 1 ? variants[0] : undefined);
  const line = cart.items.find((entry) => entry.item.id === item.id && entry.selectedVariant?.id === variant?.id);
  const needsSize = variants.length > 1 && !variant;
  const startingPrice = variants.length ? Math.min(...variants.map((option) => option.price)) : item.price;
  const hasPriceRange = needsSize && variants.some((option) => option.price !== startingPrice);
  const tag = getGarmentTags(item.metadata)[0];
  const label = variant ? `${item.name} (${variant.name})` : item.name;

  return (
    <li className="flex min-w-0 flex-col border border-[var(--clothing-border)] bg-[var(--clothing-surface)]">
      <button type="button" onClick={() => onOpen(item, variant?.id)} aria-label={`View ${item.name} details`}
        className="flex w-full min-w-0 flex-1 flex-col text-left focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2">
        <GarmentPhoto item={item} />
        <div className="w-full px-2.5 pb-2 pt-2.5">
          {tag && <p className="truncate text-[11px] font-semibold text-[var(--clothing-muted)]" title={tag}>{tag}</p>}
          <h3 className="mt-0.5 line-clamp-2 [font-family:var(--clothing-heading)] text-[1.37rem] font-bold leading-none">{item.name}</h3>
          <p className="mt-2 text-xs font-semibold tabular-nums">{hasPriceRange && 'From '}{formatINR(variant?.price ?? startingPrice)}</p>
        </div>
      </button>
      <div className="space-y-2 px-2.5 pb-2.5">
        {variants.length > 0 && <div role="group" aria-label={`Sizes for ${item.name}`} className="flex flex-wrap gap-1">
          {variants.map((option) => <button key={option.id} type="button" aria-pressed={option.id === variant?.id}
            onClick={() => setVariantId(option.id)} className="min-h-8 min-w-7 rounded-full border border-[var(--clothing-border)] px-1.5 text-[11px] font-semibold aria-pressed:border-[#9A5B3C] aria-pressed:bg-[#F1E7DD] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1">
            {option.name}
          </button>)}
        </div>}
        {!item.in_stock ? <button type="button" disabled className="min-h-11 w-full border border-[var(--clothing-border)] text-xs text-[var(--clothing-muted)]">Out of Stock</button>
          : line ? <GarmentQuantity label={label} quantity={line.quantity}
            onDecrease={() => cart.updateQuantity(item.id, line.quantity - 1, variant?.id)}
            onIncrease={() => cart.addItem(item, variant)} />
          : needsSize ? <button type="button" className={action} aria-label={`Select Size for ${item.name}`} onClick={() => onOpen(item)}>Select Size</button>
          : <button type="button" className={action} aria-label={`Add ${label} to bag`} onClick={() => cart.addItem(item, variant)}>Add</button>}
      </div>
    </li>
  );
}

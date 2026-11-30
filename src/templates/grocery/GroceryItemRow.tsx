import { Minus, Package, Plus } from 'lucide-react';
import { useState } from 'react';
import { VegIndicator } from '@/components/shared/VegIndicator';
import { formatINR } from '@/lib/format';
import type { Item, ItemMetadata } from '@/types/business';
import type { TemplateProps } from '@/types/template';

export function getGroceryTags(metadata: ItemMetadata): string[] {
  const raw: unknown = 'tags' in metadata ? metadata.tags : undefined;
  const tags: readonly unknown[] = Array.isArray(raw) ? raw : [];
  return [...new Set(tags.filter((tag): tag is string => typeof tag === 'string').map((tag) => tag.trim()).filter(Boolean))];
}

export function BasketQuantity({ label, quantity, onDecrease, onIncrease, canIncrease = true }: {
  label: string;
  quantity: number;
  onDecrease: () => void;
  onIncrease: () => void;
  canIncrease?: boolean;
}) {
  const button = 'grid h-10 w-8 shrink-0 place-items-center hover:bg-[#DCEDE0] focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 disabled:opacity-50';
  return (
    <div className="inline-flex shrink-0 items-center rounded-md border border-[#A7C2AD] bg-[#EFF7EF] text-[#17552E]">
      <button type="button" aria-label={`Decrease ${label} quantity`} onClick={onDecrease} className={button}><Minus size={14} aria-hidden="true" /></button>
      <span aria-live="polite" className="min-w-5 px-0.5 text-center text-xs font-semibold tabular-nums">{quantity}</span>
      <button type="button" aria-label={`Increase ${label} quantity`} onClick={onIncrease} className={button} disabled={!canIncrease}><Plus size={14} aria-hidden="true" /></button>
    </div>
  );
}

export function GroceryItemRow({ item, cart }: { item: Item; cart: TemplateProps['cart'] }) {
  const [variantId, setVariantId] = useState<string>();
  const [failedSrc, setFailedSrc] = useState<string>();
  const variants = item.metadata.variants ?? [];
  const variant = variants.find((option) => option.id === variantId) ?? variants[0];
  const line = cart.items.find((entry) => entry.item.id === item.id && entry.selectedVariant?.id === variant?.id);
  const label = variant ? `${item.name} (${variant.name})` : item.name;
  const subtitle = getGroceryTags(item.metadata)[0] ?? item.unit_label ?? item.description;

  return (
    <li className="flex min-w-0 items-start gap-3 py-3">
      <div className="grid size-16 shrink-0 place-items-center overflow-hidden rounded-lg border border-[var(--grocery-border)] bg-[#EDF2EC] text-[#53705C]">
        {item.image_url && item.image_url !== failedSrc
          ? <img src={item.image_url} width={64} height={64} alt="" loading="lazy" className="h-16 w-16 object-cover"
            onError={() => setFailedSrc(item.image_url ?? undefined)} />
          : <Package size={22} strokeWidth={1.4} aria-hidden="true" />}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-1.5">
          <VegIndicator isVeg={item.is_veg} />
          {item.in_stock && item.is_bestseller && <span className="rounded-sm bg-[#E8F3E8] px-1.5 py-0.5 text-[10px] font-semibold leading-none text-[#17552E]">Bestseller</span>}
        </div>
        <h3 className="mt-1 break-words [font-family:var(--grocery-heading)] text-sm font-bold leading-tight">{item.name}</h3>
        {subtitle && <p className="mt-0.5 line-clamp-2 text-xs text-[var(--grocery-muted)]">{subtitle}</p>}
        {variants.length > 0 && <div role="group" aria-label={`Pack sizes for ${item.name}`} className="mt-2 flex flex-wrap gap-1">
          {variants.map((option) => <button key={option.id} type="button" aria-pressed={option.id === variant?.id} onClick={() => setVariantId(option.id)}
            className="min-h-8 whitespace-nowrap rounded-full border border-[var(--grocery-border)] bg-white px-2 text-[11px] font-medium aria-pressed:border-[var(--grocery-accent)] aria-pressed:bg-[#E8F3E8] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1">
            {option.name}
          </button>)}
        </div>}
        <p className="mt-1.5 text-sm font-bold tabular-nums" aria-live="polite">{formatINR(variant?.price ?? item.price)}</p>
      </div>
      <div className="flex min-w-[86px] shrink-0 justify-end self-center">
        {!item.in_stock ? <span className="rounded-md bg-[#EDF0EB] px-2 py-1 text-[11px] font-semibold text-[#526154]">Out of Stock</span>
          : line ? <BasketQuantity label={label} quantity={line.quantity}
            onDecrease={() => cart.updateQuantity(item.id, line.quantity - 1, variant?.id)}
            onIncrease={() => cart.addItem(item, variant)} />
          : <button type="button" aria-label={`Add ${label} to basket`} onClick={() => cart.addItem(item, variant)}
            className="inline-flex min-h-11 items-center gap-1 rounded-md bg-[#15803D] px-3 text-xs font-bold text-white hover:bg-[#166534] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2">
            ADD <Plus size={13} aria-hidden="true" />
          </button>}
      </div>
    </li>
  );
}

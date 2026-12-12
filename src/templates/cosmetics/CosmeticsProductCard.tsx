import { Minus, Plus } from 'lucide-react';
import { formatINR } from '@/shared/lib/format';
import type { Item, ItemMetadata, ItemVariant } from '@/types/business';
import type { TemplateProps } from '@/types/template';

export function getProductTags(metadata: ItemMetadata): string[] {
  const raw: unknown = 'tags' in metadata ? metadata.tags : undefined;
  const tags: readonly unknown[] = Array.isArray(raw) ? raw : [];
  return [...new Set(tags.filter((tag): tag is string => typeof tag === 'string').map((tag) => tag.trim()).filter(Boolean))];
}

export function BeautyQuantity({ label, quantity, onDecrease, onIncrease, canIncrease = true }: {
  label: string;
  quantity: number;
  onDecrease: () => void;
  onIncrease: () => void;
  canIncrease?: boolean;
}) {
  const button = 'grid size-11 place-items-center hover:bg-[#F7ECEE] focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 disabled:opacity-50';
  return (
    <div className="inline-flex items-center border border-[#B68B94] bg-white text-[#48252F]">
      <button type="button" className={button} aria-label={`Decrease ${label} quantity`} onClick={onDecrease}><Minus size={15} aria-hidden="true" /></button>
      <span aria-live="polite" className="min-w-5 text-center text-xs font-semibold tabular-nums">{quantity}</span>
      <button type="button" className={button} aria-label={`Increase ${label} quantity`} onClick={onIncrease} disabled={!canIncrease}><Plus size={15} aria-hidden="true" /></button>
    </div>
  );
}

function optionLabel(variants: readonly ItemVariant[]) {
  if (variants.every(({ name }) => /\d\s*(ml|g|oz)\b/i.test(name))) return 'sizes';
  if (variants.every(({ name }) => /edit|kit|duo/i.test(name))) return 'edits';
  return 'shades';
}

const actionClass = 'min-h-11 w-full border border-[#A67F89] px-2 text-xs font-semibold hover:bg-[#F7ECEE] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1';

export function CosmeticsProductCard({ item, cart, onOpen }: {
  item: Item;
  cart: TemplateProps['cart'];
  onOpen: (item: Item, variantId?: string) => void;
}) {
  const variants = item.metadata.variants ?? [];
  const line = cart.items.filter((entry) => entry.item.id === item.id).at(-1);
  const variant = line?.selectedVariant ?? variants[0];
  const label = variant ? `${item.name} (${variant.name})` : item.name;
  const tag = getProductTags(item.metadata)[0];

  return (
    <li className="flex min-w-0 flex-col border border-[var(--beauty-border)] bg-white">
      <button type="button" onClick={() => onOpen(item, variant?.id)}
        aria-label={`View ${item.name} details`}
        className="flex min-w-0 flex-1 flex-col text-left focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2">
        <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#F2EDEC]">
          {item.image_url && <img src={item.image_url} alt="" width={240} height={300} loading="lazy" className="size-full object-cover" />}
          {(!item.in_stock || item.is_bestseller) && <span className="absolute left-2 top-2 border border-[#E8D7DB] bg-white px-1.5 py-1 text-[10px] font-semibold text-[#48252F]">
            {item.in_stock ? 'Bestseller' : 'Sold Out'}
          </span>}
        </div>
        <div className="w-full p-2.5">
          {tag && <p className="truncate text-[10px] font-semibold text-[#884055]" title={tag}>{tag}</p>}
          <h3 className="mt-0.5 line-clamp-2 [font-family:var(--beauty-heading)] text-[1.3rem] font-bold leading-[1.05]">{item.name}</h3>
          <div className="mt-1.5 flex flex-wrap items-baseline justify-between gap-x-1 gap-y-0.5">
            <span className="text-xs font-semibold tabular-nums">{formatINR(variant?.price ?? item.price)}</span>
            {variants.length > 1 && <span className="text-[10px] text-[var(--beauty-muted)]">{variants.length} {optionLabel(variants)}</span>}
          </div>
        </div>
      </button>
      <div className="p-2.5 pt-0">
        {!item.in_stock ? <button type="button" disabled className="min-h-11 w-full border border-[var(--beauty-border)] text-xs text-[var(--beauty-muted)]">Unavailable</button> :
          line ? <BeautyQuantity label={label} quantity={line.quantity}
            onDecrease={() => cart.updateQuantity(item.id, line.quantity - 1, variant?.id)}
            onIncrease={() => cart.addItem(item, variant)} />
            : variants.length > 1 ? <button type="button" aria-label={`Select options for ${item.name}`} onClick={() => onOpen(item, variant?.id)} className={actionClass}>Select</button>
              : <button type="button" aria-label={`Add ${item.name} to bag`} onClick={() => cart.addItem(item, variant)} className={actionClass}>Add</button>}
      </div>
    </li>
  );
}

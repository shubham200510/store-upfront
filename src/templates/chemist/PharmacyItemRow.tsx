import { Minus, Package, Plus } from 'lucide-react';
import { useState } from 'react';
import { formatINR } from '@/shared/lib/format';
import type { Item, ItemMetadata } from '@/types/business';
import type { TemplateProps } from '@/types/template';

export function getPharmacyTags(metadata: ItemMetadata): string[] {
  const raw: unknown = 'tags' in metadata ? metadata.tags : undefined;
  const tags: readonly unknown[] = Array.isArray(raw) ? raw : [];
  return [...new Set(tags.filter((tag): tag is string => typeof tag === 'string').map((tag) => tag.trim()).filter(Boolean))];
}

export function PharmacyQuantity({ label, quantity, onDecrease, onIncrease, canIncrease = true }: {
  label: string;
  quantity: number;
  onDecrease: () => void;
  onIncrease: () => void;
  canIncrease?: boolean;
}) {
  const button = 'grid h-10 w-8 shrink-0 place-items-center hover:bg-[#D8EEE4] focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 disabled:opacity-50';
  return (
    <div className="inline-flex shrink-0 items-center rounded-md border border-[#B9DCD0] bg-[#EAF6F0] text-[#13513D]">
      <button type="button" aria-label={`Decrease ${label} quantity`} onClick={onDecrease} className={button}><Minus size={14} aria-hidden="true" /></button>
      <span aria-live="polite" className="min-w-5 px-0.5 text-center text-xs font-semibold tabular-nums">{quantity}</span>
      <button type="button" aria-label={`Increase ${label} quantity`} onClick={onIncrease} className={button} disabled={!canIncrease}><Plus size={14} aria-hidden="true" /></button>
    </div>
  );
}

export function PharmacyItemRow({ item, cart }: { item: Item; cart: TemplateProps['cart'] }) {
  const [variantId, setVariantId] = useState<string>();
  const [failedSrc, setFailedSrc] = useState<string>();
  const variants = item.metadata.variants ?? [];
  const variant = variants.find((option) => option.id === variantId) ?? variants[0];
  const line = cart.items.find((entry) => entry.item.id === item.id && entry.selectedVariant?.id === variant?.id);
  const label = variant ? `${item.name} (${variant.name})` : item.name;
  const tags = getPharmacyTags(item.metadata);
  const description = item.description ?? item.unit_label;

  return (
    <li className="flex min-w-0 items-start gap-3 py-3">
      <div className="grid size-16 shrink-0 place-items-center overflow-hidden rounded-lg border border-[var(--chemist-border)] bg-[#E6F2EC] text-[#4F6D62]">
        {item.image_url && item.image_url !== failedSrc
          ? <img src={item.image_url} width={64} height={64} alt="" loading="lazy" className="h-16 w-16 object-cover"
            onError={() => setFailedSrc(item.image_url ?? undefined)} />
          : <Package size={22} strokeWidth={1.4} aria-hidden="true" />}
      </div>
      <div className="min-w-0 flex-1">
        {item.is_bestseller && <span className="mb-1 inline-flex rounded-sm bg-[#E5F4EB] px-1.5 py-0.5 text-[10px] font-semibold text-emerald-800">Essential</span>}
        <h3 className="break-words [font-family:var(--chemist-heading)] text-sm font-bold leading-tight">{item.name}</h3>
        {description && <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[var(--chemist-muted)]">{description}</p>}
        {tags.length > 0 && <ul aria-label="Product tags" className="mt-1.5 flex flex-wrap gap-1">
          {tags.slice(0, 2).map((tag) => <li key={tag} className="rounded-full border border-[var(--chemist-border)] px-1.5 py-0.5 text-[10px] text-[var(--chemist-muted)]">{tag}</li>)}
        </ul>}
        {variants.length > 0 && <div role="group" aria-label={`Pack sizes for ${item.name}`} className="mt-2 flex flex-wrap gap-1">
          {variants.map((option) => <button key={option.id} type="button" aria-pressed={option.id === variant?.id} onClick={() => setVariantId(option.id)}
            className="min-h-8 whitespace-nowrap rounded-full border border-[var(--chemist-border)] bg-white px-2 text-[11px] font-medium aria-pressed:border-[var(--chemist-accent)] aria-pressed:bg-[#E5F4EB] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1">
            {option.name}
          </button>)}
        </div>}
        <p className="mt-1.5 text-sm font-bold tabular-nums" aria-live="polite">{formatINR(variant?.price ?? item.price)}</p>
      </div>
      <div className="flex min-w-[86px] shrink-0 justify-end self-center">
        {!item.in_stock ? <span className="rounded-md bg-[#EDF0EB] px-2 py-1 text-[11px] font-semibold text-[#526154]">Out of Stock</span>
          : line ? <PharmacyQuantity label={label} quantity={line.quantity}
            onDecrease={() => cart.updateQuantity(item.id, line.quantity - 1, variant?.id)}
            onIncrease={() => cart.addItem(item, variant)} />
          : <button type="button" aria-label={`Add ${label} to order`} onClick={() => cart.addItem(item, variant)}
            className="inline-flex min-h-11 items-center gap-1 rounded-md bg-emerald-700 px-3 text-xs font-bold text-white hover:bg-emerald-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2">
            ADD <Plus size={13} aria-hidden="true" />
          </button>}
      </div>
    </li>
  );
}

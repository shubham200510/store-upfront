import { Minus, Plus } from 'lucide-react';
import { useState } from 'react';
import { VegIndicator } from '@/components/shared/VegIndicator';
import { formatINR } from '@/lib/format';
import type { Item, ItemMetadata } from '@/types/business';
import type { TemplateProps } from '@/types/template';

export function getBarTags(metadata: ItemMetadata): string[] {
  const raw: unknown = 'tags' in metadata ? metadata.tags : undefined;
  const tags: readonly unknown[] = Array.isArray(raw) ? raw : [];
  return [...new Set(tags.filter((tag): tag is string => typeof tag === 'string').map((tag) => tag.trim()).filter(Boolean))];
}

export function BarQuantity({ label, quantity, onDecrease, onIncrease, canIncrease = true }: {
  label: string;
  quantity: number;
  onDecrease: () => void;
  onIncrease: () => void;
  canIncrease?: boolean;
}) {
  const button = 'grid h-10 w-8 shrink-0 place-items-center hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--bar-accent)] disabled:opacity-50';
  return (
    <div className="inline-flex shrink-0 items-center rounded-md border border-[#947044] bg-[#2C2118] text-[#F5F2EB]">
      <button type="button" aria-label={`Decrease ${label} quantity`} onClick={onDecrease} className={button}><Minus size={14} aria-hidden="true" /></button>
      <span aria-live="polite" className="min-w-5 px-0.5 text-center text-xs font-semibold tabular-nums">{quantity}</span>
      <button type="button" aria-label={`Increase ${label} quantity`} onClick={onIncrease} className={button} disabled={!canIncrease}><Plus size={14} aria-hidden="true" /></button>
    </div>
  );
}

export function BarMenuItemCard({ item, cart }: { item: Item; cart: TemplateProps['cart'] }) {
  const [variantId, setVariantId] = useState<string>();
  const [failedSrc, setFailedSrc] = useState<string>();
  const variants = item.metadata.variants ?? [];
  const variant = variants.find((option) => option.id === variantId) ?? variants[0];
  const line = cart.items.find((entry) => entry.item.id === item.id && entry.selectedVariant?.id === variant?.id);
  const label = variant ? `${item.name} (${variant.name})` : item.name;
  const tags = getBarTags(item.metadata).filter((tag) => !item.is_bestseller || tag.toLowerCase() !== 'signature');

  return (
    <li className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-start gap-3 border border-white/10 bg-[var(--bar-surface)] p-3.5">
      <div className="min-w-0 space-y-2">
        {(typeof item.is_veg === 'boolean' || item.is_bestseller) && <div className="flex flex-wrap items-center gap-2">
          {typeof item.is_veg === 'boolean' && <span className="inline-flex [&>[aria-label=Vegetarian]]:text-emerald-400 [&>[aria-label=Non-vegetarian]]:text-orange-400">
            <VegIndicator isVeg={item.is_veg} />
          </span>}
          {item.is_bestseller && <span className="rounded-sm bg-[#362819] px-1.5 py-0.5 text-[10px] font-semibold text-[#E8C68D]">Signature</span>}
        </div>}
        <div>
          <h3 className="break-words [font-family:var(--bar-heading)] text-xl font-semibold leading-tight">{item.name}</h3>
          {item.description && <p className="mt-1 text-xs leading-relaxed text-[var(--bar-muted)]">{item.description}</p>}
        </div>
        {tags.length > 0 && <ul aria-label="Menu item tags" className="flex flex-wrap gap-1">
          {tags.map((tag) => <li key={tag} className="rounded-full border border-white/15 px-1.5 py-0.5 text-[10px] text-[var(--bar-muted)]">{tag}</li>)}
        </ul>}
        {variants.length > 0 && <div role="group" aria-label={`Options for ${item.name}`} className="flex flex-wrap gap-1.5">
          {variants.map((option) => <button key={option.id} type="button" aria-pressed={option.id === variant?.id} onClick={() => setVariantId(option.id)}
            className="min-h-9 rounded-full border border-[#877567] px-2 text-xs font-medium text-[#F5F2EB] aria-pressed:border-[var(--bar-accent)] aria-pressed:bg-[#362819] aria-pressed:text-[#F6D9A2] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--bar-accent)]">
            {option.name}
          </button>)}
        </div>}
        <p aria-live="polite" className="text-sm font-bold tabular-nums">{formatINR(variant?.price ?? item.price)}</p>
      </div>
      <div className="flex min-w-20 flex-col items-end gap-2 self-center">
        {item.image_url && item.image_url !== failedSrc && <img src={item.image_url} width={80} height={80} alt="" loading="lazy"
          className="h-20 w-20 rounded-lg bg-[#2C2118] object-cover" onError={() => setFailedSrc(item.image_url ?? undefined)} />}
        {!item.in_stock ? <span className="rounded-md bg-white/10 px-2 py-1 text-[11px] font-semibold text-[#D3C6B8]">Unavailable</span>
          : line ? <BarQuantity label={label} quantity={line.quantity} onIncrease={() => cart.addItem(item, variant)}
            onDecrease={() => cart.updateQuantity(item.id, line.quantity - 1, variant?.id)} />
          : <button type="button" aria-label={`Add ${label} to tab`} onClick={() => cart.addItem(item, variant)}
            className="inline-flex min-h-11 min-w-20 items-center justify-center gap-1 rounded-md bg-[var(--bar-accent)] px-2.5 text-xs font-bold text-[#121010] hover:bg-[#E0B875] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--bar-accent)]">
            ADD <Plus size={13} aria-hidden="true" />
          </button>}
      </div>
    </li>
  );
}

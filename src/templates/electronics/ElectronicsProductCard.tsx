import { Minus, Package, Plus } from 'lucide-react';
import { useState } from 'react';
import { formatINR } from '@/shared/lib/format';
import type { Item, ItemMetadata, ItemVariant } from '@/types/business';
import type { TemplateProps } from '@/types/template';

export function getElectronicsTags(metadata: ItemMetadata): string[] {
  const raw: unknown = 'tags' in metadata ? metadata.tags : undefined;
  const tags: readonly unknown[] = Array.isArray(raw) ? raw : [];
  return [...new Set(tags.filter((tag): tag is string => typeof tag === 'string').map((tag) => tag.trim()).filter(Boolean))];
}

interface VariantProps {
  item: Item;
  variantId?: string;
  onVariantChange: (variantId: string) => void;
}

export function ElectronicsOptions({ item, variantId, onVariantChange }: VariantProps) {
  const variants = item.metadata.variants ?? [];
  if (!variants.length) return null;

  return (
    <div role="group" aria-label={`Options for ${item.name}`} className="flex flex-wrap gap-1.5">
      {variants.map((option) => (
        <button type="button" key={option.id} aria-pressed={option.id === variantId} onClick={() => onVariantChange(option.id)}
          className="min-h-9 rounded-full border border-slate-300 bg-white px-2.5 text-xs font-semibold text-slate-700 aria-pressed:border-blue-700 aria-pressed:bg-blue-50 aria-pressed:text-blue-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1">
          {option.name}
        </button>
      ))}
    </div>
  );
}

export function ElectronicsQuantity({ label, quantity, onDecrease, onIncrease, canIncrease = true }: {
  label: string;
  quantity: number;
  onDecrease: () => void;
  onIncrease: () => void;
  canIncrease?: boolean;
}) {
  const button = 'grid h-10 w-9 shrink-0 place-items-center hover:bg-blue-100 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 disabled:opacity-50';
  return (
    <div className="inline-flex shrink-0 items-center rounded-lg border border-blue-200 bg-blue-50 text-blue-800">
      <button type="button" aria-label={`Decrease ${label} quantity`} onClick={onDecrease} className={button}><Minus size={14} aria-hidden="true" /></button>
      <span aria-live="polite" className="min-w-5 px-0.5 text-center text-xs font-semibold tabular-nums">{quantity}</span>
      <button type="button" aria-label={`Increase ${label} quantity`} onClick={onIncrease} className={button} disabled={!canIncrease}><Plus size={14} aria-hidden="true" /></button>
    </div>
  );
}

export function ElectronicsPhoto({ item, detail = false }: { item: Item; detail?: boolean }) {
  const [failedSrc, setFailedSrc] = useState<string>();
  return (
    <div className={`relative grid place-items-center overflow-hidden rounded-lg bg-slate-100 text-slate-500 ${detail ? 'aspect-[4/3] w-full' : 'h-24 w-24'}`}>
      {item.image_url && item.image_url !== failedSrc
        ? <img src={item.image_url} alt={detail ? item.name : ''} loading={detail ? 'eager' : 'lazy'}
          className={`absolute inset-0 size-full ${detail ? 'object-contain' : 'object-cover'}`}
          onError={() => setFailedSrc(item.image_url ?? undefined)} />
        : <Package size={detail ? 38 : 25} strokeWidth={1.35} aria-hidden="true" />}
    </div>
  );
}

export function getElectronicsVariant(item: Item, variantId?: string): ItemVariant | undefined {
  const variants = item.metadata.variants ?? [];
  return variants.find((option) => option.id === variantId) ?? variants[0];
}

export function ElectronicsProductCard({ item, variantId, onVariantChange, cart, onOpen }: VariantProps & {
  cart: TemplateProps['cart'];
  onOpen: () => void;
}) {
  const variant = getElectronicsVariant(item, variantId);
  const line = cart.items.find((entry) => entry.item.id === item.id && entry.selectedVariant?.id === variant?.id);
  const label = variant ? `${item.name} (${variant.name})` : item.name;
  const tags = getElectronicsTags(item.metadata);

  return (
    <li className="min-w-0 space-y-3 rounded-xl border border-slate-200/80 bg-white p-3.5">
      <div className="flex items-start gap-3">
        <button type="button" aria-label={`View photo and specs for ${item.name}`} onClick={onOpen}
          className="shrink-0 rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2">
          <ElectronicsPhoto item={item} />
        </button>
        <div className="min-w-0 flex-1 space-y-2">
          <div>
            {item.is_bestseller && <span className="inline-flex rounded-sm bg-blue-50 px-1.5 py-0.5 text-[10px] font-bold text-blue-800">Top Pick</span>}
            <h3 className="[font-family:var(--electronics-heading)] text-base font-bold leading-tight">
              <button type="button" onClick={onOpen} aria-label={`View specs for ${item.name}`}
                className="break-words text-left hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2">{item.name}</button>
            </h3>
            {item.description && <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[var(--electronics-muted)]">{item.description}</p>}
          </div>
          {tags.length > 0 && <ul aria-label="Purchase details" className="flex flex-wrap gap-1">
            {tags.slice(0, 2).map((tag) => <li key={tag} className="rounded-full border border-slate-200 px-1.5 py-0.5 text-[10px] text-[var(--electronics-muted)]">{tag}</li>)}
          </ul>}
          <ElectronicsOptions item={item} variantId={variant?.id} onVariantChange={onVariantChange} />
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-2.5">
        <p aria-live="polite" className="flex flex-wrap items-baseline gap-x-1.5">
          <span className="text-base font-bold tabular-nums">{formatINR(variant?.price ?? item.price)}</span>
          {item.unit_label && <span className="text-xs text-[var(--electronics-muted)]">{item.unit_label}</span>}
        </p>
        {!item.in_stock ? <span className="rounded-md bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-600">Out of Stock</span>
          : line ? <ElectronicsQuantity label={label} quantity={line.quantity} onIncrease={() => cart.addItem(item, variant)}
            onDecrease={() => cart.updateQuantity(item.id, line.quantity - 1, variant?.id)} />
          : <button type="button" onClick={() => cart.addItem(item, variant)} aria-label={`Add ${label} to inquiry list`}
            className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-lg bg-blue-700 px-4 text-sm font-semibold text-white hover:bg-blue-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2">
            Add <Plus size={14} aria-hidden="true" />
          </button>}
      </div>
    </li>
  );
}

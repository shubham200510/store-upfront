import { BedDouble, Check } from 'lucide-react';
import { useState } from 'react';
import { formatINR } from '@/shared/lib/format';
import type { Item, ItemMetadata, ItemVariant } from '@/types/business';
import type { TemplateProps } from '@/types/template';

export function getAmenityTags(metadata: ItemMetadata): string[] {
  const raw: unknown = 'tags' in metadata ? metadata.tags : undefined;
  const tags: readonly unknown[] = Array.isArray(raw) ? raw : [];
  return [...new Set(tags.filter((tag): tag is string => typeof tag === 'string').map((tag) => tag.trim()).filter(Boolean))];
}

export function RoomSuiteCard({ item, cart }: { item: Item; cart: TemplateProps['cart'] }) {
  const [variantId, setVariantId] = useState<string>();
  const [failedSrc, setFailedSrc] = useState<string>();
  const variants = item.metadata.variants ?? [];
  const line = cart.items.find((entry) => entry.item.id === item.id);
  const plan = variants.find((option) => option.id === (variantId ?? line?.selectedVariant?.id)) ?? variants[0];
  const tags = getAmenityTags(item.metadata);
  const badge = !item.in_stock ? 'Sold Out' : item.is_bestseller ? 'Signature Suite' : null;

  function selectPlan(option: ItemVariant) {
    setVariantId(option.id);
    if (line && item.in_stock && line.selectedVariant?.id !== option.id) {
      cart.removeItem(item.id, line.selectedVariant?.id);
      cart.addItem(item, option);
    }
  }

  function toggleRoom() {
    if (line) cart.removeItem(item.id, line.selectedVariant?.id);
    else cart.addItem(item, plan);
  }

  return (
    <li className="overflow-hidden border border-[var(--hotel-border)] bg-[var(--hotel-surface)]">
      <div className="relative grid aspect-[16/10] w-full place-items-center overflow-hidden bg-[#EBE1D3] text-[#83684F]">
        {item.image_url && item.image_url !== failedSrc
          ? <img src={item.image_url} alt="" width={800} height={500} loading="lazy" className="absolute inset-0 size-full object-cover"
            onError={() => setFailedSrc(item.image_url ?? undefined)} />
          : <BedDouble size={38} strokeWidth={1.2} aria-hidden="true" />}
        {badge && <span className="absolute left-3 top-3 rounded-full bg-[#FFFCF7] px-2.5 py-1 text-xs font-semibold text-[#554029]">{badge}</span>}
      </div>
      <div className="space-y-3 p-4 sm:p-5">
        <div>
          <h3 className="break-words [font-family:var(--hotel-heading)] text-2xl font-semibold leading-tight">{item.name}</h3>
          {item.description && <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-[var(--hotel-muted)]">{item.description}</p>}
        </div>
        {tags.length > 0 && <ul aria-label="Amenities and features" className="flex flex-wrap gap-1.5">
          {tags.map((tag) => <li key={tag} className="rounded-full border border-[var(--hotel-border)] px-2 py-1 text-[11px] font-medium text-[var(--hotel-muted)]">{tag}</li>)}
        </ul>}
        {variants.length > 0 && <div role="group" aria-label={`Rate plans for ${item.name}`} className="flex flex-wrap gap-1.5">
          {variants.map((option) => <button key={option.id} type="button" aria-pressed={option.id === plan?.id} onClick={() => selectPlan(option)}
            className="min-h-9 rounded-full border border-[var(--hotel-border)] px-2.5 text-xs font-semibold aria-pressed:border-[var(--hotel-accent)] aria-pressed:bg-[#F2E8D9] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1">
            {option.name}
          </button>)}
        </div>}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--hotel-border)] pt-3">
          <p aria-live="polite" className="flex flex-wrap items-baseline gap-x-1.5">
            <span className="text-base font-semibold tabular-nums">{formatINR(plan?.price ?? item.price)}</span>
            {item.unit_label && <span className="text-xs text-[var(--hotel-muted)]">{item.unit_label}</span>}
          </p>
          <button type="button" disabled={!item.in_stock} aria-pressed={Boolean(line)} onClick={toggleRoom}
            aria-label={`${item.in_stock ? line ? 'Selected' : 'Select Room' : 'Sold Out'}: ${item.name}`}
            className="inline-flex min-h-11 items-center gap-1.5 border border-[#5A402A] bg-[#5A402A] px-3 text-xs font-semibold text-white hover:bg-[#6E5036] aria-pressed:bg-[#F2E8D9] aria-pressed:text-[#47311E] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 disabled:border-[var(--hotel-border)] disabled:bg-transparent disabled:text-[var(--hotel-muted)]">
            {!item.in_stock ? 'Sold Out' : line ? 'Selected' : 'Select Room'}
            {line && item.in_stock && <Check size={14} aria-hidden="true" />}
          </button>
        </div>
      </div>
    </li>
  );
}

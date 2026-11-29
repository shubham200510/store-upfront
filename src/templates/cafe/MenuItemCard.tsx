import { Minus, Plus } from 'lucide-react';
import { useState } from 'react';
import { VegIndicator } from '@/components/shared/VegIndicator';
import { formatINR } from '@/lib/format';
import type { Item } from '@/types/business';
import type { TemplateProps } from '@/types/template';

interface QuantityStepperProps {
  label: string;
  quantity: number;
  onDecrease: () => void;
  onIncrease: () => void;
  canIncrease?: boolean;
}

export function QuantityStepper({ label, quantity, onDecrease, onIncrease, canIncrease = true }: QuantityStepperProps) {
  return (
    <div className="inline-flex items-center rounded-md bg-[#30201B] text-white">
      <button
        type="button"
        aria-label={`Decrease ${label} quantity`}
        onClick={onDecrease}
        className="grid size-11 place-items-center rounded-l-md hover:bg-white/15 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#643921]"
      >
        <Minus size={15} aria-hidden="true" />
      </button>
      <span aria-live="polite" className="min-w-4 text-center text-xs font-bold tabular-nums">{quantity}</span>
      <button
        type="button"
        aria-label={`Increase ${label} quantity`}
        onClick={onIncrease}
        disabled={!canIncrease}
        className="grid size-11 place-items-center rounded-r-md hover:bg-white/15 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#643921] disabled:opacity-50"
      >
        <Plus size={15} aria-hidden="true" />
      </button>
    </div>
  );
}

export function MenuItemCard({ item, cart }: { item: Item; cart: TemplateProps['cart'] }) {
  const [variantId, setVariantId] = useState<string>();
  const variants = item.metadata.variants ?? [];
  const selected = variants.find((variant) => variant.id === variantId) ?? variants[0];
  const quantity = cart.items.find((line) => (
    line.item.id === item.id && line.selectedVariant?.id === selected?.id
  ))?.quantity ?? 0;
  const label = selected ? `${item.name} (${selected.name})` : item.name;

  return (
    <li className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-b border-[var(--cafe-border)] py-4 last:border-b-0">
      <div className="min-w-0">
        {(item.is_veg != null || item.is_bestseller) && (
          <div className="mb-1.5 flex items-center gap-2">
            <VegIndicator isVeg={item.is_veg} />
            {item.is_bestseller && (
              <span className="[font-family:var(--cafe-heading)] text-[0.65rem] font-bold uppercase tracking-wider text-[var(--cafe-accent)]">
                Bestseller
              </span>
            )}
          </div>
        )}
        <h3 className="[font-family:var(--cafe-heading)] break-words text-xl font-bold leading-tight">{item.name}</h3>
        {item.description && (
          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[var(--cafe-muted)]">{item.description}</p>
        )}
        <p className="mt-1.5 text-sm font-semibold tabular-nums">
          {formatINR(selected?.price ?? item.price)}
          {item.unit_label && <span className="ml-1 text-xs font-normal text-[var(--cafe-muted)]">/ {item.unit_label}</span>}
        </p>

        {variants.length > 0 && (
          <div role="group" aria-label={`${item.name} options`} className="mt-2 flex flex-wrap gap-1.5">
            {variants.map((variant) => (
              <button
                key={variant.id}
                type="button"
                aria-pressed={variant.id === selected?.id}
                onClick={() => setVariantId(variant.id)}
                className="min-h-8 rounded-full border border-[var(--cafe-border)] px-2.5 text-xs aria-pressed:border-[var(--cafe-accent)] aria-pressed:font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
              >
                {variant.name}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="grid min-w-24 justify-items-center self-center">
        {item.image_url && (
          <img src={item.image_url} alt="" width={96} height={96} loading="lazy" className="size-24 rounded-lg object-cover" />
        )}
        <div className={item.image_url ? 'relative -mt-4' : ''}>
          {!item.in_stock ? (
            <button type="button" disabled className="min-h-11 rounded-md border border-[var(--cafe-border)] bg-[var(--cafe-surface)] px-2 text-xs font-semibold text-[var(--cafe-muted)]">
              Unavailable
            </button>
          ) : quantity > 0 ? (
            <QuantityStepper
              label={label}
              quantity={quantity}
              onDecrease={() => cart.updateQuantity(item.id, quantity - 1, selected?.id)}
              onIncrease={() => cart.addItem(item, selected)}
            />
          ) : (
            <button
              type="button"
              aria-label={`Add ${label} to order`}
              onClick={() => cart.addItem(item, selected)}
              className="min-h-11 min-w-[4.5rem] rounded-md border border-[#734124] bg-[#FFFDF9] px-3 text-xs font-bold tracking-wide text-[#734124] hover:bg-[#F5E1D0] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              ADD
            </button>
          )}
        </div>
      </div>
    </li>
  );
}

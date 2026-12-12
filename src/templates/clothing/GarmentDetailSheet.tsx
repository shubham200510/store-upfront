import { useState } from 'react';
import { BottomSheet } from '@/shared/animations/BottomSheet';
import { formatINR } from '@/shared/lib/format';
import type { Item } from '@/types/business';
import type { TemplateProps } from '@/types/template';
import { GarmentPhoto, GarmentQuantity, getGarmentTags } from './GarmentCard';

export function GarmentDetailSheet({ item, initialVariantId, cart, onClose }: {
  item: Item;
  initialVariantId?: string;
  cart: TemplateProps['cart'];
  onClose: () => void;
}) {
  const [variantId, setVariantId] = useState(initialVariantId);
  const variants = item.metadata.variants ?? [];
  const variant = variants.find((option) => option.id === variantId) ?? variants[0];
  const line = cart.items.find((entry) => entry.item.id === item.id && entry.selectedVariant?.id === variant?.id);
  const tags = getGarmentTags(item.metadata);
  const label = variant ? `${item.name} (${variant.name})` : item.name;
  const price = formatINR(variant?.price ?? item.price);

  return (
    <BottomSheet isOpen onClose={onClose} title={item.name} footer={
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="text-sm font-semibold tabular-nums" aria-label={`${label} price`}>{price}</span>
        {!item.in_stock ? <button type="button" disabled className="min-h-11 border border-stone-300 px-4 text-sm text-stone-600">Out of Stock</button>
          : line ? <GarmentQuantity label={label} quantity={line.quantity}
            onDecrease={() => cart.updateQuantity(item.id, line.quantity - 1, variant?.id)}
            onIncrease={() => cart.addItem(item, variant)} />
          : <button type="button" onClick={() => cart.addItem(item, variant)}
            className="min-h-11 bg-[#392A21] px-5 text-sm font-semibold text-white hover:bg-[#593D2F] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2">Add to Bag</button>}
      </div>
    }>
      <div className="space-y-4">
        <GarmentPhoto item={item} detail />
        {item.unit_label && <p className="text-xs font-medium text-stone-600">{item.unit_label}</p>}
        {item.description && <p className="text-sm leading-relaxed text-stone-700">{item.description}</p>}
        {tags.length > 0 && <ul aria-label="Garment details" className="flex flex-wrap gap-1.5">
          {tags.map((tag) => <li key={tag} className="rounded-full bg-[#F1E7DD] px-2.5 py-1 text-xs font-medium text-[#593D2F]">{tag}</li>)}
        </ul>}
        {variants.length > 0 && <fieldset>
          <legend className="text-sm font-semibold">Size</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {variants.map((option) => <button key={option.id} type="button" aria-pressed={option.id === variant?.id} onClick={() => setVariantId(option.id)}
              className="min-h-11 min-w-11 rounded-full border border-[#B9A697] px-3 text-sm font-semibold aria-pressed:border-[#9A5B3C] aria-pressed:bg-[#F1E7DD] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2">
              {option.name}
            </button>)}
          </div>
        </fieldset>}
      </div>
    </BottomSheet>
  );
}

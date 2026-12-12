import { useState } from 'react';
import { BottomSheet } from '@/shared/animations/BottomSheet';
import { formatINR } from '@/shared/lib/format';
import type { Item } from '@/types/business';
import type { TemplateProps } from '@/types/template';
import { BeautyQuantity, getProductTags } from './CosmeticsProductCard';

export function ProductDetailSheet({ item, initialVariantId, cart, onClose }: {
  item: Item;
  initialVariantId?: string;
  cart: TemplateProps['cart'];
  onClose: () => void;
}) {
  const [variantId, setVariantId] = useState(initialVariantId);
  const variants = item.metadata.variants ?? [];
  const variant = variants.find((option) => option.id === variantId) ?? variants[0];
  const line = cart.items.find((entry) => entry.item.id === item.id && entry.selectedVariant?.id === variant?.id);
  const tags = getProductTags(item.metadata);
  const label = variant ? `${item.name} (${variant.name})` : item.name;
  const price = formatINR(variant?.price ?? item.price);

  return (
    <BottomSheet isOpen onClose={onClose} title={item.name} footer={
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-sm font-semibold tabular-nums" aria-label={`${label} price`}>{price}</span>
        {!item.in_stock ? <button type="button" disabled className="min-h-11 border border-stone-300 px-3 text-sm text-stone-600">Currently Out of Stock</button>
          : line ? <BeautyQuantity label={label} quantity={line.quantity}
            onDecrease={() => cart.updateQuantity(item.id, line.quantity - 1, variant?.id)}
            onIncrease={() => cart.addItem(item, variant)} />
            : <button type="button" onClick={() => cart.addItem(item, variant)}
              className="min-h-11 border border-[#111111] bg-[#111111] px-6 text-sm font-semibold text-white hover:bg-[#50323A] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2">Add to Bag</button>}
      </div>
    }>
      <div className="space-y-4">
        {item.image_url && <img src={item.image_url} alt={item.name} className="aspect-[4/3] w-full bg-[#F2EDEC] object-cover" />}
        {item.unit_label && <p className="text-xs font-medium text-stone-600">{item.unit_label}</p>}
        {item.description && <p className="text-sm leading-relaxed text-stone-700">{item.description}</p>}
        {tags.length > 0 && <ul aria-label="Product highlights" className="flex flex-wrap gap-1.5">
          {tags.map((tag) => <li key={tag} className="border border-[#E5CDD2] bg-[#FCF5F6] px-2 py-1 text-xs text-[#643344]">{tag}</li>)}
        </ul>}
        {variants.length > 0 && <fieldset>
          <legend className="text-sm font-semibold">Choose an option</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {variants.map((option) => <button key={option.id} type="button" aria-pressed={option.id === variant?.id} onClick={() => setVariantId(option.id)}
              className="min-h-11 rounded-full border border-[#BA99A2] px-3 text-xs font-medium aria-pressed:border-[#7E3F53] aria-pressed:bg-[#F6E2E7] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2">
              {option.name}
            </button>)}
          </div>
        </fieldset>}
      </div>
    </BottomSheet>
  );
}

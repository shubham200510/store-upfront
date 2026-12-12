import { BottomSheet } from '@/shared/animations/BottomSheet';
import { formatINR } from '@/shared/lib/format';
import type { Item } from '@/types/business';
import type { TemplateProps } from '@/types/template';
import { ElectronicsOptions, ElectronicsPhoto, ElectronicsQuantity, getElectronicsTags, getElectronicsVariant } from './ElectronicsProductCard';

export function ProductSpecsSheet({ item, variantId, onVariantChange, cart, onClose }: {
  item: Item;
  variantId?: string;
  onVariantChange: (variantId: string) => void;
  cart: TemplateProps['cart'];
  onClose: () => void;
}) {
  const variant = getElectronicsVariant(item, variantId);
  const line = cart.items.find((entry) => entry.item.id === item.id && entry.selectedVariant?.id === variant?.id);
  const tags = getElectronicsTags(item.metadata);
  const label = variant ? `${item.name} (${variant.name})` : item.name;

  return (
    <BottomSheet isOpen onClose={onClose} title={item.name} footer={
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p aria-live="polite" className="flex flex-wrap items-baseline gap-x-1.5">
          <span className="text-base font-bold tabular-nums">{formatINR(variant?.price ?? item.price)}</span>
          {item.unit_label && <span className="text-xs text-slate-600">{item.unit_label}</span>}
        </p>
        {!item.in_stock ? <button type="button" disabled className="min-h-11 rounded-lg border border-slate-200 bg-slate-100 px-3 text-sm text-slate-600">Currently Out of Stock</button>
          : line ? <ElectronicsQuantity label={label} quantity={line.quantity}
            onDecrease={() => cart.updateQuantity(item.id, line.quantity - 1, variant?.id)}
            onIncrease={() => cart.addItem(item, variant)} />
          : <button type="button" onClick={() => cart.addItem(item, variant)}
            className="min-h-11 rounded-lg bg-blue-700 px-4 text-sm font-semibold text-white hover:bg-blue-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2">Add to Inquiry List</button>}
      </div>
    }>
      <div className="space-y-4">
        <ElectronicsPhoto item={item} detail />
        {item.description && <p className="whitespace-pre-line text-sm leading-relaxed text-slate-700">{item.description}</p>}
        {tags.length > 0 && <ul aria-label="Product features and purchase details" className="flex flex-wrap gap-1.5">
          {tags.map((tag) => <li key={tag} className="rounded-full border border-blue-200 bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-800">{tag}</li>)}
        </ul>}
        <ElectronicsOptions item={item} variantId={variant?.id} onVariantChange={onVariantChange} />
      </div>
    </BottomSheet>
  );
}

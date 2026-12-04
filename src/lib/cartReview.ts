import { formatINR } from './format';
import type { BusinessStorefrontData } from '@/types/business';
import type { CartItem } from '@/types/template';

export function reviewCart(items: readonly CartItem[], catalog: BusinessStorefrontData) {
  const available = new Map(catalog.sections.flatMap(section => section.items.map(item => [item.id, item] as const)));
  const used = new Map<string, number>();
  const changes: string[] = [];
  const updated: CartItem[] = [];

  for (const line of items) {
    const item = available.get(line.item.id);
    const selectedVariant = item?.metadata.variants?.find(variant => variant.id === line.selectedVariant?.id);
    const label = line.selectedVariant ? `${line.item.name} (${line.selectedVariant.name})` : line.item.name;
    if (!item?.in_stock || (line.selectedVariant && !selectedVariant)) {
      changes.push(`${label} is no longer available.`);
      continue;
    }

    const assigned = used.get(item.id) ?? 0;
    const remaining = item.stock_quantity == null ? line.quantity : Math.max(0, item.stock_quantity - assigned);
    const quantity = Math.min(line.quantity, remaining);
    if (quantity === 0) {
      changes.push(`No stock remains for ${label} after the other items in your cart.`);
      continue;
    }

    const unitPrice = selectedVariant?.price ?? item.price;
    if (quantity < line.quantity) changes.push(`${label} quantity changed from ${line.quantity} to ${quantity}.`);
    if (unitPrice !== line.unitPrice) changes.push(`${label} changed from ${formatINR(line.unitPrice)} to ${formatINR(unitPrice)}.`);
    used.set(item.id, assigned + quantity);
    updated.push({ item, selectedVariant, quantity, unitPrice });
  }

  return { items: updated, changes };
}

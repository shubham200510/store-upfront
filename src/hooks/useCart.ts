import { useCallback, useMemo, useState } from 'react';
import { reviewCart } from '@/lib/cartReview';
import type { BusinessStorefrontData } from '@/types/business';
import type { CartActions, CartItem } from '@/types/template';

function matchesLine(line: CartItem, itemId: string, variantId?: string): boolean {
  return line.item.id === itemId && line.selectedVariant?.id === variantId;
}

export function useCart(catalog: BusinessStorefrontData) {
  const [items, setItems] = useState<CartItem[]>([]);

  const addItem = useCallback<CartActions['addItem']>((item, selectedVariant, quantity = 1) => {
    if (!Number.isSafeInteger(quantity) || quantity < 1) return;

    setItems((current) => {
      const line = current.find((entry) => matchesLine(entry, item.id, selectedVariant?.id));
      if (!line) {
        return [...current, { item, selectedVariant, quantity, unitPrice: selectedVariant?.price ?? item.price }];
      }

      const nextQuantity = line.quantity + quantity;
      if (!Number.isSafeInteger(nextQuantity)) return current;
      return current.map((entry) => entry === line ? { ...entry, quantity: nextQuantity } : entry);
    });
  }, []);

  const removeItem = useCallback<CartActions['removeItem']>((itemId, variantId) => {
    setItems((current) => current.filter((line) => !matchesLine(line, itemId, variantId)));
  }, []);

  const updateQuantity = useCallback<CartActions['updateQuantity']>((itemId, quantity, variantId) => {
    if (!Number.isSafeInteger(quantity)) return;
    if (quantity <= 0) {
      removeItem(itemId, variantId);
      return;
    }

    setItems((current) => current.map((line) => (
      matchesLine(line, itemId, variantId) ? { ...line, quantity } : line
    )));
  }, [removeItem]);

  const clearCart = useCallback<CartActions['clearCart']>(() => setItems([]), []);

  const { subtotal, totalItems } = useMemo(() => {
    let subtotalInPaise = 0;
    let count = 0;
    for (const line of items) {
      subtotalInPaise += Math.round(line.unitPrice * 100) * line.quantity;
      count += line.quantity;
    }
    return { subtotal: subtotalInPaise / 100, totalItems: count };
  }, [items]);

  const { changes } = useMemo(() => reviewCart(items, catalog), [items, catalog]);
  const acceptChanges = useCallback(() => setItems(current => reviewCart(current, catalog).items), [catalog]);

  return { items, subtotal, totalItems, addItem, removeItem, updateQuantity, clearCart, changes, acceptChanges };
}

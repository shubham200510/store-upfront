import {storeBag,recoverBag} from '@/features/storefront/offline';
import type {BusinessStorefrontData} from '@/types/business';
import {useEffect,useRef} from 'react';
import { useCallback, useMemo, useState } from 'react';
import type { CartActions, CartItem, CartState } from '@/types/template';

function matchesLine(line: CartItem, itemId: string, variantId?: string): boolean {
  return line.item.id === itemId && line.selectedVariant?.id === variantId;
}

export function useCart(data?:BusinessStorefrontData): CartState & CartActions {
  const shop=data&&['cafe','sweet_shop','cosmetics','grocery'].includes(data.business.category)?data.business.id:undefined;
  const [items, setItems] = useState<CartItem[]>(()=>shop&&data?recoverBag(data):[]);
  const submitted=useRef(false);
  useEffect(()=>{
    if(!shop||!data)return;
    if(!items.length)submitted.current=false;
    const save=()=>{if(!submitted.current)storeBag(shop,items);};
    const finish=()=>{submitted.current=true;storeBag(shop,[]);};
    save();
    if(items.length&&!submitted.current){
      const latest=new Map(data.sections.filter(s=>s.is_active).flatMap(s=>s.items).map(i=>[i.id,i]));
      const valid=items.filter(line=>{
        const item=latest.get(line.item.id);
        const variant=line.selectedVariant;
        const price=variant?item?.metadata?.variants?.find(v=>v.id===variant.id)?.price:item?.price;
        return item?.in_stock&&price===line.unitPrice;
      });
      if(valid.length!==items.length){
        setItems(valid);
        window.dispatchEvent(new Event('bag-repriced'));
      }
    }
    window.addEventListener('order-saved:'+shop,finish);
    return ()=>window.removeEventListener('order-saved:'+shop,finish);
  },[shop,items,data]);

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

  return { items, subtotal, totalItems, addItem, removeItem, updateQuantity, clearCart };
}

import { useCallback, useEffect, useRef, useState } from 'react';
import { supabase } from '@/data/supabase';
import type { OrderStatus } from '@/types/business';
import { readOrders, setOrderStatus, pageSize, type OrderView, type OrderWithLines } from '@/data/shopOrders';

export function useShopOrders(businessId: string, view: OrderView, page: number) {
  const key = businessId+'/'+view+'/'+page;
  const [result,setResult] = useState<{key:string;orders:OrderWithLines[];hasMore:boolean}>();
  const visible = result?.key === key ? result : undefined;
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const active = useRef<AbortController | null>(null);

  const loadOrders = useCallback(async (background = false) => {
    if (!supabase) {
      setErrorMessage('Orders connection is unavailable.');
      setIsLoading(false);
      return;
    }

    active.current?.abort();
    const controller = new AbortController();
    active.current = controller;
    const deadline = window.setTimeout(() => controller.abort(), 12000);
    if (background) {
      setRefreshing(true);
    } else {
      setIsLoading(true);
    }

    try {
      const { data, error } = await readOrders(businessId, view, page, controller.signal);
      if (controller.signal.aborted) return;
      if (error) throw error;
      setResult({key,orders:data.slice(0,pageSize),hasMore:data.length>pageSize});
      setErrorMessage(null);
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Could not load orders.',
      );
    } finally {
      window.clearTimeout(deadline);
      if (active.current === controller) {
        active.current = null;
        if (controller.signal.aborted) setErrorMessage('Order refresh timed out. Try again.');
        setIsLoading(false);
        setRefreshing(false);
      }
    }
  }, [businessId,view,page,key]);

  useEffect(() => {
    void loadOrders();

    if (!supabase) return;

    const client = supabase;
    let debounce: number | undefined;

    const scheduleRefresh = () => {
      if (document.hidden) return;
      window.clearTimeout(debounce);
      debounce = window.setTimeout(() => {
        void loadOrders(true);
      }, 400);
    };

    const channel = client
      .channel(`owner-orders:${businessId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'orders',
          filter: `business_id=eq.${businessId}`,
        },
        scheduleRefresh,
      )
      .subscribe();

    const fallback = window.setInterval(scheduleRefresh, 30000);
    document.addEventListener('visibilitychange', scheduleRefresh);

    return () => {
      active.current?.abort();
      active.current = null;
      window.clearTimeout(debounce);
      window.clearInterval(fallback);
      document.removeEventListener('visibilitychange', scheduleRefresh);
      void client.removeChannel(channel);
    };
  }, [businessId, loadOrders]);

  async function updateStatus(orderId: string, status: OrderStatus) {
    if (!supabase || updatingOrderId) return;

    setUpdatingOrderId(orderId);
    setErrorMessage(null);

    try {
      const { error } = await setOrderStatus(orderId, status);

      if (error) throw error;
      await loadOrders(true);
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'Could not update the order.',
      );
    } finally {
      setUpdatingOrderId(null);
    }
  }

  return { orders: visible?.orders ?? [], hasMore: visible?.hasMore ?? false, isLoading: isLoading || (!visible && !errorMessage), refreshing, updatingOrderId, errorMessage, loadOrders, updateStatus };
}

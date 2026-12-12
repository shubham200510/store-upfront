import { useCallback, useEffect, useRef, useState } from 'react';
import { supabase } from '@/data/supabase';
import type { Order, OrderLine, OrderLineAddon, OrderStatus } from '@/types/business';

interface OrderLineWithAddons extends OrderLine {
  addons: OrderLineAddon[];
}

export interface OrderWithLines extends Order {
  lines: OrderLineWithAddons[];
}

export type OrderView = 'active' | 'payment' | 'history';
const pageSize=12;
const closedStatuses: OrderStatus[]=['completed','cancelled','expired'];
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
      let query = supabase.from('orders')
        .select('*,lines:order_lines(*,addons:order_line_addons(*))')
        .eq('business_id', businessId);
      if(view==='payment') query=query.eq('payment_method','upi').is('received_at',null).gt('expires_at',new Date().toISOString()).not('status','in','(cancelled,expired)');
      else if(view==='history') query=query.in('status',closedStatuses);
      else query=query.not('status','in','(completed,cancelled,expired)').or('gateway_id.is.null,received_at.not.is.null');
      const { data,error } = await query
        .order('created_at', { ascending: false }).order('id')
        .order('created_at', { referencedTable: 'lines' })
        .range(page*pageSize,(page+1)*pageSize).abortSignal(controller.signal)
        .overrideTypes<OrderWithLines[], { merge: false }>();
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
      const { error } = await supabase.rpc('update_order_status', {
        target_order_id: orderId,
        target_status: status,
      });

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

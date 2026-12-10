import { useCallback, useEffect, useState } from 'react';
import { MessageCircle, RefreshCw } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import type {
  Order,
  OrderLine,
  OrderLineAddon,
  OrderStatus,
} from '@/types/business';

interface OrdersPanelProps {
  businessId: string;
}

interface OrderLineWithAddons extends OrderLine {
  addons: OrderLineAddon[];
}

interface OrderWithLines extends Order {
  lines: OrderLineWithAddons[];
}

const statusLabels: Record<OrderStatus, string> = {
  pending_whatsapp: 'Pending WhatsApp',
  sent_to_whatsapp: 'New order',
  confirmed: 'Confirmed',
  preparing: 'Preparing',
  ready: 'Ready',
  completed: 'Completed',
  cancelled: 'Cancelled',
  expired: 'Expired',
};

const statusStyles: Record<OrderStatus, string> = {
  pending_whatsapp: 'bg-amber-100 text-amber-800',
  sent_to_whatsapp: 'bg-blue-100 text-blue-800',
  confirmed: 'bg-indigo-100 text-indigo-800',
  preparing: 'bg-orange-100 text-orange-800',
  ready: 'bg-emerald-100 text-emerald-800',
  completed: 'bg-slate-100 text-slate-700',
  cancelled: 'bg-red-100 text-red-800',
  expired: 'bg-slate-100 text-slate-500',
};

const nextActions: Partial<
  Record<OrderStatus, Array<{ label: string; status: OrderStatus }>>
> = {
  pending_whatsapp: [
    { label: 'Confirm', status: 'confirmed' },
    { label: 'Cancel', status: 'cancelled' },
  ],
  sent_to_whatsapp: [
    { label: 'Confirm', status: 'confirmed' },
    { label: 'Cancel', status: 'cancelled' },
  ],
  confirmed: [
    { label: 'Start preparing', status: 'preparing' },
    { label: 'Cancel', status: 'cancelled' },
  ],
  preparing: [
    { label: 'Mark ready', status: 'ready' },
    { label: 'Cancel', status: 'cancelled' },
  ],
  ready: [
    { label: 'Complete', status: 'completed' },
    { label: 'Cancel', status: 'cancelled' },
  ],
};

function formatMoney(value: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(Number(value));
}

function formatDate(value: string): string {
  return new Intl.DateTimeFormat('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value));
}

function whatsappUrl(phone: string, orderNumber: string): string {
  let digits = phone.replace(/\D/g, '');
  if (digits.length === 10) digits = `91${digits}`;

  const message = encodeURIComponent(
    `Hello, this is regarding your StoreUpfront order ${orderNumber}.`,
  );

  return `https://wa.me/${digits}?text=${message}`;
}

export function OrdersPanel({ businessId }: OrdersPanelProps) {
  const [orders, setOrders] = useState<OrderWithLines[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const loadOrders = useCallback(async (background = false) => {
    if (!supabase) {
      setErrorMessage('Orders connection is unavailable.');
      setIsLoading(false);
      return;
    }

    if (background) {
      setRefreshing(true);
    } else {
      setIsLoading(true);
    }

    try {
      const { data: orderRows, error: ordersError } = await supabase
        .from('orders')
        .select('*')
        .eq('business_id', businessId)
        .order('created_at', { ascending: false })
        .limit(100);

      if (ordersError) throw ordersError;

      if (!orderRows.length) {
        setOrders([]);
        setErrorMessage(null);
        return;
      }

      const orderIds = orderRows.map((order) => order.id);

      const { data: lineRows, error: linesError } = await supabase
        .from('order_lines')
        .select('*')
        .in('order_id', orderIds)
        .order('created_at', { ascending: true });

      if (linesError) throw linesError;

      const lineIds = lineRows.map((line) => line.id);
      let addonRows: OrderLineAddon[] = [];

      if (lineIds.length > 0) {
        const { data, error } = await supabase
          .from('order_line_addons')
          .select('*')
          .in('order_line_id', lineIds)
          .order('created_at', { ascending: true });

        if (error) throw error;
        addonRows = data;
      }

      const addonsByLine = new Map<string, OrderLineAddon[]>();

      for (const addon of addonRows) {
        const existing = addonsByLine.get(addon.order_line_id);
        if (existing) {
          existing.push(addon);
        } else {
          addonsByLine.set(addon.order_line_id, [addon]);
        }
      }

      const linesByOrder = new Map<string, OrderLineWithAddons[]>();

      for (const line of lineRows) {
        const lineWithAddons: OrderLineWithAddons = {
          ...line,
          addons: addonsByLine.get(line.id) ?? [],
        };

        const existing = linesByOrder.get(line.order_id);
        if (existing) {
          existing.push(lineWithAddons);
        } else {
          linesByOrder.set(line.order_id, [lineWithAddons]);
        }
      }

      setOrders(
        orderRows.map((order) => ({
          ...order,
          lines: linesByOrder.get(order.id) ?? [],
        })),
      );
      setErrorMessage(null);
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Could not load orders.',
      );
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  }, [businessId]);

  useEffect(() => {
    void loadOrders();

    if (!supabase) return;

    const client = supabase;
    let debounce: number | undefined;

    const scheduleRefresh = () => {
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

    const fallback = window.setInterval(() => {
      void loadOrders(true);
    }, 15000);

    return () => {
      window.clearTimeout(debounce);
      window.clearInterval(fallback);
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

  if (isLoading) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-600">
        Loading orders...
      </div>
    );
  }

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold text-slate-950">Orders</h2>
          <p className="mt-1 text-sm text-slate-600">
            New WhatsApp orders appear here automatically.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void loadOrders(true)}
          disabled={refreshing}
          className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 text-sm font-medium text-slate-800 hover:bg-slate-50 disabled:opacity-60"
        >
          <RefreshCw
            size={16}
            aria-hidden="true"
            className={refreshing ? 'animate-spin' : ''}
          />
          Refresh
        </button>
      </div>

      {errorMessage && (
        <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
          {errorMessage}
        </p>
      )}

      {orders.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
          <p className="font-medium text-slate-900">No orders yet</p>
          <p className="mt-1 text-sm text-slate-600">
            Orders will appear after customers send them from your storefront.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const actions = nextActions[order.status] ?? [];
            const isUpdating = updatingOrderId === order.id;

            return (
              <article
                key={order.id}
                className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"
              >
                <header className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 px-4 py-4 sm:px-5">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-semibold text-slate-950">
                        {order.order_number}
                      </h3>
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusStyles[order.status]}`}
                      >
                        {statusLabels[order.status]}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-500">
                      {formatDate(order.created_at)}
                    </p>
                  </div>

                  <p className="text-lg font-bold tabular-nums text-slate-950">
                    {formatMoney(order.grand_total)}
                  </p>
                </header>

                <div className="grid gap-5 px-4 py-4 sm:grid-cols-2 sm:px-5">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Customer
                    </p>
                    <p className="mt-2 font-semibold text-slate-950">
                      {order.customer_name}
                    </p>
                    <p className="mt-1 text-sm text-slate-700">
                      {order.customer_phone}
                    </p>

                    {order.delivery_address && (
                      <p className="mt-2 text-sm text-slate-700">
                        {order.delivery_address}
                      </p>
                    )}

                    {order.customer_note && (
                      <p className="mt-2 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-900">
                        Note: {order.customer_note}
                      </p>
                    )}

                    <a
                      href={whatsappUrl(
                        order.customer_phone,
                        order.order_number,
                      )}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-3 inline-flex min-h-10 items-center gap-2 rounded-lg border border-emerald-600 px-3 text-sm font-semibold text-emerald-700 hover:bg-emerald-50"
                    >
                      <MessageCircle size={16} aria-hidden="true" />
                      Message customer
                    </a>
                  </div>

                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Items
                    </p>

                    <ul className="mt-2 divide-y divide-slate-100">
                      {order.lines.map((line) => (
                        <li key={line.id} className="py-2 text-sm">
                          <div className="flex justify-between gap-4">
                            <span className="font-medium text-slate-900">
                              {line.item_name} × {line.quantity}
                            </span>
                            <span className="tabular-nums text-slate-700">
                              {formatMoney(line.line_total)}
                            </span>
                          </div>

                          {line.addons.map((addon) => (
                            <p
                              key={addon.id}
                              className="mt-1 text-xs text-slate-500"
                            >
                              + {addon.addon_name} × {addon.quantity}
                            </p>
                          ))}
                        </li>
                      ))}
                    </ul>

                    <div className="mt-3 space-y-1 border-t border-slate-200 pt-3 text-sm">
                      <div className="flex justify-between gap-4 text-slate-600">
                        <span>Subtotal</span>
                        <span>{formatMoney(order.subtotal)}</span>
                      </div>

                      {Number(order.addon_total) > 0 && (
                        <div className="flex justify-between gap-4 text-slate-600">
                          <span>Add-ons</span>
                          <span>{formatMoney(order.addon_total)}</span>
                        </div>
                      )}

                      <div className="flex justify-between gap-4 font-bold text-slate-950">
                        <span>Total</span>
                        <span>{formatMoney(order.grand_total)}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {actions.length > 0 && (
                  <footer className="flex flex-wrap gap-2 border-t border-slate-200 bg-slate-50 px-4 py-3 sm:px-5">
                    {actions.map((action) => {
                      const isCancel = action.status === 'cancelled';

                      return (
                        <button
                          key={action.status}
                          type="button"
                          disabled={isUpdating}
                          onClick={() =>
                            void updateStatus(order.id, action.status)
                          }
                          className={
                            isCancel
                              ? 'min-h-10 rounded-lg border border-red-300 bg-white px-4 text-sm font-semibold text-red-700 hover:bg-red-50 disabled:opacity-60'
                              : 'min-h-10 rounded-lg bg-slate-950 px-4 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60'
                          }
                        >
                          {isUpdating ? 'Updating...' : action.label}
                        </button>
                      );
                    })}
                  </footer>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
import { RefreshCw } from 'lucide-react';
import { OrderCard } from './OrderCard';
import { OrderSound } from './OrderSound';
import { useShopOrders } from './useShopOrders';

export function OrdersPanel({ businessId }: { businessId: string }) {
  const { orders, isLoading, refreshing, updatingOrderId, errorMessage, loadOrders, updateStatus } = useShopOrders(businessId);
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
            Latest 100 saved orders, newest first.
          </p>
        </div>

        <OrderSound newest={orders[0]?.id}/><button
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
            Orders will appear after customers place them on your storefront.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map(order => <OrderCard key={order.id} order={order} isUpdating={updatingOrderId === order.id} updateStatus={updateStatus} />)}
        </div>
      )}
    </section>
  );
}

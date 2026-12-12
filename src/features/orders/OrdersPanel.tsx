import { useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { OrderCard } from './OrderCard';
import { OrderSound } from './OrderSound';
import type { OrderView } from '@/data/shopOrders';
import { useShopOrders } from './useShopOrders';

const views: Record<OrderView, string> = { active: 'In progress', payment: 'Check UPI', history: 'History' };
export function OrdersPanel({ businessId }: { businessId: string }) {
  const [view, setView] = useState<OrderView>('active');
  const [page, setPage] = useState(0);
  const { orders, isLoading, refreshing, updatingOrderId, errorMessage, loadOrders, updateStatus, hasMore } =
    useShopOrders(businessId, view, page);
  return (
    <section className="su-order-queue">
      <header className="su-panel-head">
        <h2>Live orders queue</h2>
        <div className="su-actions">
          <OrderSound newest={view === 'active' && !page ? orders[0]?.id : undefined} />
          <button
            type="button"
            className="su-icon"
            aria-label="Refresh orders"
            disabled={refreshing}
            onClick={() => void loadOrders(true)}
          >
            <RefreshCw size={16} />
          </button>
        </div>
      </header>
      <div className="su-filters">
        {(Object.keys(views) as OrderView[]).map((key) => (
          <button
            key={key}
            aria-pressed={key === view}
            onClick={() => {
              setPage(0);
              setView(key);
            }}
          >
            {views[key]}
          </button>
        ))}
      </div>
      {errorMessage && <p role="alert">{errorMessage}</p>}
      {isLoading ? (
        <p className="su-empty" role="status">
          Loading orders…
        </p>
      ) : (
        <>
          {!orders.length && !errorMessage && (
            <p className="su-empty">
              {view === 'active'
                ? 'No orders waiting to be fulfilled.'
                : view === 'payment'
                  ? 'No UPI payments waiting for bank confirmation.'
                  : 'No closed orders on this page.'}
            </p>
          )}
          {orders.map((order) => (
            <OrderCard
              key={order.id}
              order={order}
              isUpdating={Boolean(updatingOrderId)}
              updateStatus={updateStatus}
            />
          ))}
        </>
      )}
      {(page > 0 || hasMore) && (
        <footer className="su-pager">
          <button disabled={!page || isLoading} onClick={() => setPage(page - 1)}>
            Previous
          </button>
          <span>Page {page + 1}</span>
          <button disabled={!hasMore || isLoading} onClick={() => setPage(page + 1)}>
            Next
          </button>
        </footer>
      )}
    </section>
  );
}

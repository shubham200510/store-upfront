import { ownerDay } from '@/data/shops';
import type {useStockDrafts} from '@/features/owner/useStockDrafts';
import { useEffect, useState } from 'react';
import { OrdersPanel } from '../orders/OrdersPanel';
import { Metric } from '@/shared/console/ConsoleLayout';
import { CopyLinkButton } from '@/features/qr/QrStandeeModal';
import { buttonClass, saveRow } from '@/shared/console/adminUi';
import { supabase } from '@/data/supabase';
import { getGoogleReviewDestination } from '@/shared/lib/qr';
import { toggleItemStock } from '@/data/catalog';
import type { BusinessWorkspace } from '@/types/workspace';
import type { DayStats } from '@/types/console';
import { formatINR } from '@/shared/lib/format';

export function OwnerDesk({
  workspace,stock,
  onChange,
}: {
  workspace: BusinessWorkspace;
  stock:ReturnType<typeof useStockDrafts>;
  onChange: (update: (value: BusinessWorkspace) => BusinessWorkspace) => void;
}) {
  const { business, items } = workspace;
  const [stats, setStats] = useState<DayStats>(),
    [error, setError] = useState(''),
    [busy, setBusy] = useState(false);
  const [stockQuery, setStockQuery] = useState('');
  useEffect(() => {
    let live = true;
    async function read() {
      if (!supabase || document.hidden) return;
      const { data, error } = await ownerDay(business.id);
      if (live && data && !error) {
        setStats(data);
        setError('');
      }
      if (live && error) setError('Could not refresh today’s totals.');
    }
    void read();
    const timer = window.setInterval(() => void read(), 30000);
    return () => {
      live = false;
      window.clearInterval(timer);
    };
  }, [business.id]);
  const review = getGoogleReviewDestination(business.google_review_url);
  return (
    <>
      <div className="su-metrics">
        <Metric
          name="Today’s order value"
          value={stats ? formatINR(stats.orderValue) : '—'}
          detail={stats ? formatINR(stats.received)+' UPI confirmed today' : 'India time'}
        />
        <Metric name="Live orders" value={stats?.openOrders ?? '—'} detail="Awaiting completion" />
        <Metric name="QR scans today" value={stats?.scans ?? '—'} detail="Menu & review QR codes"/>
        <Metric name="Calls & maps clicks" value={stats?.contacts ?? '—'} detail="Today · India time"/>
      </div>
      {error && <p role="alert">{error}</p>}
      <div className="su-split">
        <div className="su-panel su-queue-panel">
          <OrdersPanel businessId={business.id} />
        </div>
        <div>
          <section className="su-panel">
            <h3>Quick stock control</h3>
            <input
              type="search"
              aria-label="Find an item"
              placeholder="Find an item"
              value={stockQuery}
              onChange={(e) => setStockQuery(e.target.value)}
              className="mb-2 rounded border px-3 py-2"
            />
            {items
              .filter((i) => i.name.toLowerCase().includes(stockQuery.toLowerCase()))
              .slice(0, 8)
              .map((item) => (
                <div className="su-row" key={item.id}>
                  <span>{item.name}</span>
                  <button
                    className="su-switch" aria-label={'Availability for '+item.name}
                    disabled={busy||stock.syncing||(stock.online&&stock.changes.length>0)}
                    aria-pressed={stock.changes.find(c=>c.id===item.id)?.next??item.in_stock}
                    onClick={async () => {
                      if(!stock.online){stock.queue(item);return;}
                      setBusy(true);
                      setError('');
                      try {
                        const saved = await toggleItemStock(business.id, item.id, !item.in_stock);
                        onChange((w) => ({ ...w, items: saveRow(w.items, saved) }));
                      } catch {
                        setError('Stock update failed. Try again.');
                      } finally {
                        setBusy(false);
                      }
                    }}
                  >
                    <span aria-hidden="true" />
                  </button>
                </div>
              ))}
            {items.length>0 && !items.some(i=>i.name.toLowerCase().includes(stockQuery.toLowerCase())) && <p>No matching items.</p>}
            {!items.length && <p>Add items from Photo menu.</p>}
          </section>
          <section className="su-panel">
            <h3>Google review link</h3>
            {review ? (
              <CopyLinkButton value={review} label="Copy review link" />
            ) : (
              <p>Add your Google review link in Settings.</p>
            )}
          </section>
        </div>
      </div>
    </>
  );
}

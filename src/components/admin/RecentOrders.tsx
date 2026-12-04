import { useEffect, useState } from 'react';
import { formatINR } from '@/lib/format';
import { isDemoMode, supabase } from '@/lib/supabase';
import type { StoreOrder } from '@/types/business';

export function RecentOrders({ businessId }: { businessId: string }) {
  const [result, setResult] = useState<{ orders: StoreOrder[] } | { error: true }>();
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    const client = supabase;
    if (!client) return;
    const controller = new AbortController();
    async function load() {
      if (!client) return;
      try {
        const { data, error } = await client.from('orders')
          .select('id, business_id, total, currency, created_at')
          .eq('business_id', businessId).order('created_at', { ascending: false }).order('id')
          .limit(20).abortSignal(controller.signal);
        if (!controller.signal.aborted) setResult(error ? { error: true } : { orders: data });
      } catch {
        if (!controller.signal.aborted) setResult({ error: true });
      }
    }
    void load();
    return () => controller.abort();
  }, [businessId, revision]);

  if (isDemoMode) return null;
  return (
    <section className="space-y-3" aria-label="Recent orders">
      <div className="flex items-center justify-between gap-3">
        <h3 className="font-serif text-xl font-semibold">Recent orders</h3>
        <button type="button" className="underline" onClick={() => { setResult(undefined); setRevision(value => value + 1); }}>Refresh orders</button>
      </div>
      {(!supabase || (result && 'error' in result))
        ? <p role="alert">Orders could not be loaded.</p>
        : !result ? <p role="status">Loading orders…</p>
          : result.orders.length === 0 ? <p>No orders yet.</p>
            : <ul className="divide-y">
              {result.orders.map(order => (
                <li key={order.id} className="flex flex-wrap justify-between gap-2 py-2 text-sm">
                  <span className="break-all">{order.id}</span>
                  <time dateTime={order.created_at}>{new Date(order.created_at).toLocaleString()}</time>
                  <span>{formatINR(order.total)}</span>
                </li>
              ))}
            </ul>}
    </section>
  );
}

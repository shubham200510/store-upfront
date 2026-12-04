import { useEffect, useRef, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { pollWhileVisible } from '@/lib/pollWhileVisible';
import { formatINR } from '@/lib/format';
import { isDemoMode, supabase } from '@/lib/supabase';
import type { StoreOrder } from '@/types/business';

export function RecentOrders({ businessId }: { businessId: string }) {
  const { session, user } = useAuth();
  const userId = user?.id;
  const expiresAt = session?.expires_at;
  const sessionKey = userId && expiresAt ? JSON.stringify([userId, expiresAt]) : undefined;
  const [latest, setLatest] = useState<{ key: string; result: { orders: StoreOrder[] } | { error: true } }>();
  const current = sessionKey && latest?.key === sessionKey ? latest.result : undefined;
  const poll = useRef<ReturnType<typeof pollWhileVisible> | null>(null);

  useEffect(() => {
    const client = supabase;
    if (!client || !sessionKey || !expiresAt) return;
    const key = sessionKey;
    const deadline = expiresAt * 1000;
    if (deadline <= Date.now()) return;

    function onError() {
      setLatest({ key, result: { error: true } });
    }
    async function refresh(signal: AbortSignal) {
      if (!client || Date.now() >= deadline) return;
      const { data, error } = await client.rpc('get_recent_store_orders', { p_business_id: businessId }).abortSignal(signal);
      if (signal.aborted || Date.now() >= deadline) return;
      if (error) throw error;
      setLatest({ key, result: { orders: data } });
    }

    const active = pollWhileVisible({ interval: 10000, refresh, onError });
    poll.current = active;
    const expiration = window.setTimeout(() => {
      active.stop();
      poll.current = null;
      onError();
    }, deadline - Date.now());

    return () => {
      active.stop();
      window.clearTimeout(expiration);
      poll.current = null;
    };
  }, [businessId, expiresAt, sessionKey]);

  if (isDemoMode) return null;
  return (
    <section className="space-y-3" aria-label="Recent orders">
      <div className="flex items-center justify-between gap-3">
        <h3 className="font-serif text-xl font-semibold">Recent orders</h3>
        <button type="button" className="underline" onClick={() => poll.current?.refreshNow()}>Refresh orders</button>
      </div>
      {(!supabase || !sessionKey || (current && 'error' in current))
        ? <p role="alert">Order updates are unavailable. Check your connection or sign in again.</p>
        : !current ? <p role="status">Loading orders…</p>
          : current.orders.length === 0 ? <p>No orders yet.</p>
            : <ul className="divide-y">
              {current.orders.map(order => (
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

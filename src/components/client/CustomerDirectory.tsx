import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { buttonClass } from '@/components/admin/adminUi';
import type { Customer } from '@/types/business';
export function CustomerDirectory({ shop }: { shop: string }) {
  const [page, setPage] = useState(0),
    [rows, setRows] = useState<Customer[]>(),
    [error, setError] = useState('');
  useEffect(() => {
    let live = true;
    setRows(undefined);
    setError('');
    void supabase
      ?.from('customers')
      .select('*')
      .eq('business_id', shop)
      .order('last_order_at', { ascending: false })
      .order('id')
      .range(page * 25, page * 25 + 25)
      .then(({ data, error }) => {
        if (live) {
          if (error) setError('Customer list unavailable.');
          else setRows(data);
        }
      });
    return () => {
      live = false;
    };
  }, [shop, page]);
  return (
    <section className="su-panel">
      <h3>Customers</h3>
      {error || (!rows ? 'Loading…' : !rows.length ? 'Customers appear here after a saved order.' : '')}
      {rows?.slice(0, 25).map((c) => (
        <div className="su-row" key={c.id}>
          <strong>{c.name}</strong>
          <a href={'tel:' + c.phone}>{c.phone}</a>
          <small>
            Last order {c.last_order_at ? new Date(c.last_order_at).toLocaleDateString('en-IN') : '—'}
          </small>
        </div>
      ))}
      <button className={buttonClass} disabled={!page} onClick={() => setPage(page - 1)}>
        Previous
      </button>
      <button className={buttonClass} disabled={!rows || rows.length <= 25} onClick={() => setPage(page + 1)}>
        Next
      </button>
    </section>
  );
}

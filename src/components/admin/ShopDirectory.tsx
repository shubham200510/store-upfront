import { useEffect, useState } from 'react';
import type { Business } from '@/types/business';
import type { ShopOps } from '@/types/console';
import { BUSINESS_CATEGORY_LABELS } from '@/types/business';

const filters = ['All', 'Pending setup', 'Live', 'Renewing soon'] as const;
export function ShopDirectory({
  shops,
  workflows,
  search,
  onManage,
  onWorkflow,
  demos = false,
}: {
  shops: Business[];
  workflows: Map<string, ShopOps>;
  search: string;
  demos?: boolean;
  onManage: (shop: Business) => void;
  onWorkflow: (id: string) => void;
}) {
  const [filter, setFilter] = useState<(typeof filters)[number]>('All');
  const [page, setPage] = useState(0);
  useEffect(() => setPage(0), [search]);
  const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
  const rows = shops.filter((shop) => {
    const operation = workflows.get(shop.id);
    const days = operation?.renewal
      ? (Date.parse(operation.renewal) - Date.parse(today)) / 86400000
      : Infinity;
    const matches = [
      shop.name,
      shop.city,
      shop.slug,
      shop.whatsapp_number,
      shop.phone,
      BUSINESS_CATEGORY_LABELS[shop.category],
    ].some((value) => value?.toLowerCase().includes(search.trim().toLowerCase()));
    return (
      matches &&
      (filter === 'All' ||
        (filter === 'Live' && shop.is_active) ||
        (filter === 'Pending setup' && operation?.setup !== 'Ready') ||
        (filter === 'Renewing soon' && days >= 0 && days <= 30))
    );
  });
  const current = Math.min(page, Math.max(0, Math.ceil(rows.length / 10) - 1));
  return (
    <section className="su-panel su-directory">
      <header className="su-panel-head">
        <h3>{demos ? 'Demo storefronts' : 'Shops directory'}</h3>
        <span className="su-count">{rows.length}</span>
      </header>
      {!demos && (
        <div className="su-filters">
          {filters.map((f) => (
            <button
              key={f}
              aria-pressed={f === filter}
              onClick={() => {
                setFilter(f);
                setPage(0);
              }}
            >
              {f}
            </button>
          ))}
        </div>
      )}
      <div className="su-table-scroll">
        <table>
          <thead>
            <tr>
              <th>Shop &amp; city</th>
              {!demos && <th>Plan &amp; renewal</th>}
              <th>Status</th>
              {!demos && <th>Standee</th>}
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.slice(current * 10, current * 10 + 10).map((shop) => {
              const op = workflows.get(shop.id);
              return (
                <tr key={shop.id}>
                  <td>
                    <strong>{shop.name}</strong>
                    <small>
                      {[shop.city, BUSINESS_CATEGORY_LABELS[shop.category]].filter(Boolean).join(' · ')}
                    </small>
                  </td>
                  {!demos && (
                    <td>
                      {op?.plan ?? 'Unassigned'}
                      <small>{op?.renewal ?? 'No renewal set'}</small>
                    </td>
                  )}
                  <td>
                    <span className={'su-tag ' + (shop.is_active ? 'is-live' : '')}>
                      {shop.is_active ? 'Live' : 'Offline'}
                    </span>
                    {!demos && <small>{op?.setup ?? 'Pending'} setup</small>}
                  </td>
                  {!demos && <td>{op?.dispatch ?? 'Not ordered'}</td>}
                  <td>
                    <button className="su-action" onClick={() => onManage(shop)}>
                      Manage
                    </button>
                    {!demos && (
                      <button className="su-text" onClick={() => onWorkflow(shop.id)}>
                        Workflow
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {!rows.length && <p className="su-empty">No shops match this view.</p>}
      {rows.length > 10 && (
        <footer className="su-pager">
          <button disabled={!current} onClick={() => setPage(current - 1)}>
            Previous
          </button>
          <span>
            Page {current + 1} of {Math.ceil(rows.length / 10)}
          </span>
          <button disabled={(current + 1) * 10 >= rows.length} onClick={() => setPage(current + 1)}>
            Next
          </button>
        </footer>
      )}
    </section>
  );
}

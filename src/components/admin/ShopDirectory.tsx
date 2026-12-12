import type { useAgencyDirectory } from '@/hooks/useAgencyDirectory';
import type { Business } from '@/types/business';
import type { ShopOps } from '@/types/console';
import { BUSINESS_CATEGORY_LABELS } from '@/types/business';

const filters = ['All', 'Pending setup', 'Live', 'Renewing soon'] as const;
export function ShopDirectory({
  shops,
  workflows,
  directory,
  onManage,
  onWorkflow,
  demos = false,
}: {
  shops: Business[];
  workflows: Map<string, ShopOps>;
  directory: ReturnType<typeof useAgencyDirectory>;
  demos?: boolean;
  onManage: (shop: Business) => void;
  onWorkflow: (id: string) => void;
}) {
  const { filter, setFilter, setPage, result } = directory;
  if (!result) return null;
  const { page: current, total } = result;
  return (
    <section className="su-panel su-directory">
      <header className="su-panel-head">
        <h3>{demos ? 'Demo storefronts' : 'Shops directory'}</h3>
        <span className="su-count">{total}</span>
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
            {shops.map((shop) => {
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
      {!total && <p className="su-empty">No shops match this view.</p>}
      {total > 10 && (
        <footer className="su-pager">
          <button disabled={!current} onClick={() => setPage(current - 1)}>
            Previous
          </button>
          <span>
            Page {current + 1} of {Math.ceil(total / 10)}
          </span>
          <button disabled={(current + 1) * 10 >= total} onClick={() => setPage(current + 1)}>
            Next
          </button>
        </footer>
      )}
    </section>
  );
}

import { DirectoryPager, ShopLookup } from './ShopLookup';
import { pagedTab } from './useAgencyDirectory';
import { useOperations, type AgencyTab } from './useOperations';
import { Billing } from './Billing';
import { WebsiteControls } from './WebsiteControls';
import { WorkflowEditor } from './WorkflowEditor';
import type { Business } from '@/types/business';
import { ShopDirectory } from './ShopDirectory';
import { Metric } from '@/shared/console/ConsoleLayout';
import { buttonClass } from '@/shared/console/adminUi';
import { formatINR } from '@/shared/lib/format';

export function AgencyOperations({
  tab,
  onManage,
  search,
}: {
  tab: AgencyTab;
  search: string;
  onManage: (shop: Business) => void;
}) {
  const ops = useOperations(tab,search);
  const {directory,view,shops,map,pending,dispatch,list,edit,chooseShop,revision,reload,real,message,data}=ops;
  if (directory.error)
    return (
      <p role="alert">
        Directory unavailable.{' '}
        <button className={buttonClass} onClick={() => reload((r) => r + 1)}>
          Retry
        </button>
      </p>
    );
  if (pagedTab(tab) && !view) return <p role="status">Loading shops…</p>;
  return (
    <div>
      {message && (
        <p role="status" className="su-panel">
          {message}
        </p>
      )}
      {!data ? (
        <button className={buttonClass} onClick={() => reload((r) => r + 1)}>
          Refresh operations
        </button>
      ) : (
        <>
          {tab === 'overview' && (
            <div className="su-metrics">
              <Metric
                name="Collections this year"
                value={formatINR(data.collectionsTotal)}
                detail="Recorded subscription receipts"
              />
              <Metric
                name="Live client shops"
                value={view?.live ?? real.filter((s) => s.is_active).length}
                detail="Demo shops excluded"
              />
              <Metric name="Setups pending" value={view?.pending ?? pending.length} />
              <Metric name="Standees in progress" value={view?.dispatch ?? dispatch.length} />
            </div>
          )}
          <div className={tab === 'overview' ? 'su-agency-grid' : undefined}>
            {['overview', 'shops', 'demos'].includes(tab) && (
              <ShopDirectory
                key={tab}
                shops={shops.filter((s) => view?.rows.includes(s.id))}
                directory={directory}
                demos={tab === 'demos'}
                workflows={map}
                onManage={onManage}
                onWorkflow={edit}
              />
            )}
            {['overview', 'setup', 'dispatch'].includes(tab) && (
              <section className="su-panel">
                <h3>{tab === 'dispatch' ? 'Standee fulfilment' : '24-hour setup queue'}</h3>
                {tab !== 'dispatch' && <p className="su-caption">Target: 24 hours from onboarding</p>}
                {!list.length && <p>No shops waiting here.</p>}
                {list.slice(0, tab === 'overview' ? 5 : list.length).map((s) => (
                  <div key={s.id} className="su-row">
                    <span>
                      <strong>{s.name}</strong>
                      <br />
                      {tab !== 'dispatch' && (
                        <small className="su-due">
                          Due{' '}
                          {new Date(Date.parse(s.created_at) + 86400000).toLocaleString('en-IN', {
                            day: 'numeric',
                            month: 'short',
                            hour: 'numeric',
                            minute: '2-digit',
                            timeZone: 'Asia/Kolkata',
                          })}{' '}
                          IST
                        </small>
                      )}
                      {s.city} · {map.get(s.id)?.plan ?? 'Plan unassigned'} ·{' '}
                      {tab === 'dispatch' ? map.get(s.id)?.dispatch : (map.get(s.id)?.setup ?? 'Pending')}
                    </span>
                    <button className={buttonClass} onClick={() => edit(s.id)}>
                      Update workflow
                    </button>
                  </div>
                ))}
                {tab !== 'overview' && <DirectoryPager directory={directory} />}
              </section>
            )}
          </div>
          {['setup', 'dispatch'].includes(tab) && <ShopLookup onChoose={chooseShop} revision={revision} />}
          <WorkflowEditor ops={{...ops,data}} onManage={onManage}/>
          {tab === 'billing' && <Billing {...ops} data={data}/>}
          {tab === 'settings' && <WebsiteControls {...ops} data={data}/>}
        </>
      )}
    </div>
  );
}

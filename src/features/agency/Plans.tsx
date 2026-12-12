import { buttonClass, fieldClass, primaryClass } from '@/shared/console/adminUi';
import type { ReadyOperations } from './useOperations';
import { formatINR } from '@/shared/lib/format';
import { publishPrices, savePrices } from '@/data/agency';
import { exportCollections } from './collectionExport';

export function Plans({data:{plans}, view, editPlan, planEdit, busy, setBusy, setMessage, save}:ReadyOperations){
  return (
    <>
      <div className="su-billing-actions">
        {' '}
        <button
          className={buttonClass}
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            try {
              await exportCollections();
            } catch {
              setMessage('Could not export collections. Retry.');
            } finally {
              setBusy(false);
            }
          }}
        >
          Export collections CSV
        </button>
        <button
          disabled={busy}
          className={primaryClass}
          onClick={() =>
            void save(
              publishPrices,
              'Current prices published to homepage.',
            )
          }
        >
          Publish prices to website
        </button>
      </div>
      <div className="su-plans">
        {plans.map((p) => (
          <section
            key={p.name}
            className={'su-panel su-plan ' + (p.name === 'Growth' ? 'su-plan-featured' : '')}
          >
            <h3>{p.name}</h3>
            <strong>{formatINR(p.annual)} / year</strong>
            <p>
              {formatINR(p.monthly)} / month · {p.standees} standees
            </p>
            <p className="su-plan-count">{view?.planCounts[p.name] ?? 0} live shops on this plan</p>
            <button className={buttonClass} onClick={() => editPlan(p.name)}>
              Edit {p.name}
            </button>
            {planEdit === p.name && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const f = new FormData(e.currentTarget);
                  void save(
                    () =>
                        savePrices(p.name, {
                          monthly: Number(f.get('monthly')),
                          annual: Number(f.get('annual')),
                          standees: Number(f.get('standees')),
                        }),
                    'Draft prices saved.',
                  );
                }}
              >
                {(['monthly', 'annual', 'standees'] as const).map((k) => (
                  <label key={k}>
                    {k}
                    <input
                      name={k}
                      className={fieldClass}
                      required
                      type="number"
                      min={k === 'standees' ? 0 : 1}
                      defaultValue={p[k]}
                    />
                  </label>
                ))}
                <button className={primaryClass} disabled={busy}>
                  Save draft
                </button>
              </form>
            )}
          </section>
        ))}
      </div>
    </>
  );
}

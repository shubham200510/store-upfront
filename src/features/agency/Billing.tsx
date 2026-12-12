import { buttonClass, fieldClass, primaryClass } from '@/shared/console/adminUi';
import type { ReadyOperations } from './useOperations';
import { formatINR } from '@/shared/lib/format';
import { DirectoryPager, ShopLookup } from './ShopLookup';
import { addCollection, markContacted } from '@/data/agency';
import { Plans } from './Plans';
import { WebsiteControls } from './WebsiteControls';

export function Billing(ops:ReadyOperations) {
  const {renewals,shops,edit,directory,busy,save,revision,data:{leads,ledger,names:ledgerShops}}=ops;
  return (
    <>
      <Plans {...ops}/>
      <div className="su-billing-grid">
        <div>
          <section className="su-panel">
            <h3>Renewals in the next 30 days</h3>
            {!renewals.length
              ? 'No upcoming renewals.'
              : renewals.map((o) => (
                  <div className="su-row" key={o.business_id}>
                    {shops.find((s) => s.id === o.business_id)?.name} · {o.plan} · {o.renewal}
                    <button className={buttonClass} onClick={() => edit(o.business_id)}>
                      Manage
                    </button>
                  </div>
                ))}
            <DirectoryPager directory={directory} />
          </section>
          <section className="su-panel">
            <h3>Website callback requests</h3>
            {!leads.length && <p>No pending requests.</p>}
            {leads.map((lead) => (
              <div key={lead.id} className="su-row">
                <span>
                  {lead.category} · <a href={'tel:+91' + lead.phone}>{lead.phone}</a>
                  <br />
                  <small>
                    {new Date(lead.created_at).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}{' '}
                    IST
                  </small>
                </span>
                <button
                  disabled={busy}
                  className={buttonClass}
                  onClick={() =>
                    void save(
                      () => markContacted(lead.id),
                      'Enquiry marked contacted.',
                    )
                  }
                >
                  Mark contacted
                </button>
              </div>
            ))}
          </section>
        </div>
        <aside><WebsiteControls {...ops}/></aside>
      </div>
      <form
        className="su-panel grid gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          void save(
            () => addCollection(String(f.get('shop')), Number(f.get('amount')), String(f.get('ref')).trim()),
            'Collection recorded.',
          );
        }}
      >
        <h3>Record a subscription collection</h3>
        <ShopLookup key={revision} revision={revision} />
        <label>
          Amount received (₹)
          <input className={fieldClass} name="amount" type="number" min=".01" step=".01" required />
        </label>
        <label>
          Payment reference
          <input className={fieldClass} name="ref" minLength={4} maxLength={80} required />
        </label>
        <button className={primaryClass} disabled={busy}>
          Record received payment
        </button>
      </form>
      <section className="su-panel">
        <h3>Collection history</h3>

        {ledger.slice(0, 25).map((c) => (
          <div key={c.id} className="su-row">
            {ledgerShops.find((s) => s.id === c.business_id)?.name ?? c.business_id} ·{' '}
            {formatINR(c.amount)} · {c.reference}
          </div>
        ))}
      </section>
    </>
  );
}

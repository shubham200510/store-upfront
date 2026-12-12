import { DirectoryPager, ShopLookup } from './ShopLookup';
import { pagedTab, useAgencyDirectory } from '@/features/agency/useAgencyDirectory';
import { useEffect, useRef, useState } from 'react';
import { supabase } from '@/data/supabase';
import type { ShopOps, ConsolePlan, Collection, PlatformPreferences } from '@/types/console';
import type { Business } from '@/types/business';
import { ShopDirectory } from './ShopDirectory';
import { Metric } from '@/shared/console/ConsoleLayout';
import { buttonClass, fieldClass, primaryClass } from '@/shared/console/adminUi';
import { formatINR } from '@/shared/lib/format';

export const demoShop = (id: string) => /^10000000-0000-4000-8000-0000000000(?:0[1-9]|1[0-5])$/.test(id);
export const adminTabs = [
  ['overview', 'Command overview'],
  ['setup', 'Setup queue'],
  ['shops', 'All shops'],
  ['dispatch', 'Standee dispatch'],
  ['billing', 'Plans & billing'],
  ['demos', 'Demo templates'],
  ['settings', 'Platform settings'],
] as const;
export type AgencyTab = (typeof adminTabs)[number][0];
const stages = ['Pending', 'In progress', 'Ready'],
  shipping = ['Not ordered', 'Design', 'Print ready', 'Shipped', 'Delivered'];
const emptyOps = (id: string): ShopOps => ({
  business_id: id,
  plan: null,
  renewal: null,
  setup: 'Pending',
  dispatch: 'Not ordered',
});
const today = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
function csv(collections: Collection[], shops: Pick<Business, 'id' | 'name'>[]) {
  const cell = (s: string) => '"' + (/^[=+@\-\t\r]/.test(s) ? "'" : '') + s.replaceAll('"', '""') + '"';
  const names = new Map(shops.map((s) => [s.id, s.name]));
  const rows = [
    ['Shop', 'Amount INR', 'Reference', 'Recorded at'],
    ...collections.map((c) => [
      names.get(c.business_id) ?? c.business_id,
      String(c.amount),
      c.reference,
      c.recorded_at,
    ]),
  ];
  const url = URL.createObjectURL(
    new Blob([rows.map((r) => r.map(cell).join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8' }),
  );
  const a = document.createElement('a');
  a.href = url;
  a.download = 'storeupfront-collections.csv';
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 3000);
}
async function allPages<T>(
  read: (start: number, end: number) => PromiseLike<{ data: T[] | null; error: unknown }>,
) {
  const rows: T[] = [];
  for (;;) {
    const { data, error } = await read(rows.length, rows.length + 499);
    if (error && typeof error === 'object' && 'code' in error && error.code === 'PGRST103' && rows.length)
      return rows;
    if (error || !data) throw Error('Could not load operations.');
    rows.push(...data);
    if (data.length < 500) return rows;
  }
}
export function AgencyOperations({
  tab,
  onManage,
  search,
}: {
  tab: AgencyTab;
  search: string;
  onManage: (shop: Business) => void;
}) {
  const [ledgerShops, setLedgerShops] = useState<Pick<Business, 'id' | 'name'>[]>([]),
    [plans, setPlans] = useState<ConsolePlan[]>([]),
    [ledger, setLedger] = useState<Collection[]>([]);
  const [leads, setLeads] = useState<
    { id: string; phone: string; category: string; created_at: string; contacted: boolean }[]
  >([]);
  const [collectionsTotal, setCollectionsTotal] = useState(0);
  const [prefs, setPrefs] = useState<PlatformPreferences>(),
    [ready, setReady] = useState(false),
    [revision, reload] = useState(0);
  const directory = useAgencyDirectory(tab, search, revision);
  const view = directory.result;
  const shops = view?.shops ?? [];
  const editorRef = useRef<HTMLFormElement>(null);
  const [message, setMessage] = useState(''),
    [busy, setBusy] = useState(false),
    [editing, setEditing] = useState<{ shop: Business; op: ShopOps }>(),
    [planEdit, editPlan] = useState<string>();
  useEffect(() => {
    let live = true;
    const db = supabase;
    if (!db) return;
    Promise.all([
      db.from('platform_plans').select('*').order('annual').throwOnError(),
      tab === 'billing'
        ? db
            .from('subscription_collections')
            .select('*')
            .order('recorded_at', { ascending: false })
            .order('id')
            .limit(25)
            .throwOnError()
        : Promise.resolve({ data: [] }),
      tab === 'overview'
        ? db.rpc('annual_subscription_collections').throwOnError()
        : Promise.resolve({ data: 0 }),
      tab === 'billing'
        ? db
            .from('website_enquiries')
            .select('*')
            .eq('contacted', false)
            .order('created_at')
            .limit(50)
            .throwOnError()
        : Promise.resolve({ data: [] }),
      db.from('platform_preferences').select('*').eq('id', true).single().throwOnError(),
    ])
      .then(async ([p, l, total, requests, g]) => {
        const names = l.data.length
          ? (
              await db
                .from('businesses')
                .select('id,name')
                .in(
                  'id',
                  l.data.map((row) => row.business_id),
                )
                .throwOnError()
            ).data
          : [];
        if (live) setLedgerShops(names);

        if (live) {
          setLeads(requests.data);
          setPlans(p.data);
          setLedger(l.data);
          setCollectionsTotal(total.data);
          setPrefs(g.data);
          setReady(true);
        }
      })
      .catch(() => {
        if (live) setMessage('Operations unavailable. Check the connection and migration.');
      });
    return () => {
      live = false;
    };
  }, [revision, tab]);
  useEffect(() => {
    if (editing) editorRef.current?.scrollIntoView({ block: 'nearest' });
  }, [editing]);
  async function save(action: () => PromiseLike<{ error: unknown }>, success: string) {
    if (busy) return;
    setBusy(true);
    setMessage('');
    try {
      const { error } = await action();
      if (error) throw error;
      setMessage(success);
      edit(undefined);
      editPlan(undefined);
      reload((r) => r + 1);
    } catch {
      setMessage('Could not save. Check values, duplicate references and agency access.');
    } finally {
      setBusy(false);
    }
  }
  const real = shops.filter((b) => !demoShop(b.id)),
    map = new Map((view?.ops ?? []).map((o) => [o.business_id, o]));
  const pending = real
      .filter((b) => map.get(b.id)?.setup !== 'Ready')
      .sort((a, b) => a.created_at.localeCompare(b.created_at)),
    dispatch = real.filter((b) =>
      ['Design', 'Print ready', 'Shipped'].includes(map.get(b.id)?.dispatch ?? ''),
    );
  const list =
    tab === 'overview' && view
      ? pending.filter((b) => view.queue.includes(b.id))
      : tab === 'dispatch'
        ? dispatch
        : pending;
  const edited = editing?.shop,
    record = editing?.op;
  function chooseShop(shop: Business, op?: ShopOps) {
    setEditing({ shop, op: op ?? emptyOps(shop.id) });
  }
  function edit(id?: string) {
    const shop = real.find((s) => s.id === id);
    if (shop) chooseShop(shop, map.get(shop.id));
    else setEditing(undefined);
  }
  const renewals = (view?.ops ?? [])
    .filter(
      (o) =>
        !demoShop(o.business_id) &&
        o.renewal &&
        o.renewal >= today() &&
        Date.parse(o.renewal) - Date.parse(today()) <= 30 * 86400000,
    )
    .sort((a, b) => a.renewal!.localeCompare(b.renewal!));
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
  const websiteControls = prefs && (
    <form
      className="su-panel grid gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        void save(
          () =>
            supabase!
              .from('platform_preferences')
              .update({
                yearly_default: f.has('annual'),
                show_demos: f.has('demos'),
                support_email: String(f.get('email')).trim() || null,
              })
              .eq('id', true),
          'Website preferences saved.',
        );
      }}
    >
      <h3>Website controls</h3>
      <label>
        <input type="checkbox" name="annual" defaultChecked={prefs.yearly_default} /> Show yearly pricing
        first
      </label>
      <label>
        <input type="checkbox" name="demos" defaultChecked={prefs.show_demos} /> Show homepage demo gallery
      </label>
      <label>
        Public support email
        <input type="email" name="email" className={fieldClass} defaultValue={prefs.support_email ?? ''} />
      </label>
      <button className={primaryClass} disabled={busy}>
        Save website controls
      </button>
    </form>
  );
  return (
    <div>
      {message && (
        <p role="status" className="su-panel">
          {message}
        </p>
      )}
      {!ready ? (
        <button className={buttonClass} onClick={() => reload((r) => r + 1)}>
          Refresh operations
        </button>
      ) : (
        <>
          {tab === 'overview' && (
            <div className="su-metrics">
              <Metric
                name="Collections this year"
                value={formatINR(collectionsTotal)}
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
          {edited && record && (
            <form
              ref={editorRef}
              key={edited.id}
              className="su-panel grid gap-3"
              onSubmit={(e) => {
                e.preventDefault();
                const f = new FormData(e.currentTarget);
                void save(
                  () =>
                    supabase!.from('shop_operations').upsert({
                      business_id: edited.id,
                      setup: String(f.get('setup')),
                      dispatch: String(f.get('dispatch')),
                      plan: String(f.get('plan')) || null,
                      renewal: String(f.get('renewal')) || null,
                    }),
                  'Shop workflow saved.',
                );
              }}
            >
              <h3>{edited.name}</h3>
              {(
                [
                  ['setup', stages, record.setup],
                  ['dispatch', shipping, record.dispatch],
                  ['plan', ['', ...plans.map((p) => p.name)], record.plan ?? ''],
                ] as const
              ).map(([key, values, initial]) => (
                <label key={key}>
                  {key}
                  <select className={fieldClass} name={key} defaultValue={initial}>
                    {values.map((v) => (
                      <option key={v} value={v}>
                        {v || 'Unassigned'}
                      </option>
                    ))}
                  </select>
                </label>
              ))}
              <label>
                Renewal date
                <input
                  type="date"
                  className={fieldClass}
                  name="renewal"
                  defaultValue={record.renewal ?? ''}
                />
              </label>
              <button disabled={busy} className={primaryClass}>
                Save workflow
              </button>
              <button type="button" className={buttonClass} onClick={() => onManage(edited)}>
                Manage storefront
              </button>
              <button type="button" className="su-text" onClick={() => edit(undefined)}>
                Close workflow
              </button>
            </form>
          )}
          {tab === 'billing' && (
            <>
              <div className="su-billing-actions">
                {' '}
                <button
                  className={buttonClass}
                  disabled={busy}
                  onClick={async () => {
                    setBusy(true);
                    try {
                      const history = await allPages((a, b) =>
                        supabase!
                          .from('subscription_collections')
                          .select('*')
                          .order('recorded_at', { ascending: false })
                          .order('id')
                          .range(a, b),
                      );
                      const names = await allPages((a, b) =>
                        supabase!.from('businesses').select('id,name').order('id').range(a, b),
                      );
                      csv(history, names);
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
                      () => supabase!.rpc('publish_plan_prices'),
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
                              supabase!
                                .from('platform_plans')
                                .update({
                                  monthly: Number(f.get('monthly')),
                                  annual: Number(f.get('annual')),
                                  standees: Number(f.get('standees')),
                                })
                                .eq('name', p.name),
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
                              () =>
                                supabase!
                                  .from('website_enquiries')
                                  .update({ contacted: true })
                                  .eq('id', lead.id),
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
                <aside>{websiteControls}</aside>
              </div>
              <form
                className="su-panel grid gap-2"
                onSubmit={(e) => {
                  e.preventDefault();
                  const f = new FormData(e.currentTarget);
                  void save(
                    () =>
                      supabase!.from('subscription_collections').insert({
                        business_id: String(f.get('shop')),
                        amount: Number(f.get('amount')),
                        reference: String(f.get('ref')).trim(),
                      }),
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
          )}

          {tab === 'settings' && websiteControls}
        </>
      )}
    </div>
  );
}

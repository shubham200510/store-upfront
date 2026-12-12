import {useStockDrafts} from '@/features/owner/useStockDrafts';
import { QueueDesk } from '@/features/queue/QueueDesk';
import { supportsQueue } from '@/features/queue/queue';
import { Fragment, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AdminShell } from '@/shared/console/AdminShell';
import { StoreActivationCard } from '@/features/owner/StoreActivationCard';
import { useAuth } from '@/features/auth/AuthContext';
import { AnalyticsSummaryCards } from '@/features/owner/AnalyticsSummaryCards';
import { BusinessSettingsForm } from '@/features/shops/BusinessSettingsForm';
import { CatalogEditor } from '@/features/catalog/CatalogEditor';
import { CopyLinkButton, QrStandeeModal } from '@/features/qr/QrStandeeModal';
import { buttonClass, errorText, fieldClass, primaryClass } from '@/shared/console/adminUi';
import { useAdminWorkspace } from '@/features/shops/useAdminWorkspace';
import { OrdersPanel } from '@/features/orders/OrdersPanel';
import { OwnerDesk } from '@/features/owner/OwnerDesk';
import { StatusPoster } from '@/features/posters/StatusPoster';
import { CareDesk } from '@/features/customers/CareDesk';
import { ConsoleLayout } from '@/shared/console/ConsoleLayout';
import { authClient } from '@/features/auth/clientAuth';
import { getStorefrontUrl } from '@/features/qr/qr';
import type { Business } from '@/types/business';

const ownerTabs = [
  ['overview','Overview'],
  ['queue', 'Live tokens'],
  ['orders', 'Live orders'],
  ['catalog', 'Photo menu'],
  ['customers','Customers CRM'],
  ['poster','Status posters'],
  ['settings', 'Settings'],
  ['stats', '30-Day Stats'],
  ['share', 'QR & Share'],
] as const;

function OwnerWorkspace({ business }: { business: Business }) {
  const [tab, setTab] = useState<(typeof ownerTabs)[number][0]>('overview');
  const [switching,setSwitching]=useState(false),[notice,setNotice]=useState('');
  const [showStandee, setShowStandee] = useState(false);
  const { workspace, error, loading, updateWorkspace } = useAdminWorkspace(business.id);
  const stock=useStockDrafts(business.id,updateWorkspace);
  const enabled = supportsQueue(business.category);
  const storefront = getStorefrontUrl(business.slug);

  return (
    <ConsoleLayout label={workspace?.business.name??business.name} subtitle="Shop owner" tabs={ownerTabs.filter(([k])=>k!=='queue'||enabled)} active={tab} onSelect={setTab}>
      <header className="su-header"><h2>{ownerTabs.find(t=>t[0]===tab)?.[1]}</h2><div className="flex flex-wrap gap-2">
        {tab!=='queue' && <button className="su-open" aria-pressed={workspace?.business.accepting_orders!==false} disabled={!workspace||switching} onClick={async()=>{
          if(!workspace)return;setSwitching(true);setNotice('');
          const {data,error}=await authClient().from('businesses').update({accepting_orders:workspace.business.accepting_orders===false})
            .eq('id',business.id).select().single();if(error)setNotice('Could not update order availability.');
          else updateWorkspace(w=>({...w,business:data}));setSwitching(false);
        }}>{workspace?.business.accepting_orders===false?'Orders paused · resume':'Orders open · pause'}</button>}
        <Link className={buttonClass} to={getStorefrontUrl(business.slug,'')}>View live storefront ↗</Link>
      </div></header>{notice && <p role="alert">{notice}</p>}

      {(!stock.online||stock.changes.length>0||stock.message)&&<div role="status" className="mb-3 rounded-lg bg-amber-100 p-3 text-sm">
        {!stock.online?'Offline · Quick stock edits will sync when you reconnect. Keep this dashboard open. Orders and totals may be stale. ':stock.message}
        {stock.changes.length>0&&<> {stock.changes.length} pending.
          {stock.online&&<button className="underline" disabled={stock.syncing} onClick={()=>void stock.send()}>{stock.syncing?'Syncing…':'Retry sync'}</button>}</>}
      </div>}
      {tab === 'share' ? (
        <section className="space-y-3 rounded-md border border-stone-300 bg-[#FFFCF7] p-4">
          <h2 className="font-serif text-2xl font-semibold">QR &amp; Share</h2>
          <p className="break-all text-sm text-stone-700">{storefront}</p>
          <div className="flex flex-wrap gap-2">
            <button type="button" className={primaryClass} onClick={() => setShowStandee(true)}>QR Standee</button>
            <CopyLinkButton value={storefront} label="Copy Storefront Link" />
            <Link to={getStorefrontUrl(business.slug, '')} className={buttonClass}>Open Live Site</Link>
          </div>
        </section>
      ) : (
        <>
          {loading && <p role="status">Loading workspace…</p>}
          {error && <p role="alert" className="text-sm text-red-800">{error}</p>}
          {workspace && tab==='overview' && <OwnerDesk stock={stock} workspace={workspace} onChange={updateWorkspace}/>}
          {enabled && tab==='queue' && <QueueDesk shop={business.id}/>}
          {tab==='customers' && workspace && <CareDesk workspace={workspace}/>}
          {workspace && tab==='poster' && <StatusPoster key={business.id} workspace={workspace}/>}
          {tab === 'orders' && <OrdersPanel businessId={business.id} />}
          {workspace && tab === 'catalog' && <CatalogEditor workspace={workspace} onChange={updateWorkspace} />}
          {workspace && tab === 'settings' && (
            <BusinessSettingsForm key={workspace.business.id} business={workspace.business}
              onSaved={(saved) => updateWorkspace((previous) => ({ ...previous, business: saved }))} />
          )}
          {workspace && tab === 'stats' && <AnalyticsSummaryCards summary={workspace.analyticsSummary} />}
        </>
      )}
      {showStandee && <QrStandeeModal business={workspace?.business ?? business} isOpen onClose={() => setShowStandee(false)} />}
    </ConsoleLayout>
  );
}

function OwnerDashboard({ userId }: { userId: string }) {
  const { setupError, retryAccount } = useAuth();
  const [businesses, setBusinesses] = useState<Business[]>();
  const [selectedId, setSelectedId] = useState<string>();
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let current = true;

    async function loadBusinesses() {
      try {
        const { data, error } = await authClient().from('businesses').select('*')
          .eq('owner_user_id', userId).order('name').order('id');
        if (error) throw error;
        if (current) setBusinesses(data);
      } catch (failure) {
        if (current) setError(errorText(failure));
      }
    }

    void loadBusinesses();
    return () => { current = false; };
  }, [userId, attempt]);

  const business = businesses?.find((row) => row.id === selectedId) ?? businesses?.[0];

  const Wrapper=business?Fragment:AdminShell;
  return (
    <Wrapper><main>
      <h1 className={business?'sr-only':'px-6 py-6 text-3xl font-semibold'}>Manage your business</h1>
      {businesses && businesses.length > 1 && business && (
        <label className="grid max-w-sm gap-1 text-sm font-semibold">
          Storefront
          <select value={business.id} onChange={(event) => setSelectedId(event.target.value)} className={fieldClass}>
            {businesses.map((row) => <option key={row.id} value={row.id}>{row.name}</option>)}
          </select>
        </label>
      )}
      {setupError && (
        <div className="flex flex-wrap items-center gap-2 rounded-lg border border-stone-300 bg-white p-3">
          <p role="alert" className="text-sm text-stone-700">{setupError}</p>
          <button type="button" className={buttonClass} onClick={retryAccount}>Retry account setup</button>
        </div>
      )}
      {error && (
        <div className="flex flex-wrap items-center gap-2">
          <p role="alert" className="text-sm text-red-800">{error}</p>
          <button type="button" className={buttonClass} onClick={() => { setError(''); setAttempt(value => value + 1); }}>Retry</button>
        </div>
      )}
      {!businesses && !error && <p role="status">Loading your business…</p>}
      {!setupError && businesses?.length === 0 && <StoreActivationCard />}
      {business && <OwnerWorkspace key={business.id} business={business} />}
    </main></Wrapper>
  );
}

export default function ClientAdminPage() {
  const { user } = useAuth();
  return user ? <OwnerDashboard key={user.id} userId={user.id} /> : null;
}

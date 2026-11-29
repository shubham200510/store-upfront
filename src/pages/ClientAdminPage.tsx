import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AdminAuthGate } from '@/components/admin/AdminAuthGate';
import { AnalyticsSummaryCards } from '@/components/admin/AnalyticsSummaryCards';
import { CatalogEditor } from '@/components/admin/CatalogEditor';
import { CopyLinkButton, QrStandeeModal } from '@/components/admin/QrStandeeModal';
import { buttonClass, errorText, fieldClass, primaryClass } from '@/components/admin/adminUi';
import { useAdminWorkspace } from '@/hooks/useAdminWorkspace';
import { fetchAllBusinesses, fetchOwnerBusiness } from '@/lib/adminApi';
import { getStorefrontUrl } from '@/lib/qr';
import type { Business } from '@/types/business';

const demoSlugs = ['roast-house-cafe', 'velvet-studio-salon'];
const ownerTabs = [
  ['catalog', 'Catalog & Offers'],
  ['stats', '30-Day Stats'],
  ['share', 'QR & Share'],
] as const;

function OwnerWorkspace({ business }: { business: Business }) {
  const [tab, setTab] = useState<(typeof ownerTabs)[number][0]>('catalog');
  const [showStandee, setShowStandee] = useState(false);
  const { workspace, error, loading, updateWorkspace } = useAdminWorkspace(business.id);
  const storefront = getStorefrontUrl(business.slug);

  return (
    <div className="space-y-5">
      <div className="border-b border-stone-300 pb-3">
        <h2 className="break-words font-serif text-3xl font-semibold">{business.name}</h2>
        <p className="mt-1 text-sm text-stone-700">
          <span className={business.is_active ? 'font-semibold text-emerald-900' : 'font-semibold'}>{business.is_active ? 'Active' : 'Inactive'}</span>
          {business.city ? ` · ${business.city}` : ''}
        </p>
      </div>
      <div role="group" aria-label="Owner panel views" className="grid grid-cols-3 gap-1.5">
        {ownerTabs.map(([id, label]) => (
          <button key={id} type="button" aria-pressed={tab === id} onClick={() => setTab(id)}
            className={`${buttonClass} px-2 aria-pressed:border-stone-900 aria-pressed:bg-stone-900 aria-pressed:text-white`}>{label}</button>
        ))}
      </div>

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
          {workspace && (tab === 'catalog'
            ? <CatalogEditor workspace={workspace} onChange={updateWorkspace} />
            : <AnalyticsSummaryCards summary={workspace.analyticsSummary} />)}
        </>
      )}
      {showStandee && <QrStandeeModal business={workspace?.business ?? business} isOpen onClose={() => setShowStandee(false)} />}
    </div>
  );
}

function OwnerDashboard({ userId, demo }: { userId?: string; demo: boolean }) {
  const [businesses, setBusinesses] = useState<Business[]>();
  const [selectedId, setSelectedId] = useState<string>();
  const [error, setError] = useState('');

  useEffect(() => {
    let current = true;
    const request = demo
      ? fetchAllBusinesses().then((rows) => rows.filter((row) => demoSlugs.includes(row.slug)))
      : userId
        ? fetchOwnerBusiness(userId).then((business) => business ? [business] : [])
        : Promise.resolve([]);

    void request.then(
      (rows) => { if (current) setBusinesses(rows); },
      (failure: unknown) => { if (current) setError(errorText(failure)); },
    );
    return () => { current = false; };
  }, [demo, userId]);

  const business = businesses?.find((row) => row.id === selectedId) ?? businesses?.[0];

  return (
    <main className="mx-auto max-w-3xl space-y-5 px-4 py-7 sm:px-7 sm:py-10">
      <h1 className="font-serif text-3xl font-semibold tracking-tight">Manage your business</h1>
      {demo && business && (
        <label className="grid max-w-sm gap-1 text-sm font-semibold">
          Demo business
          <select value={business.id} onChange={(event) => setSelectedId(event.target.value)} className={fieldClass}>
            {businesses?.map((row) => <option key={row.id} value={row.id}>{row.name}</option>)}
          </select>
        </label>
      )}
      {error && <p role="alert" className="text-sm text-red-800">{error}</p>}
      {!businesses && !error && <p role="status">Loading your business…</p>}
      {businesses?.length === 0 && <p className="text-sm text-stone-700">No storefront is assigned to this account. Contact the agency to link your business.</p>}
      {business && <OwnerWorkspace key={business.id} business={business} />}
    </main>
  );
}

export default function ClientAdminPage() {
  return (
    <AdminAuthGate>
      {({ user, isDemoMode }) => <OwnerDashboard userId={user?.id} demo={isDemoMode} />}
    </AdminAuthGate>
  );
}

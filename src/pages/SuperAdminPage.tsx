import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AdminShell } from '@/components/admin/AdminShell';
import { ConsoleLayout } from '@/components/admin/ConsoleLayout';
import { AgencyOperations,adminTabs,demoShop } from '@/components/admin/AgencyOperations';
import type { AgencyTab } from '@/components/admin/AgencyOperations';
import { OwnerInvitationPanel } from '@/components/admin/OwnerInvitationPanel';
import { AnalyticsSummaryCards } from '@/components/admin/AnalyticsSummaryCards';
import { BusinessFormModal } from '@/components/admin/BusinessFormModal';
import { CatalogEditor } from '@/components/admin/CatalogEditor';
import { QrStandeeModal } from '@/components/admin/QrStandeeModal';
import { buttonClass, errorText, fieldClass, primaryClass, saveRow } from '@/components/admin/adminUi';
import { useAdminWorkspace } from '@/hooks/useAdminWorkspace';
import { fetchAllBusinesses, toggleBusinessActive } from '@/lib/adminApi';
import { getStorefrontUrl } from '@/lib/qr';
import { BUSINESS_CATEGORIES, BUSINESS_CATEGORY_LABELS } from '@/types/business';
import type { Business, BusinessCategory } from '@/types/business';

function AgencyDashboard() {
  const [tab,setTab]=useState<AgencyTab>('overview');
  const [businesses, setBusinesses] = useState<Business[]>();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<BusinessCategory | ''>('');
  const [selected, setSelected] = useState<Business>();
  const [qrBusiness, setQrBusiness] = useState<Business>();
  const [form, setForm] = useState<'new' | Business>();
  const [busyId, setBusyId] = useState<string>();
  const [error, setError] = useState('');
  const { workspace, error: workspaceError, loading, updateWorkspace } = useAdminWorkspace(selected?.id);

  useEffect(() => {
    let current = true;
    void fetchAllBusinesses().then(
      (rows) => { if (current) setBusinesses(rows); },
      (failure: unknown) => { if (current) setError(errorText(failure)); },
    );
    return () => { current = false; };
  }, []);

  function saveBusiness(business: Business) {
    setBusinesses((rows) => saveRow(rows ?? [], business).sort((left, right) => left.name.localeCompare(right.name)));
    setForm(undefined);
  }

  async function toggle(business: Business) {
    setBusyId(business.id);
    setError('');
    try {
      saveBusiness(await toggleBusinessActive(business.id, !business.is_active));
    } catch (failure) {
      setError(errorText(failure));
    } finally {
      setBusyId(undefined);
    }
  }

  const filter = query.trim().toLowerCase();
  const visible = (businesses ?? []).filter((business) => (
    (!category || business.category === category)
    && (tab==='demos'?demoShop(business.id):!demoShop(business.id))
    && [business.name, business.slug, business.city,business.phone,business.whatsapp_number].some((value) => value?.toLowerCase().includes(filter))
  ));

  return (
    <ConsoleLayout label="StoreUpfront HQ" subtitle="Super admin" tabs={adminTabs} active={tab} onSelect={t=>{setSelected(undefined);setTab(t);}}>
    <main className="space-y-5">
      {selected ? (
        <>
          <button type="button" className={buttonClass} onClick={() => setSelected(undefined)}>Back to Businesses</button>
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-300 pb-4">
            <h1 className="break-words font-serif text-3xl font-semibold">{selected.name}</h1>
            <button type="button" className={buttonClass} onClick={() => setQrBusiness(workspace?.business ?? selected)}>QR Standee</button>
          </div>
          <OwnerInvitationPanel key={selected.id} business={workspace?.business ?? selected} />
          {loading && <p role="status">Loading workspace…</p>}
          {workspaceError && <p role="alert" className="text-red-800">{workspaceError}</p>}
          {workspace && (
            <div className="space-y-7">
              <AnalyticsSummaryCards summary={workspace.analyticsSummary} />
              <CatalogEditor key={workspace.business.id} workspace={workspace} onChange={updateWorkspace} />
            </div>
          )}
        </>
      ) : (
        <>
          <div className="flex flex-wrap items-end justify-between gap-3 border-b border-stone-300 pb-5">
            <div>
              <h1 className="text-3xl font-semibold tracking-tight">{adminTabs.find(t=>t[0]===tab)?.[1]}</h1>
            </div>
            <button type="button" className={primaryClass} disabled={!businesses} onClick={() => setForm('new')}>Onboard new shop</button>
          </div>
          {businesses && <AgencyOperations key={tab} shops={businesses} tab={tab} onManage={setSelected}/>}
          {['overview','shops','demos'].includes(tab) && <><div className="grid gap-3 sm:grid-cols-[2fr_1fr]">
            <label className="grid gap-1 text-sm font-semibold">
              Search businesses
              <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} className={fieldClass} />
            </label>
            <label className="grid gap-1 text-sm font-semibold">
              Category filter
              <select value={category} onChange={(event) => {
                const value = event.target.value;
                setCategory(BUSINESS_CATEGORIES.find((entry) => entry === value) ?? '');
              }} className={fieldClass}>
                <option value="">All categories</option>
                {BUSINESS_CATEGORIES.map((value) => <option key={value} value={value}>{BUSINESS_CATEGORY_LABELS[value]}</option>)}
              </select>
            </label>
          </div>
          {!businesses && !error && <p role="status">Loading businesses…</p>}
          {businesses && visible.length === 0 && <p className="text-sm text-stone-700">No matching businesses.</p>}
          <ul aria-label="Businesses" className="divide-y divide-stone-300 border-y border-stone-300 bg-[#FFFCF7]">
            {visible.map((business) => (
              <li key={business.id} className="grid gap-3 px-4 py-4 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
                <div className="min-w-0">
                  <h2 className="break-words font-serif text-xl font-semibold">{business.name}</h2>
                  <p className="break-words text-sm text-stone-700">{BUSINESS_CATEGORY_LABELS[business.category]}{business.city ? ` · ${business.city}` : ''}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button type="button" disabled={Boolean(busyId)} className={`${buttonClass} ${business.is_active ? 'text-emerald-900' : 'text-stone-700'}`}
                    aria-label={`${business.name}: ${business.is_active ? 'Active' : 'Inactive'}`}
                    onClick={() => void toggle(business)}>{business.is_active ? 'Active' : 'Inactive'}</button>
                  <Link className={buttonClass} to={getStorefrontUrl(business.slug, '')}>Open Live Site</Link>
                  <button type="button" className={buttonClass} onClick={() => setQrBusiness(business)}>QR Standee</button>
                  <button type="button" className={buttonClass} onClick={() => setForm(business)}>Edit Details</button>
                  <button type="button" className={buttonClass} onClick={() => {
                    setSelected(business);
                    window.scrollTo({ top: 0, behavior: 'instant' });
                  }}>Manage Catalog &amp; Stats</button>
                </div>
              </li>
            ))}
          </ul></>}
          {error && <p role="alert" className="text-sm text-red-800">{error}</p>}
        </>
      )}
      {form && (
        <BusinessFormModal business={form === 'new' ? undefined : form} onClose={() => setForm(undefined)} onSaved={saveBusiness} />
      )}
      {qrBusiness && <QrStandeeModal business={qrBusiness} isOpen onClose={() => setQrBusiness(undefined)} />}
    </main></ConsoleLayout>
  );
}

export default function SuperAdminPage() {
  return <AdminShell><AgencyDashboard /></AdminShell>;
}

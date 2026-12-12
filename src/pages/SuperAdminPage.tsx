import { ThemeStudio } from '@/features/shops/ThemeStudio';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ConsoleLayout } from '@/shared/console/ConsoleLayout';
import { AgencyOperations } from '@/features/agency/AgencyOperations';
import { adminTabs } from '@/features/agency/useOperations';
import type { AgencyTab } from '@/features/agency/useOperations';
import { OwnerInvitationPanel } from '@/features/agency/OwnerInvitationPanel';
import { AnalyticsSummaryCards } from '@/features/owner/AnalyticsSummaryCards';
import { BusinessFormModal } from '@/features/agency/BusinessFormModal';
import { CatalogEditor } from '@/features/catalog/CatalogEditor';
import { QrStandeeModal } from '@/features/qr/QrStandeeModal';
import { buttonClass, errorText } from '@/shared/console/adminUi';
import { useAdminWorkspace } from '@/features/shops/useAdminWorkspace';
import { toggleBusinessActive } from '@/data/shops';
import { getStorefrontUrl } from '@/shared/lib/qr';
import type { Business } from '@/types/business';

function AgencyDashboard() {
  const [tab, setTab] = useState<AgencyTab>('overview');
  const [generation, refresh] = useState(0);
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<Business>();
  const [qrBusiness, setQrBusiness] = useState<Business>();
  const [form, setForm] = useState<'new' | Business>();
  const [busyId, setBusyId] = useState<string>();
  const [error, setError] = useState('');
  const { workspace, error: workspaceError, loading, updateWorkspace } = useAdminWorkspace(selected?.id);

  function saveBusiness(business: Business) {
    refresh((n) => n + 1);
    if (selected?.id === business.id) updateWorkspace((w) => ({ ...w, business }));
    setSelected((current) => (current?.id === business.id ? business : current));
    setForm(undefined);
  }

  async function toggle(business: Business) {
    setBusyId(business.id);
    setError('');
    try {
      const updated = await toggleBusinessActive(business.id, !business.is_active);
      saveBusiness(updated);
    } catch (failure) {
      setError(errorText(failure));
    } finally {
      setBusyId(undefined);
    }
  }

  return (
    <ConsoleLayout
      label="StoreUpfront HQ"
      subtitle="Super admin"
      tabs={adminTabs}
      active={tab}
      onSelect={(t) => {
        setSelected(undefined);
        setQuery('');
        setTab(t);
      }}
    >
      <main className="space-y-5">
        {selected ? (
          <>
            <button type="button" className={buttonClass} onClick={() => setSelected(undefined)}>
              Back to Businesses
            </button>
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-300 pb-4">
              <h1 className="break-words font-serif text-3xl font-semibold">{selected.name}</h1>
              <button
                type="button"
                className={buttonClass}
                onClick={() => setQrBusiness(workspace?.business ?? selected)}
              >
                QR Standee
              </button>
            </div>
            <div className="su-actions">
              <Link className="su-action" to={getStorefrontUrl(selected.slug, '')}>
                Open storefront ↗
              </Link>
              <button className="su-action" onClick={() => setForm(selected)}>
                Edit shop details
              </button>
              <button className="su-action" disabled={Boolean(busyId)} onClick={() => void toggle(selected)}>
                {selected.is_active ? 'Take shop offline' : 'Publish shop'}
              </button>
            </div>
            {workspace && <ThemeStudio key={selected.id} workspace={workspace} />}
            <OwnerInvitationPanel key={selected.id} business={workspace?.business ?? selected} />
            {loading && <p role="status">Loading workspace…</p>}
            {workspaceError && (
              <p role="alert" className="text-red-800">
                {workspaceError}
              </p>
            )}
            {workspace && (
              <div className="space-y-7">
                <AnalyticsSummaryCards summary={workspace.analyticsSummary} />
                <CatalogEditor key={workspace.business.id} workspace={workspace} onChange={updateWorkspace} />
              </div>
            )}
          </>
        ) : (
          <>
            <header className="su-header">
              <h1>{adminTabs.find((t) => t[0] === tab)?.[1]}</h1>
              <div className="su-actions">
                {['overview', 'shops', 'demos', 'dispatch', 'setup', 'billing'].includes(tab) && (
                  <input
                    aria-label="Search businesses"
                    placeholder={
                      tab === 'billing' ? 'Search upcoming renewals' : 'Search shop, city, phone or category'
                    }
                    type="search"
                    className="su-search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                  />
                )}
                <button className="su-primary" onClick={() => setForm('new')}>
                  + Onboard new shop
                </button>
              </div>
            </header>
            <AgencyOperations
              key={tab + generation}
              search={query}
              tab={tab}
              onManage={(shop) => {
                setSelected(shop);
                window.scrollTo(0, 0);
              }}
            />
          </>
        )}
        {error && <p role="alert">{error}</p>}
        {form && (
          <BusinessFormModal
            business={form === 'new' ? undefined : form}
            onClose={() => setForm(undefined)}
            onSaved={saveBusiness}
          />
        )}
        {qrBusiness && (
          <QrStandeeModal business={qrBusiness} isOpen onClose={() => setQrBusiness(undefined)} />
        )}
      </main>
    </ConsoleLayout>
  );
}

export default function SuperAdminPage() {
  return <AgencyDashboard />;
}

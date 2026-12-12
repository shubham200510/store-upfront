import { StorePolicyFooter } from '@/components/legal/PolicyLinks';
import { RecoveredPayment } from '@/components/shared/PaymentStatus';
import { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useBusiness } from '@/hooks/useBusiness';
import { useCart } from '@/hooks/useCart';
import { usePageSeo } from '@/hooks/usePageSeo';
import { getStorefrontSeo } from '@/lib/pageSeo';
import type { PageSeo } from '@/lib/pageSeo';
import TemplateRouter from '@/templates/TemplateRouter';
import type { BusinessStorefrontData } from '@/types/business';
import type { TrackEventFn } from '@/types/template';

const missingStorefrontSeo: PageSeo = {
  title: 'Storefront not found | storeupfront.com',
  description: 'This storeupfront.com storefront could not be found.',
  robots: 'noindex, follow',
};

const unavailableStorefrontSeo: PageSeo = {
  title: 'Storefront unavailable | storeupfront.com',
  description: 'This storeupfront.com storefront is temporarily unavailable.',
};

function Storefront({ data, onTrackEvent }: { data: BusinessStorefrontData; onTrackEvent: TrackEventFn }) {
  const cart = useCart();
  const seo = useMemo(() => getStorefrontSeo(data.business), [data.business]);
  usePageSeo(seo);

  return <><RecoveredPayment shop={data.business.id}/><TemplateRouter data={data} cart={cart} onTrackEvent={onTrackEvent} /><StorePolicyFooter business={data.business}/></>;
}

export default function StorefrontPage() {
  const { slug } = useParams();
  const { data, status, errorMessage, trackEvent } = useBusiness(slug);
  usePageSeo(status === 'not_found' ? missingStorefrontSeo : status === 'error' ? unavailableStorefrontSeo : undefined);

  if (status === 'ready') {
    return <Storefront key={data.business.id} data={data} onTrackEvent={trackEvent} />;
  }

  if (status === 'loading') {
    return <main role="status" className="mx-auto max-w-2xl px-6 py-12">Loading storefront…</main>;
  }

  return (
    <main className="mx-auto max-w-2xl space-y-4 px-6 py-12">
      <h1 className="text-2xl font-semibold">
        {status === 'not_found' ? '404 — Storefront not found' : 'Storefront unavailable'}
      </h1>
      {errorMessage && <><p role="alert">{errorMessage}</p><button className="underline" onClick={() => window.location.reload()}>Retry</button></>}
      <Link className="inline-block underline underline-offset-4" to="/">Back to home</Link>
    </main>
  );
}

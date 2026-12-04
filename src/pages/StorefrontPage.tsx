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
  title: 'Storefront not found | StoreUpfront',
  description: 'This StoreUpfront storefront could not be found.',
  robots: 'noindex, follow',
};

const unavailableStorefrontSeo: PageSeo = {
  title: 'Storefront unavailable | StoreUpfront',
  description: 'This StoreUpfront storefront is temporarily unavailable.',
};

function Storefront({ data, onTrackEvent, refresh, errorMessage }: {
  data: BusinessStorefrontData;
  onTrackEvent: TrackEventFn;
  refresh(): void;
  errorMessage: string | null;
}) {
  const cart = useCart(data);
  const seo = useMemo(() => getStorefrontSeo(data.business), [data.business]);
  usePageSeo(seo);

  return (
    <>
      {errorMessage && <p role="status" className="bg-amber-50 px-4 py-2 text-center text-sm text-stone-900">{errorMessage}{' '}
        <button type="button" className="underline" onClick={refresh}>Retry</button>
      </p>}
      <TemplateRouter data={data} cart={{ ...cart, refreshCatalog: refresh, catalogUnavailable: Boolean(errorMessage) }} onTrackEvent={onTrackEvent} />
    </>
  );
}

export default function StorefrontPage() {
  const { slug } = useParams();
  const { data, status, errorMessage, refresh, trackEvent } = useBusiness(slug);
  usePageSeo(status === 'not_found' ? missingStorefrontSeo : status === 'error' ? unavailableStorefrontSeo : undefined);

  if (status === 'ready') {
    return <Storefront key={data.business.id} data={data} onTrackEvent={trackEvent} refresh={refresh} errorMessage={errorMessage} />;
  }

  if (status === 'loading') {
    return <main role="status" className="mx-auto max-w-2xl px-6 py-12">Loading storefront…</main>;
  }

  return (
    <main className="mx-auto max-w-2xl space-y-4 px-6 py-12">
      <h1 className="text-2xl font-semibold">
        {status === 'not_found' ? '404 — Storefront not found' : 'Storefront unavailable'}
      </h1>
      {errorMessage && <><p role="alert">{errorMessage}</p><button type="button" className="underline" onClick={refresh}>Retry</button></>}
      <Link className="inline-block underline underline-offset-4" to="/">Back to home</Link>
    </main>
  );
}

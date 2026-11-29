import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useBusiness } from '@/hooks/useBusiness';
import { useCart } from '@/hooks/useCart';
import TemplateRouter from '@/templates/TemplateRouter';
import type { BusinessStorefrontData } from '@/types/business';
import type { TrackEventFn } from '@/types/template';

function Storefront({ data, onTrackEvent }: { data: BusinessStorefrontData; onTrackEvent: TrackEventFn }) {
  const cart = useCart();
  const businessName = data.business.name;

  useEffect(() => {
    const previousTitle = document.title;
    document.title = `${businessName} | Digital Menu & Info`;
    return () => { document.title = previousTitle; };
  }, [businessName]);

  return <TemplateRouter data={data} cart={cart} onTrackEvent={onTrackEvent} />;
}

export default function StorefrontPage() {
  const { slug } = useParams();
  const { data, status, errorMessage, trackEvent } = useBusiness(slug);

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
      {errorMessage && <p role="alert">{errorMessage}</p>}
      <Link className="inline-block underline underline-offset-4" to="/">Back to home</Link>
    </main>
  );
}

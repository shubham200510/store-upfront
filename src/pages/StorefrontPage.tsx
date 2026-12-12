import {useOnline} from '@/shared/hooks/useOnline';
import {useState,useEffect} from 'react';
import { StorePolicyFooter } from '@/features/legal/PolicyLinks';
import { RecoveredPayment } from '@/features/checkout/PaymentStatus';
import { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useBusiness } from '@/features/storefront/useBusiness';
import { useCart } from '@/features/checkout/useCart';
import { usePageSeo } from '@/shared/hooks/usePageSeo';
import { getStorefrontSeo } from '@/shared/lib/pageSeo';
import type { PageSeo } from '@/shared/lib/pageSeo';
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

function Storefront({ data, onTrackEvent,cached }: {cached:boolean; data: BusinessStorefrontData; onTrackEvent: TrackEventFn }) {
  const online=useOnline()&&!cached;
  const [notice,setNotice]=useState('');
  useEffect(()=>{
    const warn=()=>setNotice('Unavailable or repriced items were removed. Please check your bag.');
    window.addEventListener('bag-repriced',warn);
    return ()=>window.removeEventListener('bag-repriced',warn);
  },[]);
  const cart = useCart(data);
  const seo = useMemo(() => getStorefrontSeo(data.business), [data.business]);
  usePageSeo(seo);

  return <>
    {(!online||notice)&&<div role="status" className="sticky top-0 z-40 bg-amber-100 px-4 py-3 text-center text-sm text-amber-950">
      {!online?'Offline · Browse this saved menu and edit your bag. Reconnect to place an order.':
        <>{notice} <button className="underline" onClick={()=>setNotice('')}>OK</button></>}
    </div>}
    <RecoveredPayment shop={data.business.id}/><TemplateRouter data={data} cart={cart} onTrackEvent={onTrackEvent} /><StorePolicyFooter business={data.business}/></>;
}

export default function StorefrontPage() {
  const { slug } = useParams();
  const { data, status, errorMessage, trackEvent,cached } = useBusiness(slug);
  usePageSeo(status === 'not_found' ? missingStorefrontSeo : status === 'error' ? unavailableStorefrontSeo : undefined);

  if (status === 'ready') {
    return <Storefront key={data.business.id} data={data} cached={cached} onTrackEvent={trackEvent} />;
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

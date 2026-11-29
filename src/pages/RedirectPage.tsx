import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { recordBusinessEvent, resolveActiveBusiness } from '@/hooks/useBusiness';
import { getStorefrontUrl } from '@/lib/qr';
import type { AnalyticsEventType } from '@/types/business';

const analyticsTimeoutMs = 200;

function googleReviewDestination(value: string | null): string | null {
  if (!value) return null;

  try {
    const url = new URL(value);
    if (url.protocol !== 'https:' || url.username || url.password || url.port) return null;

    const { hostname, pathname } = url;
    if (hostname === 'search.google.com' && pathname === '/local/writereview') return url.href;
    if (hostname === 'g.page' && /\/review\/?$/.test(pathname)) return url.href;
    if (hostname === 'maps.app.goo.gl' && pathname !== '/') return url.href;
    if (hostname === 'goo.gl' && pathname.startsWith('/maps/')) return url.href;

    const googleMapsHost = ['www.google.com', 'maps.google.com', 'www.google.co.in', 'maps.google.co.in'];
    if (googleMapsHost.includes(hostname) && /^\/maps(?:\/|$)/.test(pathname)) return url.href;
    if (googleMapsHost.includes(hostname) && pathname === '/search' && url.hash.startsWith('#lrd=')) return url.href;
  } catch {
    return null;
  }

  return null;
}

async function trackScan(businessId: string, eventType: AnalyticsEventType): Promise<void> {
  let timeoutId: number | undefined;

  try {
    await Promise.race([
      recordBusinessEvent(businessId, eventType),
      new Promise<void>((resolve) => { timeoutId = window.setTimeout(resolve, analyticsTimeoutMs); }),
    ]);
  } finally {
    window.clearTimeout(timeoutId);
  }
}

function RedirectMessage({ message }: { message: string }) {
  return (
    <main className="mx-auto max-w-2xl space-y-4 px-6 py-12">
      <h1 className="text-2xl font-semibold">{message}</h1>
      <Link className="inline-block underline underline-offset-4" to="/">Back to home</Link>
    </main>
  );
}

function BusinessRedirect({ slug, type }: { slug: string; type: 'menu' | 'review' }) {
  const navigate = useNavigate();
  const [failure, setFailure] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    async function redirect() {
      try {
        const business = await resolveActiveBusiness(slug, controller.signal);
        if (controller.signal.aborted) return;
        if (!business) {
          setFailure('404 — Storefront not found');
          return;
        }

        await trackScan(business.id, type === 'menu' ? 'qr_menu_scan' : 'qr_review_scan');
        if (controller.signal.aborted) return;

        const destination = type === 'review' ? googleReviewDestination(business.google_review_url) : null;
        if (destination) {
          window.location.replace(destination);
        } else {
          void navigate(getStorefrontUrl(business.slug, ''), { replace: true });
        }
      } catch {
        if (!controller.signal.aborted) setFailure('This link is temporarily unavailable.');
      }
    }

    void redirect();
    return () => controller.abort();
  }, [slug, type, navigate]);

  if (failure) return <RedirectMessage message={failure} />;
  return <main role="status" className="mx-auto max-w-2xl px-6 py-12">Opening storefront link…</main>;
}

export default function RedirectPage() {
  const { slug, type } = useParams();
  if (!slug || (type !== 'menu' && type !== 'review')) {
    return <RedirectMessage message="404 — Link not found" />;
  }

  return <BusinessRedirect key={`${type}/${slug}`} slug={slug} type={type} />;
}

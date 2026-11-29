import { buildWhatsAppFeedbackUrl, normalizeIndianPhone } from '@/lib/whatsapp';
import type { Business } from '@/types/business';
import type { TrackEventFn } from '@/types/template';

interface ReviewFeedbackCardProps {
  business: Pick<Business, 'name' | 'google_review_url' | 'whatsapp_number'>;
  onTrackEvent: TrackEventFn;
}

function reviewLink(value: string | null): string | null {
  if (!value) return null;

  try {
    const url = new URL(value);
    if (url.protocol !== 'https:' || url.username || url.password || url.port) return null;

    const googleHosts = [
      'search.google.com', 'g.page', 'maps.app.goo.gl', 'goo.gl',
      'www.google.com', 'maps.google.com', 'www.google.co.in', 'maps.google.co.in',
    ];
    return googleHosts.includes(url.hostname) && url.pathname !== '/url' ? url.href : null;
  } catch {
    return null;
  }
}

export function ReviewFeedbackCard({ business, onTrackEvent }: ReviewFeedbackCardProps) {
  const review = reviewLink(business.google_review_url);
  const phone = normalizeIndianPhone(business.whatsapp_number);
  const feedback = phone ? buildWhatsAppFeedbackUrl(business.name, phone) : null;

  if (!review && !feedback) return null;

  return (
    <section aria-label="Reviews and feedback" className="flex flex-wrap items-center gap-x-5 gap-y-3 border-y border-stone-500/25 py-5">
      {review && (
        <a
          href={review}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => onTrackEvent('qr_review_scan')}
          className="inline-flex min-h-11 items-center rounded-md bg-stone-900 px-4 text-sm font-semibold text-white hover:bg-stone-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
        >
          Rate us on Google
        </a>
      )}
      {feedback && (
        <a
          href={feedback}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => onTrackEvent('whatsapp_click')}
          className="inline-flex min-h-11 items-center text-sm underline decoration-stone-500 underline-offset-4 hover:decoration-current focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
        >
          Have a private suggestion? Message the owner directly
        </a>
      )}
    </section>
  );
}

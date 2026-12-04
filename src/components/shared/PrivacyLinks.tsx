import { useSyncExternalStore } from 'react';
import { Link } from 'react-router-dom';
import { analyticsChoice, chooseAnalytics, subscribeToChoice } from '@/lib/analyticsConsent';

const choiceButton = 'min-h-11 rounded-md border border-current px-3 font-medium';

export function PrivacyLinks() {
  const choice = useSyncExternalStore(subscribeToChoice, analyticsChoice);
  return (
    <div className="space-y-2 text-sm leading-relaxed">
      <nav aria-label="Help and privacy" className="flex gap-5 underline underline-offset-4">
        <Link className="inline-flex min-h-11 items-center" to="/help/faq">FAQ</Link>
        <Link className="inline-flex min-h-11 items-center" to="/help/privacy">Privacy Policy</Link>
      </nav>
      <details>
        <summary className="w-fit cursor-pointer py-2 font-semibold">Cookie preferences</summary>
        <p className="my-2 max-w-prose">Allow shops to count QR scans and taps on review, call, directions and WhatsApp links? You can shop and place orders with analytics off.</p>
        <div className="flex flex-wrap gap-2">
          <button type="button" className={choiceButton} aria-pressed={choice === 'accepted'} onClick={() => chooseAnalytics('accepted')}>Accept analytics</button>
          <button type="button" className={choiceButton} aria-pressed={choice === 'rejected'} onClick={() => chooseAnalytics('rejected')}>Reject analytics</button>
        </div>
        <p role="status" className="mt-2">Optional analytics are {choice === 'accepted' ? 'on' : 'off'}.</p>
      </details>
    </div>
  );
}

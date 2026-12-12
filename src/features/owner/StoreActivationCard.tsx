import { MessageCircle } from 'lucide-react';
import { useAuthAction } from '@/features/auth/useAuthAction';
import { AGENCY_NAME, buildWhatsAppUrl } from '@/config/agencyContact';
import { useAuth } from '@/features/auth/AuthContext';
import { buttonClass, primaryClass } from '@/shared/console/adminUi';

export function StoreActivationCard() {
  const { profile, user, signOut } = useAuth();
  const { error, pending, run } = useAuthAction();
  const fields = [
    ['Name', profile?.full_name],
    ['Shop', profile?.shop_name],
    ['Phone', profile?.phone],
    ['Email', user?.email],
  ] as const;
  const message = [
    `Hi ${AGENCY_NAME}, I’d like to activate the storefront on my account.`,
    ...fields.flatMap(([label, value]) => value ? [`${label}: ${value}`] : []),
  ].join('\n');

  return (
    <section aria-labelledby="activation-title" className="space-y-4 rounded-2xl border border-stone-300 bg-[#FFFCF7] p-5 sm:p-7">
      <h2 id="activation-title" className="font-serif text-2xl font-semibold">Account Created — Activate Your Storefront</h2>
      <p className="text-sm text-stone-700">Request activation from the agency using the account details below.</p>
      <dl className="grid gap-3 rounded-lg border border-stone-200 bg-white p-4 sm:grid-cols-2">
        {fields.map(([label, value]) => (
          <div key={label} className="min-w-0">
            <dt className="text-xs font-semibold text-stone-600">{label}</dt>
            <dd className="break-words text-sm font-semibold">{value ?? 'Not provided'}</dd>
          </div>
        ))}
      </dl>
      {error && <p role="alert" className="text-sm text-red-800">{error}</p>}
      <div className="flex flex-wrap gap-2">
        <a href={buildWhatsAppUrl(message)} target="_blank" rel="noopener noreferrer" className={`${primaryClass} gap-2`}>
          <MessageCircle size={16} aria-hidden="true" /> Request Store Activation on WhatsApp
        </a>
        <button type="button" className={buttonClass} disabled={pending} onClick={() => void run(signOut, 'Sign-out failed.')}>Logout</button>
      </div>
    </section>
  );
}

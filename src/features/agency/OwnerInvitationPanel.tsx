import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { authClient } from '@/features/auth/clientAuth';
import type { Business } from '@/types/business';
import { buttonClass, errorText, fieldClass, primaryClass } from '@/shared/console/adminUi';

export function OwnerInvitationPanel({ business }: { business: Business }) {
  const [email, setEmail] = useState('');
  const [pending, setPending] = useState(true);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');
  const [loaded, setLoaded] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (business.owner_user_id) return;
    let current = true;

    async function load() {
      try {
        const { data, error } = await authClient().from('business_owner_invitations')
          .select('email').eq('business_id', business.id).maybeSingle();
        if (error) throw error;
        if (current) {
          setEmail(data?.email ?? '');
          setLoaded(true);
        }
      } catch (failure) {
        if (current) setError(errorText(failure));
      } finally {
        if (current) setPending(false);
      }
    }

    void load();
    return () => { current = false; };
  }, [business.id, business.owner_user_id, attempt]);

  async function save(address: string | null) {
    setPending(true);
    setError('');
    setStatus('');
    try {
      const { error } = await authClient().rpc('set_business_owner_invitation', { p_business_id: business.id, p_email: address });
      if (error) throw error;
      setEmail(address ?? '');
      setStatus(address ? 'Storefront assignment saved.' : 'Pending assignment removed.');
    } catch (failure) { setError(errorText(failure)); }
    finally { setPending(false); }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const address = email.trim().toLowerCase();
    if (address) void save(address);
  }

  if (business.owner_user_id) return null;

  return (
    <section className="space-y-2 rounded-lg border border-stone-300 bg-[#FFFCF7] p-4">
      <h2 className="font-serif text-xl font-semibold">Assign a storefront owner</h2>
      <p className="text-sm text-stone-700">The storefront links when the owner signs in with the matching verified email.</p>
      {error && <p role="alert" className="text-sm text-red-800">{error}</p>}
      {status && <p role="status" className="text-sm text-emerald-900">{status}</p>}
      {!loaded && !pending && <button type="button" className={buttonClass}
        onClick={() => { setError(''); setPending(true); setAttempt(value => value + 1); }}>Retry</button>}
      <form onSubmit={submit} className="flex flex-wrap items-end gap-2">
        <label className="grid w-full max-w-xs gap-1 text-sm font-semibold">
          Owner email
          <input type="email" className={fieldClass} required maxLength={254}
            disabled={pending || !loaded} value={email} onChange={(event) => setEmail(event.target.value)} />
        </label>
        <button type="submit" className={primaryClass} disabled={pending || !loaded}>Save assignment</button>
        <button type="button" className={buttonClass} disabled={pending || !loaded} onClick={() => void save(null)}>Remove assignment</button>
      </form>
    </section>
  );
}

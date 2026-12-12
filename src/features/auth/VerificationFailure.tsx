import { useState } from 'react';
import { useAuth } from '@/features/auth/AuthContext';
import { AuthLayout } from './AuthLayout';
import { authPrimary, authSecondary } from './authFields';

export function VerificationFailure() {
  const { retryAccount, signOut } = useAuth();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function logout() {
    setBusy(true);
    setError('');
    try { await signOut(); }
    catch { setError('Sign-out failed. Try again.'); }
    finally { setBusy(false); }
  }

  return (
    <AuthLayout title="Check your connection" description="We couldn’t verify your session. Retry or sign out to start again.">
      {error && <p role="alert" className="text-sm text-red-800">{error}</p>}
      <div className="flex flex-wrap gap-2">
        <button type="button" className={authPrimary} onClick={retryAccount} disabled={busy}>Retry</button>
        <button type="button" className={authSecondary} onClick={() => void logout()} disabled={busy}>Sign out</button>
      </div>
    </AuthLayout>
  );
}

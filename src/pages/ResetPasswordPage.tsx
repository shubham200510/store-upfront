import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { AuthLayout, SessionSpinner } from '@/features/auth/AuthLayout';
import { VerificationFailure } from '@/features/auth/VerificationFailure';
import { authField, authLink, authPrimary } from '@/features/auth/authFields';
import { useAuthAction } from '@/features/auth/useAuthAction';
import { useAuth } from '@/features/auth/AuthContext';
import { authClient } from '@/features/auth/clientAuth';

export default function ResetPasswordPage() {
  const auth = useAuth();
  const { pending, error, run } = useAuthAction();
  const [changed, setChanged] = useState(false);
  const [finished, setFinished] = useState(false);

  async function endRecovery() {
    const { error } = await authClient().auth.signOut({ scope: 'global' });
    if (error) throw new Error('Your password changed. Sign out to complete recovery.');
    setFinished(true);
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const password = String(fields.get('password') ?? '');
    if (!auth.recovery || !auth.user) return;
    void run(async () => {
      if (password !== fields.get('confirmation')) throw new Error('Enter the same password in both fields.');
      const { error } = await authClient().auth.updateUser({ password });
      if (error) throw new Error('We couldn’t update your password. Try a different password or request a fresh reset link.');
      setChanged(true);
      await endRecovery();
    }, 'Password reset failed.');
  }

  if (finished) return <Navigate to="/login" replace />;
  if (auth.loading) return <SessionSpinner />;
  if (auth.verificationError) return <VerificationFailure />;
  if (!auth.recovery || !auth.user) {
    return (
      <AuthLayout title="Request a password reset" description="Open the reset link in the browser where you requested it. You can request a fresh link from the email sign-in tab.">
        <Link to="/login" className={authLink}>Back to sign in</Link>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout title="Set a new password" description="Choose a new password for your store account.">
      {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-900">{error}</p>}
      {changed ? (
        <button type="button" className={authPrimary} disabled={pending}
          onClick={() => void run(endRecovery, 'Sign-out failed.')}>Sign out to finish</button>
      ) : (
        <form className="space-y-4" onSubmit={submit}>
          <label className="block text-sm font-semibold text-slate-800">
            New password
            <input name="password" type="password" autoComplete="new-password" minLength={6} className={authField} required />
          </label>
          <label className="block text-sm font-semibold text-slate-800">
            Confirm new password
            <input name="confirmation" type="password" autoComplete="new-password" minLength={6} className={authField} required />
          </label>
          <button type="submit" className={`${authPrimary} w-full`} disabled={pending}>{pending ? 'Saving…' : 'Save new password'}</button>
        </form>
      )}
    </AuthLayout>
  );
}

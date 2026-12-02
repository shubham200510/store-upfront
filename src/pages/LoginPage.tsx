import { useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, Navigate, useSearchParams } from 'react-router-dom';
import { AuthLayout, SessionSpinner } from '@/components/auth/AuthLayout';
import { GoogleButton } from '@/components/auth/GoogleButton';
import { PhoneField } from '@/components/auth/PhoneField';
import { VerificationFailure } from '@/components/auth/VerificationFailure';
import { authField, authLink, authPrimary } from '@/components/auth/authFields';
import { useAuthAction } from '@/components/auth/useAuthAction';
import { useAuth } from '@/context/AuthContext';
import { authClient, indiaPhone, isGoogleAuthEnabled, openGoogleSignIn, safeAuthRedirect, signInByPhone } from '@/lib/clientAuth';
import { supabase } from '@/lib/supabase';

type LoginMethod = 'phone' | 'email';

export default function LoginPage() {
  const auth = useAuth();
  const [params] = useSearchParams();
  const redirect = safeAuthRedirect(params.get('redirect'));
  const [method, setMethod] = useState<LoginMethod>('email');
  const [notice, setNotice] = useState('');
  const emailField = useRef<HTMLInputElement>(null);
  const { pending, error, setError, run } = useAuthAction();

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice('');
    const fields = new FormData(event.currentTarget);
    const password = String(fields.get('password') ?? '');

    void run(async () => {
      if (method === 'phone') {
        const phone = indiaPhone(String(fields.get('phone') ?? ''));
        if (!phone) throw new Error('Enter a 10-digit Indian phone number.');
        await signInByPhone(phone, password);
        return;
      }
      const { error: signInError } = await authClient().auth.signInWithPassword({
        email: String(fields.get('email') ?? '').trim(), password,
      });
      if (signInError) throw new Error('We couldn’t sign in. Check your email and password, and confirm your email if you just signed up.');
    }, 'Sign-in failed. Try again.');
  }

  function resetPassword() {
    const email = emailField.current;
    if (!email || !email.reportValidity()) return;
    const address = email.value.trim();
    setNotice('');
    void run(async () => {
      const { error: resetError } = await authClient().auth.resetPasswordForEmail(address, {
        redirectTo: window.location.origin + '/reset-password',
      });
      if (resetError) throw new Error(resetError.status === 429
        ? 'Please wait before requesting another email.'
        : 'We couldn’t send reset instructions. Try again shortly.');
      setNotice('If this email is registered, we’ll send a link to reset your password.');
    }, 'Password reset request failed.');
  }

  if (auth.loading) return <SessionSpinner />;
  if (auth.recovery) return <Navigate to="/reset-password" replace />;
  if (auth.verificationError) return <VerificationFailure />;
  if (auth.user) return <Navigate to={redirect} replace />;

  return (
    <AuthLayout title="Sign in to your store" description="Access your catalog, offers and storefront analytics.">
      {!supabase && <p role="alert" className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900">Account sign-in is temporarily unavailable.</p>}
      {isGoogleAuthEnabled && (
        <GoogleButton label="Continue with Google" pending={pending || !supabase}
          onClick={() => void run(() => openGoogleSignIn(redirect), 'Could not start Google sign-in.')} />
      )}
      <button type="button" disabled={pending}
        onClick={() => { setMethod(method === 'phone' ? 'email' : 'phone'); setNotice(''); setError(''); }}
        className="text-sm text-slate-600 underline-offset-4 hover:text-slate-900 hover:underline">
        {method === 'phone' ? 'Sign in with Email instead' : 'Sign in with Mobile instead'}
      </button>
      <form key={method} onSubmit={submit} className="space-y-3">
        {method === 'phone' ? <PhoneField label="Enter 10-digit mobile number" /> : (
          <label className="block text-sm font-semibold text-slate-800">
            Email address
            <input ref={emailField} type="email" name="email" autoComplete="username" className={authField} required />
          </label>
        )}
        <label className="block text-sm font-semibold text-slate-800">
          Password
          <input type="password" name="password" autoComplete="current-password" className={authField} required />
        </label>
        {method === 'email' && <button type="button" className={`${authLink} text-sm`} disabled={pending || !supabase} onClick={resetPassword}>Forgot password?</button>}
        {notice && <p role="status" className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-900">{notice}</p>}
        {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-900">{error}</p>}
        <button type="submit" disabled={pending || !supabase} className={`${authPrimary} w-full`}>{pending ? 'Please wait…' : 'Sign In'}</button>
      </form>
      <p className="text-sm text-slate-600">New client? <Link to={`/signup?redirect=${encodeURIComponent(redirect)}`} className={authLink}>Create your store account</Link></p>
    </AuthLayout>
  );
}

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
import { authClient, indiaPhone, openGoogleSignIn, safeAuthRedirect, signInByPhone } from '@/lib/clientAuth';
import { supabase } from '@/lib/supabase';

const methods = [{ id: 'phone', label: 'Phone Number' }, { id: 'email', label: 'Email' }] as const;
type LoginMethod = (typeof methods)[number]['id'];

export default function LoginPage() {
  const auth = useAuth();
  const [params] = useSearchParams();
  const redirect = safeAuthRedirect(params.get('redirect'));
  const [method, setMethod] = useState<LoginMethod>('phone');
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
      <GoogleButton label="Continue with Google" pending={pending || !supabase}
        onClick={() => void run(() => openGoogleSignIn(redirect), 'Could not start Google sign-in.')} />
      <div role="group" aria-label="Sign-in method" className="grid grid-cols-2 gap-1 rounded-lg bg-slate-100 p-1">
        {methods.map(({ id, label }) => (
          <button key={id} type="button" aria-pressed={method === id} disabled={pending}
            onClick={() => { setMethod(id); setNotice(''); setError(''); }}
            className="min-h-10 rounded-md px-2 text-sm font-semibold text-slate-700 aria-pressed:bg-white aria-pressed:text-slate-950 aria-pressed:shadow-sm">{label}</button>
        ))}
      </div>
      <form key={method} onSubmit={submit} className="space-y-3">
        {method === 'phone' ? <PhoneField /> : (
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

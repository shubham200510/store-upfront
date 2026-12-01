import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, Navigate, useSearchParams } from 'react-router-dom';
import { AuthLayout, SessionSpinner } from '@/components/auth/AuthLayout';
import { GoogleButton } from '@/components/auth/GoogleButton';
import { PhoneField } from '@/components/auth/PhoneField';
import { VerificationFailure } from '@/components/auth/VerificationFailure';
import { authField, authLink, authPrimary } from '@/components/auth/authFields';
import { useAuthAction } from '@/components/auth/useAuthAction';
import { useAuth } from '@/context/AuthContext';
import { authClient, indiaPhone, openGoogleSignIn, safeAuthRedirect } from '@/lib/clientAuth';
import { supabase } from '@/lib/supabase';

export default function SignupPage() {
  const auth = useAuth();
  const [params] = useSearchParams();
  const redirect = safeAuthRedirect(params.get('redirect'));
  const login = `/login?redirect=${encodeURIComponent(redirect)}`;
  const [emailSent, setEmailSent] = useState(false);
  const { pending, error, run } = useAuthAction();

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const full_name = String(fields.get('full_name') ?? '').trim();
    const shop_name = String(fields.get('shop_name') ?? '').trim();
    const email = String(fields.get('email') ?? '').trim();
    const phone = indiaPhone(String(fields.get('phone') ?? ''));
    const password = String(fields.get('password') ?? '');

    void run(async () => {
      if (!full_name || !shop_name) throw new Error('Enter your name and shop name.');
      if (!phone) throw new Error('Enter a 10-digit Indian phone number.');
      const { data, error: signupError } = await authClient().auth.signUp({
        email, password,
        options: { data: { full_name, shop_name, phone, email }, emailRedirectTo: window.location.origin + redirect },
      });
      if (signupError) throw new Error(signupError.status === 429
        ? 'Please wait before requesting another signup email.'
        : 'We couldn’t create the account. Check your details or sign in if you already registered.');
      if (!data.session) setEmailSent(true);
    }, 'Signup failed. Try again.');
  }

  if (auth.loading) return <SessionSpinner />;
  if (auth.recovery) return <Navigate to="/reset-password" replace />;
  if (auth.verificationError) return <VerificationFailure />;
  if (auth.user) return <Navigate to={redirect} replace />;

  if (emailSent) {
    return (
      <AuthLayout title="Check your email" description="Open the verification link to activate your store account, then sign in.">
        <Link className={authLink} to={login}>Back to sign in</Link>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout title="Create your store account" description="Create an account to manage your Local Growth Kit storefront.">
      {!supabase && <p role="alert" className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900">Account signup is temporarily unavailable.</p>}
      <GoogleButton label="Sign up with Google" pending={pending || !supabase}
        onClick={() => void run(() => openGoogleSignIn(redirect), 'Could not start Google signup.')} />
      <form onSubmit={submit} className="space-y-3">
        <label className="block text-sm font-semibold text-slate-800">
          Full name
          <input name="full_name" autoComplete="name" maxLength={120} className={authField} required />
        </label>
        <label className="block text-sm font-semibold text-slate-800">
          Shop or business name
          <input name="shop_name" autoComplete="organization" maxLength={120} className={authField} required />
        </label>
        <PhoneField />
        <label className="block text-sm font-semibold text-slate-800">
          Email address
          <input type="email" name="email" autoComplete="email" className={authField} required />
        </label>
        <div>
          <label className="block text-sm font-semibold text-slate-800">
            Password
            <input type="password" name="password" autoComplete="new-password" minLength={6} className={authField}
              aria-describedby="signup-password-hint" required />
          </label>
          <p id="signup-password-hint" className="mt-1 text-xs text-slate-500">At least 6 characters</p>
        </div>
        {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-900">{error}</p>}
        <button type="submit" disabled={pending || !supabase} className={`${authPrimary} w-full`}>{pending ? 'Creating account…' : 'Create account'}</button>
      </form>
      <p className="text-sm text-slate-600">Already have an account? <Link className={authLink} to={login}>Sign in</Link></p>
    </AuthLayout>
  );
}

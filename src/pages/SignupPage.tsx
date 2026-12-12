import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, Navigate, useSearchParams } from 'react-router-dom';
import { AuthLayout, SessionSpinner } from '@/features/auth/AuthLayout';
import { GoogleButton } from '@/features/auth/GoogleButton';
import { PhoneField } from '@/features/auth/PhoneField';
import { VerificationFailure } from '@/features/auth/VerificationFailure';
import { authField, authLink, authPrimary } from '@/features/auth/authFields';
import { useAuthAction } from '@/features/auth/useAuthAction';
import { useAuth } from '@/features/auth/AuthContext';
import { authClient, openGoogleSignIn } from '@/data/auth';
import { authErrorMessage, indiaPhone, isGoogleAuthEnabled, safeAuthRedirect } from '@/features/auth/clientAuth';
import { supabase } from '@/data/supabase';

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
    const email = String(fields.get('email') ?? '').trim();
    const phone = indiaPhone(String(fields.get('phone') ?? ''));
    const password = String(fields.get('password') ?? '');

    void run(async () => {
      if (!full_name) throw new Error('Enter your name.');
      if (!phone) throw new Error('Enter a 10-digit Indian phone number.');
      const { data, error: signupError } = await authClient().auth.signUp({
        email, password,
        options: { data: { full_name, phone, email }, emailRedirectTo: window.location.origin + redirect },
      });
      if (signupError) throw new Error(authErrorMessage(signupError));
      if (!data.user) throw new Error('Signup did not return an account. Please try again.');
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
    <AuthLayout title="Create your store account" description="Create an account to manage your storeupfront.com storefront.">
      {!supabase && <p role="alert" className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900">Account signup is temporarily unavailable.</p>}
      {isGoogleAuthEnabled && (
        <GoogleButton label="Sign up with Google" pending={pending || !supabase}
          onClick={() => void run(() => openGoogleSignIn(redirect), 'Could not start Google signup.')} />
      )}
      <form onSubmit={submit} className="space-y-3">
        <label className="block text-sm font-semibold text-slate-800">
          Your Name
          <input name="full_name" autoComplete="name" maxLength={120} className={authField} required />
        </label>
        <PhoneField label="Mobile Number" />
        <label className="block text-sm font-semibold text-slate-800">
          Email address
          <input type="email" name="email" autoComplete="email" className={authField} required />
        </label>
        <div>
          <label className="block text-sm font-semibold text-slate-800">
            Create Password
            <input type="password" name="password" autoComplete="new-password" minLength={6} className={authField}
              aria-describedby="signup-password-hint" required />
          </label>
          <p id="signup-password-hint" className="mt-1 text-xs text-slate-500">At least 6 characters</p>
        </div>
        {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-900">{error}</p>}
        <button type="submit" disabled={pending || !supabase} className={`${authPrimary} w-full`}>{pending ? 'Creating account…' : 'Create account'}</button>
      </form>
      <p className="text-xs leading-5 text-slate-600">How we use account details is explained in our <a className="underline" target="_blank" rel="noopener noreferrer" href="/privacy-policy">Privacy Policy</a>.</p>
      <p className="text-sm text-slate-600">Already have an account? <Link className={authLink} to={login}>Sign in</Link></p>
    </AuthLayout>
  );
}

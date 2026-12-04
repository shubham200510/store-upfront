import { FunctionsHttpError } from '@supabase/supabase-js';
import type { AuthError } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';

export const isGoogleAuthEnabled = import.meta.env.VITE_ENABLE_GOOGLE_AUTH === 'true';

export function authErrorMessage(error: AuthError): string {
  if (error.code === 'invalid_credentials') return 'The email and password do not match.';
  if (error.code === 'email_not_confirmed') return 'Confirm your email, then sign in again.';
  if (error.status === 429) return 'Too many attempts. Please wait before trying again.';
  if (error.status === 0 || error.name === 'AuthRetryableFetchError') return 'Could not reach the sign-in service. Please try again.';
  if (error.status && error.status >= 500) return 'The account service could not complete your request. Please try again.';
  return error.message;
}

export function authClient() {
  if (!supabase) throw new Error('Account sign-in is temporarily unavailable.');
  return supabase;
}

export function indiaPhone(value: string): string | null {
  const match = /^(?:\+?91)?(\d{10})$/.exec(value.trim().replace(/[\s-]/g, ''));
  return match ? `+91${match[1]}` : null;
}

export function safeAuthRedirect(value: string | null): string {
  if (!value) return '/manage';
  try {
    const origin = window.location.origin;
    const destination = new URL(value, origin);
    if (value.startsWith('/') && destination.origin === origin
      && ['/manage', '/super-admin'].includes(destination.pathname)) {
      return destination.pathname + destination.search + destination.hash;
    }
  } catch {
    // Fall through to the owner panel.
  }
  return '/manage';
}

export async function signInByPhone(phone: string, password: string): Promise<void> {
  const client = authClient();
  const { data, error } = await client.functions.invoke<unknown>('phone-login', { body: { phone, password } });
  if (error) {
    if (error instanceof FunctionsHttpError) {
      const status = error.context instanceof Response ? error.context.status : 0;
      if (status === 429) throw new Error('Too many attempts. Wait a minute or sign in with email.');
      if (status === 401) throw new Error('That number and password did not match. Try the email you signed up with.');
    }
    throw new Error('Phone sign-in is temporarily unavailable. Try email sign-in.');
  }

  if (!data || typeof data !== 'object' || !('access_token' in data) || !('refresh_token' in data)
    || typeof data.access_token !== 'string' || typeof data.refresh_token !== 'string') {
    throw new Error('Phone sign-in did not return a valid session. Try email sign-in.');
  }

  const { error: sessionError } = await client.auth.setSession({
    access_token: data.access_token, refresh_token: data.refresh_token,
  });
  if (sessionError) throw sessionError;
}

export async function openGoogleSignIn(redirect: string): Promise<void> {
  const { error } = await authClient().auth.signInWithOAuth({
    provider: 'google', options: { redirectTo: window.location.origin + redirect },
  });
  if (error) throw error;
}

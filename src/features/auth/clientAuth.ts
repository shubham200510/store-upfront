import type { AuthError } from '@supabase/supabase-js';

export const isGoogleAuthEnabled = true;

export function authErrorMessage(error: AuthError): string {
  if (error.code === 'invalid_credentials') return 'The email and password do not match.';
  if (error.code === 'email_not_confirmed') return 'Confirm your email, then sign in again.';
  if (error.status === 429) return 'Too many attempts. Please wait before trying again.';
  if (error.status === 0 || error.name === 'AuthRetryableFetchError') return 'Could not reach the sign-in service. Please try again.';
  if (error.status && error.status >= 500) return 'The account service could not complete your request. Please try again.';
  return error.message;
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

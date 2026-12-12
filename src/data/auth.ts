import { FunctionsHttpError } from '@supabase/supabase-js';
import { supabase } from './supabase';

export function authClient() {
  if (!supabase) throw new Error('Account sign-in is temporarily unavailable.');
  return supabase;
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

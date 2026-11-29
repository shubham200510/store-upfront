import { useEffect, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';

export function useAuth() {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(Boolean(supabase));

  useEffect(() => {
    if (!supabase) return;
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setLoading(false);
    });
    return () => subscription.unsubscribe();
  }, []);

  async function signIn(email: string, password: string): Promise<void> {
    if (!supabase) throw new Error('Supabase authentication is unavailable.');
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw new Error(error.message);
  }

  async function signOut(): Promise<void> {
    if (!supabase) return;
    const { error } = await supabase.auth.signOut({ scope: 'local' });
    if (error) throw new Error(error.message);
  }

  const user = session?.user ?? null;
  return {
    session,
    user,
    isSuperAdmin: user?.app_metadata?.role === 'super_admin',
    loading,
    isDemoMode: !isSupabaseConfigured,
    signIn,
    signOut,
  };
}

export type AdminAuth = ReturnType<typeof useAuth>;

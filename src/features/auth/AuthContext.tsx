import { createContext, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { authClient } from '@/features/auth/clientAuth';
import { supabase } from '@/data/supabase';
import type { ClientProfile } from '@/types/clientAuth';

interface AuthState {
  session: Session | null;
  initialized: boolean;
  recovery: boolean;
}

interface Account {
  key: string;
  user: User | null;
  profile: ClientProfile | null;
  verificationError: boolean;
  setupError: string;
}

interface AuthContextValue {
  session: Session | null;
  user: User | null;
  profile: ClientProfile | null;
  loading: boolean;
  recovery: boolean;
  isSuperAdmin: boolean;
  verificationError: boolean;
  setupError: string;
  retryAccount: () => void;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [auth, setAuth] = useState<AuthState>({ session: null, initialized: !supabase, recovery: false });
  const [account, setAccount] = useState<Account | null>(null);
  const [revision, setRevision] = useState(0);
  const userId = auth.session?.user.id;
  const email = auth.session?.user.email;
  const agencyRole = auth.session?.user.app_metadata?.role === 'super_admin';
  const key = userId ? JSON.stringify([userId, email, agencyRole, revision]) : '';

  useEffect(() => {
    if (!supabase) return;
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      setAuth(state => ({
        session,
        initialized: true,
        recovery: Boolean(session && (event === 'PASSWORD_RECOVERY'
          || (state.recovery && state.session?.user.id === session.user.id))),
      }));
    });
    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    const client = supabase;
    if (!client || !userId) return;
    let current = true;

    async function loadAccount() {
      if (!client) return;

      const { data: verified, error: verifyError } = await client.auth.getUser();
      if (!current) return;
      if (verifyError || !verified.user || verified.user.id !== userId) {
        setAccount({ key, user: null, profile: null, verificationError: true, setupError: '' });
        return;
      }

      const [profile, claim] = await Promise.all([
        client.from('client_profiles').select('*').eq('id', verified.user.id).maybeSingle(),
        client.rpc('claim_matching_business'),
      ]);
      if (current) {
        let setupError = '';
        if (profile.error) setupError = `Could not read your account profile (${profile.error.code || 'connection error'}).`;
        else if (!profile.data) setupError = 'Your account profile is missing or you do not have access to it.';
        else if (claim.error) setupError = `Could not check your storefront assignments (${claim.error.code || 'connection error'}).`;
        setAccount({ key, user: verified.user, profile: profile.data, verificationError: false, setupError });
      }
    }

    void loadAccount().catch(() => {
      if (current) setAccount({ key, user: null, profile: null, verificationError: true, setupError: '' });
    });
    return () => { current = false; };
  }, [key, userId]);

  const active = userId && account?.key === key ? account : null;
  const user = active?.user ?? null;
  const value: AuthContextValue = {
    session: auth.session,
    user,
    profile: active?.profile ?? null,
    loading: !auth.initialized || Boolean(userId && !active),
    recovery: auth.recovery,
    isSuperAdmin: user?.app_metadata?.role === 'super_admin',
    verificationError: active?.verificationError ?? false,
    setupError: active?.setupError ?? '',
    retryAccount: () => setRevision(value => value + 1),
    signOut: async () => {
      const { error } = await authClient().auth.signOut({ scope: 'local' });
      if (error) throw error;
      setAccount(null);
    },
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth requires AuthProvider.');
  return context;
}

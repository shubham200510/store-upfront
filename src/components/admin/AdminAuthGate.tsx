import { useState } from 'react';
import type { FormEvent, ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import type { AdminAuth } from '@/hooks/useAuth';
import { supabase } from '@/lib/supabase';
import { buttonClass, errorText, fieldClass, primaryClass } from './adminUi';

interface AdminAuthGateProps {
  requireSuperAdmin?: boolean;
  children: (auth: AdminAuth) => ReactNode;
}

export function AdminAuthGate({ requireSuperAdmin = false, children }: AdminAuthGateProps) {
  const auth = useAuth();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');

  async function run(action: () => Promise<void>) {
    setError('');
    setPending(true);
    try {
      await action();
    } catch (failure) {
      setError(errorText(failure));
    } finally {
      setPending(false);
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const email = String(form.get('email') ?? '').trim();
    const password = String(form.get('password') ?? '');
    void run(() => auth.signIn(email, password));
  }

  const allowed = auth.isDemoMode || (auth.user && (!requireSuperAdmin || auth.isSuperAdmin));
  return (
    <div className="min-h-screen bg-[#F7F4EF] text-[#241D18]">
      <header className="border-b border-stone-300 bg-[#FFFCF7]">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-7">
          <Link to="/" className="text-base font-bold [font-family:Georgia,serif] hover:underline">Local Growth Kit</Link>
          <nav aria-label="Admin areas" className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
            {auth.isDemoMode || auth.isSuperAdmin ? <Link to="/super-admin" className="underline-offset-4 hover:underline">Agency</Link> : null}
            <Link to="/manage" className="underline-offset-4 hover:underline">Owner panel</Link>
            {auth.user && <button type="button" disabled={pending} className={buttonClass} onClick={() => void run(auth.signOut)}>Sign Out</button>}
          </nav>
        </div>
      </header>

      {auth.isDemoMode && (
        <p className="border-b border-amber-900/20 bg-[#F2E6D4] px-4 py-2 text-center text-sm">
          <strong>Local Demo Mode</strong> · Demo Mode — Changes stay in memory until Supabase env vars are added
        </p>
      )}
      {error && <p role="alert" className="mx-auto max-w-6xl px-4 pt-4 text-sm font-medium text-red-800 sm:px-7">{error}</p>}
      {allowed ? (
        <div key={auth.user?.id ?? 'demo'}>{children(auth)}</div>
      ) : (
        <main className="mx-auto max-w-md px-4 py-12">
          <div className="space-y-4 rounded-lg border border-stone-300 bg-[#FFFCF7] p-5 sm:p-7">
            {auth.loading ? <p role="status">Checking session…</p> : auth.user ? (
              <>
                <h1 className="font-serif text-2xl font-semibold">Agency access required</h1>
                <p className="text-sm text-stone-700">This account can use the owner panel. Sign out to switch to a super admin account.</p>
                <Link to="/manage" className={buttonClass}>Go to owner panel</Link>
              </>
            ) : (
              <>
                <h1 className="font-serif text-2xl font-semibold">{requireSuperAdmin ? 'Agency sign-in' : 'Owner sign-in'}</h1>
                {supabase ? (
                  <form className="grid gap-3" onSubmit={submit}>
                    <label className="grid gap-1 text-sm font-semibold">
                      Email
                      <input type="email" name="email" required autoComplete="username" className={fieldClass} />
                    </label>
                    <label className="grid gap-1 text-sm font-semibold">
                      Password
                      <input type="password" name="password" required autoComplete="current-password" className={fieldClass} />
                    </label>
                    <button type="submit" disabled={pending} className={primaryClass}>{pending ? 'Signing in…' : 'Sign In'}</button>
                  </form>
                ) : <p role="alert">Check the Supabase URL and anonymous key to enable sign-in.</p>}
              </>
            )}
          </div>
        </main>
      )}
    </div>
  );
}

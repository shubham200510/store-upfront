import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useAuthAction } from '@/components/auth/useAuthAction';
import { useAuth } from '@/context/AuthContext';
import { buttonClass } from './adminUi';

export function AdminShell({ children }: { children: ReactNode }) {
  const auth = useAuth();
  const { pending, error, run } = useAuthAction();

  return (
    <div className="min-h-screen bg-[#F7F4EF] text-[#241D18]">
      <header className="border-b border-stone-300 bg-[#FFFCF7]">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-7">
          <Link to="/" className="text-base font-bold [font-family:Georgia,serif] hover:underline">Local Growth Kit</Link>
          <nav aria-label="Admin areas" className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
            {auth.isSuperAdmin && <Link to="/super-admin" className="underline-offset-4 hover:underline">Agency</Link>}
            <Link to="/manage" className="underline-offset-4 hover:underline">Owner panel</Link>
            <button type="button" disabled={pending} className={buttonClass} onClick={() => void run(auth.signOut, 'Sign-out failed.')}>Sign Out</button>
          </nav>
        </div>
      </header>
      {error && <p role="alert" className="mx-auto max-w-6xl px-4 pt-4 text-sm font-medium text-red-800 sm:px-7">{error}</p>}
      {children}
    </div>
  );
}

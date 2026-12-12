import { Fragment } from 'react';
import type { ReactNode } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/features/auth/AuthContext';
import { AuthLayout, SessionSpinner } from './AuthLayout';
import { VerificationFailure } from './VerificationFailure';

export function ProtectedRoute({ children, requireSuperAdmin = false }: { children: ReactNode; requireSuperAdmin?: boolean }) {
  const auth = useAuth();
  const { pathname, search, hash } = useLocation();

  if (auth.loading) return <SessionSpinner />;
  if (auth.recovery) return <Navigate to="/reset-password" replace />;
  if (auth.verificationError) return <VerificationFailure />;
  if (!auth.user) return <Navigate to={`/login?redirect=${encodeURIComponent(pathname + search + hash)}`} replace />;

  if (requireSuperAdmin && !auth.isSuperAdmin) {
    return (
      <AuthLayout title="Agency access required" description="This account can use the owner panel.">
        <Link to="/manage" className="text-sm font-semibold text-blue-700 underline underline-offset-4">Go to owner panel</Link>
      </AuthLayout>
    );
  }
  return <Fragment key={auth.user.id}>{children}</Fragment>;
}

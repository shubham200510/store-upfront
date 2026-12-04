import { lazy, Suspense } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { SessionSpinner } from '@/components/auth/AuthLayout';
import { PageLoadStatus } from '@/components/shared/PageLoadStatus';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { AuthProvider } from '@/context/AuthContext';
import RedirectPage from '@/pages/RedirectPage';
import StorefrontPage from '@/pages/StorefrontPage';

const HomePage = lazy(() => import('@/pages/HomePage'));
const ClientAdminPage = lazy(() => import('@/pages/ClientAdminPage'));
const SuperAdminPage = lazy(() => import('@/pages/SuperAdminPage'));
const LoginPage = lazy(() => import('@/pages/LoginPage'));
const SignupPage = lazy(() => import('@/pages/SignupPage'));
const ResetPasswordPage = lazy(() => import('@/pages/ResetPasswordPage'));

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<Suspense fallback={<PageLoadStatus><p role="status">Loading storefronts…</p></PageLoadStatus>}><HomePage /></Suspense>} />
          <Route path="/login" element={<Suspense fallback={<SessionSpinner />}><LoginPage /></Suspense>} />
          <Route path="/signup" element={<Suspense fallback={<SessionSpinner />}><SignupPage /></Suspense>} />
          <Route path="/reset-password" element={<Suspense fallback={<SessionSpinner />}><ResetPasswordPage /></Suspense>} />
          <Route path="/super-admin" element={<ProtectedRoute requireSuperAdmin><Suspense fallback={<SessionSpinner />}><SuperAdminPage /></Suspense></ProtectedRoute>} />
          <Route path="/manage" element={<ProtectedRoute><Suspense fallback={<SessionSpinner />}><ClientAdminPage /></Suspense></ProtectedRoute>} />
          <Route path="/r/:slug/:type" element={<RedirectPage />} />
          <Route path="/:slug" element={<StorefrontPage />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

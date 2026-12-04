import { lazy, Suspense } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { SessionSpinner } from '@/components/auth/AuthLayout';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { AuthProvider } from '@/context/AuthContext';
import RedirectPage from '@/pages/RedirectPage';
import StorefrontPage from '@/pages/StorefrontPage';
import { PrivacyLinks } from '@/components/shared/PrivacyLinks';
import HelpPage from '@/pages/HelpPage';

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
          <Route path="/" element={<Suspense fallback={<p role="status">Loading storefronts…</p>}><HomePage /></Suspense>} />
          <Route path="/login" element={<Suspense fallback={<SessionSpinner />}><LoginPage /></Suspense>} />
          <Route path="/signup" element={<Suspense fallback={<SessionSpinner />}><SignupPage /></Suspense>} />
          <Route path="/reset-password" element={<Suspense fallback={<SessionSpinner />}><ResetPasswordPage /></Suspense>} />
          <Route path="/super-admin" element={<ProtectedRoute requireSuperAdmin><Suspense fallback={<SessionSpinner />}><SuperAdminPage /></Suspense></ProtectedRoute>} />
          <Route path="/manage" element={<ProtectedRoute><Suspense fallback={<SessionSpinner />}><ClientAdminPage /></Suspense></ProtectedRoute>} />
          <Route path="/r/:slug/:type" element={<RedirectPage />} />
          <Route path="/help/faq" element={<HelpPage page="faq" />} />
          <Route path="/help/privacy" element={<HelpPage page="privacy" />} />
          <Route path="/:slug" element={<><StorefrontPage /><footer className="mx-auto max-w-2xl px-6 pb-28 pt-6"><PrivacyLinks /></footer></>} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

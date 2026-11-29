import { lazy, Suspense } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import HomePage from '@/pages/HomePage';
import RedirectPage from '@/pages/RedirectPage';
import StorefrontPage from '@/pages/StorefrontPage';

const ClientAdminPage = lazy(() => import('@/pages/ClientAdminPage'));
const SuperAdminPage = lazy(() => import('@/pages/SuperAdminPage'));

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/super-admin" element={<Suspense fallback={<p role="status">Loading agency dashboard…</p>}><SuperAdminPage /></Suspense>} />
        <Route path="/manage" element={<Suspense fallback={<p role="status">Loading owner panel…</p>}><ClientAdminPage /></Suspense>} />
        <Route path="/r/:slug/:type" element={<RedirectPage />} />
        <Route path="/:slug" element={<StorefrontPage />} />
      </Routes>
    </BrowserRouter>
  );
}

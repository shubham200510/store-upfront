import { BrowserRouter, Route, Routes } from 'react-router-dom';
import ClientAdminPage from '@/pages/ClientAdminPage';
import HomePage from '@/pages/HomePage';
import RedirectPage from '@/pages/RedirectPage';
import StorefrontPage from '@/pages/StorefrontPage';
import SuperAdminPage from '@/pages/SuperAdminPage';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/super-admin" element={<SuperAdminPage />} />
        <Route path="/manage" element={<ClientAdminPage />} />
        <Route path="/r/:slug/:type" element={<RedirectPage />} />
        <Route path="/:slug" element={<StorefrontPage />} />
      </Routes>
    </BrowserRouter>
  );
}

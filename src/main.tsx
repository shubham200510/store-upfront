import React from 'react';
import { createRoot } from 'react-dom/client';
import App from '@/App';
import { PageLoadBoundary } from '@/components/shared/PageLoadStatus';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <PageLoadBoundary><App /></PageLoadBoundary>
  </React.StrictMode>,
);

// Keep the optional font stylesheet out of the initial rendering path.
const fonts = document.querySelector<HTMLLinkElement>('#storefront-fonts');
if (fonts) fonts.rel = 'stylesheet';

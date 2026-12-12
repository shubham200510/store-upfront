import {offlineShell} from './build/offline.ts';
import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { demoSeoPages } from './build/demoSeoPages.ts';

export default defineConfig({
  plugins: [react(), demoSeoPages(), offlineShell()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
});

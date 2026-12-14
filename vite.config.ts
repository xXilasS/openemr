import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';

export default defineConfig({
  plugins: [react()],
  publicDir: false,
  build: {
    manifest: true,
    outDir: 'public/dist',
    rollupOptions: {
      input: {
        login: resolve(__dirname, 'ui-modern/entries/login.tsx'),
        dashboard: resolve(__dirname, 'ui-modern/entries/dashboard.tsx'),
      },
    },
    emptyOutDir: false, // Don't wipe 'public/dist' if other things are there
  },
  server: {
    cors: true,
    strictPort: true,
    port: 5173,
    hmr: {
      host: 'localhost',
    },
  },
});

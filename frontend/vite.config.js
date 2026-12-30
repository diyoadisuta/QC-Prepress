import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  base: '/',
  server: {
    port: 5173,
    proxy: {
      '/api': 'http://localhost:8050',
      '/uploads': 'http://localhost:8050',
      '/assets': 'http://localhost:8050',
    },
  },
  build: {
    outDir: 'dist',
    assetsDir: 'app-assets',
    emptyOutDir: true,
  },
});

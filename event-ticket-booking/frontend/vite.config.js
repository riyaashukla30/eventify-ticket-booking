import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // During development, /api calls are forwarded to the backend.
  server: { proxy: { '/api': 'http://localhost:4000' } },
  test: { environment: 'jsdom' },
});

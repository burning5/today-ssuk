import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  base: '/today-ssuk/',
  server: {
    port: 5173,
    allowedHosts: ['d36cwrrh43373y.cloudfront.net'],
  },
});

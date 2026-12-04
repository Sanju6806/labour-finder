import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// In dev, the browser talks only to Vite; Vite forwards each API prefix to its microservice.
// In Docker the same routing is done by nginx (see nginx.conf).
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api/users': { target: process.env.USER_SERVICE_URL || 'http://localhost:8081', changeOrigin: true },
      '/api/labours': { target: process.env.LABOUR_SERVICE_URL || 'http://localhost:8082', changeOrigin: true },
    },
  },
});

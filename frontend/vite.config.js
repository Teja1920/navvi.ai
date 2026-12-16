import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    rollupOptions: {
      output: {
        // Keep vendor code in its own cacheable chunks.
        manualChunks: { react: ['react', 'react-dom', 'react-router-dom'], motion: ['framer-motion'] },
      },
    },
  },
  server: {
    port: 5173,
    // In development, /api calls are forwarded to the Express backend.
    proxy: { '/api': { target: 'http://localhost:5000', changeOrigin: true } },
  },
});

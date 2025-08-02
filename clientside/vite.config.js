import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  css: {
    devSourcemap: true, // Helps debug CSS in browser DevTools
  },
  server: {
    hmr: true, // Ensure Hot Module Replacement is enabled
    watch: {
      usePolling: true, // Fix file changes not detected in some environments (e.g., WSL)
    },
  },
  resolve: {
    alias: {
      // Optional: Set up path aliases for cleaner imports
      '@': '/src',
    },
  },
});
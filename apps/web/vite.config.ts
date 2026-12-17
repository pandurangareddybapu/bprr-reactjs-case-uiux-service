import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // In BFF mode the dev server proxies API calls so cookies stay same-origin.
    proxy: process.env.VITE_API_PROXY
      ? {
          '/api': { target: process.env.VITE_API_PROXY, changeOrigin: true },
          '/bff': { target: process.env.VITE_API_PROXY, changeOrigin: true },
        }
      : undefined,
  },
  preview: { port: 4173 },
  build: {
    sourcemap: true,
    target: 'es2022',
    rollupOptions: {
      output: {
        // Stable vendor chunks for long-term caching.
        manualChunks(id: string) {
          if (!id.includes('node_modules')) return undefined;
          if (id.includes('recharts') || id.includes('d3-')) return 'charts';
          if (id.includes('@mui') || id.includes('@emotion')) return 'mui';
          if (id.includes('@tanstack')) return 'tanstack';
          if (
            id.includes('react-dom') ||
            id.includes('react-router') ||
            id.includes('/react/') ||
            id.includes('scheduler')
          )
            return 'react';
          return undefined;
        },
      },
    },
  },
});

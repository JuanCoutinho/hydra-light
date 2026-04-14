import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    host: true,
    proxy: {
      '/api/hydra': {
        target: 'https://hydra-links.pages.dev',
        changeOrigin: true,
        rewrite: (path) => {
          const url = new URL(path, 'http://localhost');
          const source = url.searchParams.get('source');
          return `/sources/${source}.json`;
        }
      }
    }
  }
});

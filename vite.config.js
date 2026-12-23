import { defineConfig } from 'vite';

export default defineConfig({
  base: './', // works from any folder on any static host
  server: { port: 8790, strictPort: true, host: '127.0.0.1' },
  build: { chunkSizeWarningLimit: 1600 },
});

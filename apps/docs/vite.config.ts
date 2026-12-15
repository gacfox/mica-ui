import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'node:path';

export default defineConfig({
  base: process.env.VITE_BASE_PATH || '/',
  plugins: [react()],
  resolve: {
    alias: [
      {
        find: '@gacfox/mica-ui/styles.css',
        replacement: resolve(import.meta.dirname, '../../packages/react/src/styles.css'),
      },
      {
        find: '@gacfox/mica-ui',
        replacement: resolve(import.meta.dirname, '../../packages/react/src/index.ts'),
      },
    ],
  },
});

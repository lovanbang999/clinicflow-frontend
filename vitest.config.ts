import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    pool: 'threads',
    maxWorkers: 2,
    setupFiles: ['./vitest-setup.ts'],
    exclude: ['node_modules', 'tests/e2e/**'],
    alias: {
      '@': resolve(__dirname, './src'),
    },
  },
});

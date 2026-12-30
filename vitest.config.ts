import { defineConfig } from 'vitest/config';
import { resolve } from 'node:path';

export default defineConfig({
  resolve: {
    tsconfigPaths: true,
    alias: {
      '@': resolve(__dirname, 'src'),
    }
  },
  test: {
    globals: true,
    root: './',
    include: ['src/**/*.spec.ts'],
    env: { JWT_SECRET: 'test-secret' },
    coverage: {
      provider: 'istanbul',
      include: ['src/**/*.ts'],
      exclude: [
        'src/main.ts',
        'src/database/**',
        'src/**/*.module.ts',
        'src/**/*.seed.ts',
        'src/**/*.entity.ts',
        'src/**/*.spec.ts',
      ],
      reporter: ['text', 'html', 'json-summary'],
      thresholds: { lines: 80, functions: 80, branches: 80, statements: 80 },
    },
  },
});

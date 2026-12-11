import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['tests/**/*.test.ts'],
    coverage: {
      include: ['src/**/*.ts'],
      // Process entry points only wire things together; they hold no logic.
      exclude: ['src/server.ts', 'src/seed.ts'],
    },
  },
});

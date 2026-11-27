import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['projects/ui/schematics/**/*.spec.ts'],
    environment: 'node',
    globalSetup: ['projects/ui/schematics/vitest.global-setup.ts'],
  },
});

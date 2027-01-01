import { defineConfig } from 'vitest/config';
import { defineVitestProject } from '@nuxt/test-utils/config';

export default defineConfig({
  test: {
    projects: [
      await defineVitestProject({
        test: {
          name: 'nuxt',
          include: ['test/nuxt/**/*.test.ts'],
          setupFiles: ['test/nuxt/setup.ts'],
          environment: 'nuxt',
          // slack for slow machines: the Nuxt environment loads the pages on demand
          testTimeout: 30_000,
          hookTimeout: 30_000,
          environmentOptions: { nuxt: { domEnvironment: 'happy-dom' } },
        },
      }),
    ],
    coverage: {
      provider: 'v8',
      reporter: [['text', { skipFull: false }], 'text-summary'],
      // Measures all the project code (app/). The only exclusion:
      // app/types, which has type declarations only and generates no code.
      include: ['app/**/*.{ts,vue}'],
      exclude: ['app/types/**'],
      // `npm test` fails below 99% in any metric
      thresholds: { statements: 99, branches: 99, functions: 99, lines: 99 },
    },
  },
});

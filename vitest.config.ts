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
          // folga para máquinas lentas: o ambiente Nuxt carrega as páginas sob demanda
          testTimeout: 30_000,
          hookTimeout: 30_000,
          environmentOptions: { nuxt: { domEnvironment: 'happy-dom' } },
        },
      }),
    ],
    coverage: {
      provider: 'v8',
      reporter: [['text', { skipFull: false }], 'text-summary'],
      // Mede todo o código do projeto (app/). Única exclusão:
      // app/types, que só tem declarações de tipos e não gera código.
      include: ['app/**/*.{ts,vue}'],
      exclude: ['app/types/**'],
      // abaixo de 99% em qualquer medida o `npm test` falha
      thresholds: { statements: 99, branches: 99, functions: 99, lines: 99 },
    },
  },
});

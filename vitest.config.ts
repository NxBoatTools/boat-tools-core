// Coverage is measured on the unit tests alone, per the HWC, Common → "Tests".

import { resolve } from 'node:path';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: {
    alias: Object.fromEntries(
      ['common', 'docker', 'dotnet', 'helm'].map((name) => [
        `@nx-boat-tools/${name}`,
        resolve('packages', name, 'src', 'index.ts'),
      ]),
    ),
  },
  test: {
    include: ['tests/unit/**/*.test.ts'],

    coverage: {
      provider: 'v8',

      include: ['packages/*/src/**/*.ts'],

      thresholds: {
        statements: 80,
        branches: 80,
        functions: 80,
        lines: 80,
      },
    },
  },
});

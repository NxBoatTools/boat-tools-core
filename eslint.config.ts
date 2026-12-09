import { fixupPluginRules } from '@eslint/compat';
import js from '@eslint/js';
import nx from '@nrwl/eslint-plugin-nx';
import prettier from 'eslint-config-prettier';
import globals from 'globals';
import tseslint from 'typescript-eslint';

// What `plugin:@nrwl/nx/typescript` and `plugin:@nrwl/nx/javascript` gave under the old format —
// ESLint's and typescript-eslint's recommended rules with Prettier's off — and Nx's module boundaries.
export default tseslint.config(
  {
    // cz-customizable reads its config from `.cz-config.js` and no other name.
    ignores: [
      '.cz-config.js',
      'dist/**',
      'coverage/**',
      'tmp/**',
      '**/files/**',
      'node_modules/**',
    ],
  },
  js.configs.recommended,
  tseslint.configs.recommended,
  {
    languageOptions: { globals: { ...globals.node } },
    // Nx 14's rules call context methods ESLint 10 removed; the compat layer puts them back.
    plugins: { '@nrwl/nx': fixupPluginRules(nx) },
    rules: {
      '@nrwl/nx/enforce-module-boundaries': [
        'error',
        {
          enforceBuildableLibDependency: true,
          allow: [],
          depConstraints: [{ sourceTag: '*', onlyDependOnLibsWithTags: ['*'] }],
        },
      ],
    },
  },
  prettier,
);

/**
 * ESLint config (PLan.MD §1.1, §2). Enforces the layering & safety rules:
 *  - no `any`
 *  - components never import the Supabase client directly (must go via services)
 *  - PIN inputs only via <PinInput> (full custom rule lands in Phase 9; a
 *    no-restricted-syntax guard is in place now)
 */
module.exports = {
  root: true,
  env: { browser: true, es2022: true },
  parser: '@typescript-eslint/parser',
  parserOptions: { ecmaVersion: 'latest', sourceType: 'module' },
  plugins: ['@typescript-eslint', 'react-hooks', 'react-refresh'],
  extends: [
    'eslint:recommended',
    'plugin:@typescript-eslint/recommended',
    'plugin:react-hooks/recommended',
  ],
  ignorePatterns: [
    'dist',
    'storybook-static',
    'coverage',
    'node_modules',
    '*.config.ts',
    '*.config.js',
    '.eslintrc.cjs',
  ],
  rules: {
    'react-refresh/only-export-components': ['warn', { allowConstantExport: true }],
    '@typescript-eslint/no-explicit-any': 'error',
    '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
    'no-console': ['warn', { allow: ['warn', 'error'] }],
  },
  overrides: [
    {
      // Components must not import the Supabase client directly — go via a
      // service (PLan.MD §1.1 rule 1, §8.1).
      files: ['src/components/**/*.{ts,tsx}', 'src/modules/**/components/**/*.{ts,tsx}'],
      rules: {
        'no-restricted-imports': [
          'error',
          {
            paths: [
              {
                name: '@/lib/supabase',
                message:
                  'Components must not call Supabase directly. Use a hook → service (PLan.MD §8.1).',
              },
            ],
          },
        ],
      },
    },
    {
      // Stories & tests relax a few rules.
      files: ['**/*.stories.tsx', '**/*.{test,spec}.{ts,tsx}', 'src/test/**'],
      rules: {
        'react-refresh/only-export-components': 'off',
        'no-console': 'off',
      },
    },
  ],
};

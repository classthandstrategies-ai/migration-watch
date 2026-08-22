import js from '@eslint/js';
import globals from 'globals';
import react from 'eslint-plugin-react';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';

export default [
  // `._*` are macOS AppleDouble sidecar files, created automatically when the
  // repo sits on a non-HFS volume (exFAT, SMB). They shadow real sources —
  // `src/._App.jsx` next to `src/App.jsx` — and are binary, so linting them
  // fails to parse and buries genuine findings.
  { ignores: ['dist', 'node_modules', '**/._*'] },
  js.configs.recommended,
  {
    files: ['**/*.{js,jsx,mjs}'],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'module',
      globals: { ...globals.browser, ...globals.node },
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
    settings: { react: { version: 'detect' } },
    plugins: {
      react,
      'react-hooks': reactHooks,
      'react-refresh': reactRefresh,
    },
    rules: {
      // Mark JSX-referenced identifiers as used (ESLint core can't see JSX).
      'react/jsx-uses-vars': 'error',
      'react/jsx-uses-react': 'off', // not needed with the automatic JSX runtime
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'warn',
      'react-refresh/only-export-components': ['warn', { allowConstantExport: true }],
      // Allow intentionally-omitted destructured props and underscore-prefixed vars.
      'no-unused-vars': ['error', { varsIgnorePattern: '^_', ignoreRestSiblings: true }],
    },
  },
];

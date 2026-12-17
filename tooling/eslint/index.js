// Shared flat ESLint configuration for every app and package in the monorepo.
//
// Besides the usual TypeScript/React rules it encodes the architecture's
// package boundaries (see docs/ARCHITECTURE.md §5):
//   * platform-neutral packages must not import react-native, react-dom or MUI;
//   * ui-web must not import react-native, ui-native must not import the DOM kit;
//   * nobody deep-imports another package's private files (`@cm/x/src/...`);
//   * a feature may only import another feature through its public `index.ts`.
import js from '@eslint/js';
import reactHooks from 'eslint-plugin-react-hooks';
import globals from 'globals';
import tseslint from 'typescript-eslint';

const deepImportBan = {
  group: ['@cm/*/src/*', '@cm/*/src'],
  message: 'Import a package through its public entry point, not its private files.',
};

const crossFeatureBan = {
  group: [
    '**/features/*/api/*',
    '**/features/*/components/*',
    '**/features/*/hooks/*',
    '**/features/*/pages/*',
    '**/features/*/screens/*',
  ],
  message:
    "Features must not reach into another feature's internals. Import from the feature's index.ts.",
};

/** @type {Record<string, { patterns: object[]; paths?: object[] }>} */
const platformRules = {
  neutral: {
    patterns: [
      deepImportBan,
      {
        regex: '^(react-native|expo|@expo/|lucide-react-native)',
        caseSensitive: true,
        message: 'Shared packages are platform-neutral.',
      },
      {
        regex: '^(react-dom|@mui/|@emotion/|lucide-react$)',
        caseSensitive: true,
        message: 'Shared packages are platform-neutral.',
      },
    ],
  },
  web: {
    patterns: [
      deepImportBan,
      {
        regex: '^(react-native|expo|@expo/|lucide-react-native|@cm/ui-native)',
        caseSensitive: true,
        message: 'Web code must not import React Native modules.',
      },
    ],
  },
  native: {
    patterns: [
      deepImportBan,
      {
        regex: '^(react-dom|@mui/|@emotion/|lucide-react$|@cm/ui-web)',
        caseSensitive: true,
        message: 'Native code must not import DOM/web components.',
      },
    ],
  },
};

/**
 * @param {{ platform?: 'neutral' | 'web' | 'native'; react?: boolean; ignores?: string[] }} [options]
 */
export function createConfig(options = {}) {
  const { platform = 'neutral', react = false, ignores = [] } = options;
  const restricted = platformRules[platform];
  const withinFeatures = /** @type {const} */ ({
    files: ['**/features/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': ['error', { patterns: [...restricted.patterns, crossFeatureBan] }],
    },
  });

  return tseslint.config(
    {
      ignores: [
        'dist/**',
        'coverage/**',
        '.expo/**',
        'node_modules/**',
        '**/generated/**',
        ...ignores,
      ],
    },
    js.configs.recommended,
    ...tseslint.configs.recommended,
    {
      languageOptions: {
        ecmaVersion: 2023,
        sourceType: 'module',
        globals: { ...globals.es2023, ...(platform === 'web' ? globals.browser : {}) },
      },
      rules: {
        '@typescript-eslint/consistent-type-imports': [
          'error',
          { fixStyle: 'inline-type-imports' },
        ],
        '@typescript-eslint/no-unused-vars': [
          'error',
          { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
        ],
        '@typescript-eslint/no-explicit-any': 'error',
        'no-console': ['warn', { allow: ['warn', 'error'] }],
        eqeqeq: ['error', 'smart'],
        'no-restricted-imports': ['error', { patterns: restricted.patterns }],
      },
    },
    ...(react
      ? [
          {
            plugins: { 'react-hooks': reactHooks },
            rules: {
              'react-hooks/rules-of-hooks': 'error',
              'react-hooks/exhaustive-deps': 'warn',
            },
          },
        ]
      : []),
    withinFeatures,
    {
      files: ['**/*.test.{ts,tsx}', '**/__tests__/**', 'e2e/**', '**/*.config.{ts,js,mjs}'],
      rules: { 'no-console': 'off' },
    },
  );
}

export default createConfig();

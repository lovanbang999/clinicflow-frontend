import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';

// Dependencies point one way: app -> layouts -> features -> shared code.
const restrictImports = (files, patterns) => ({
  files,
  rules: { 'no-restricted-imports': ['error', { patterns }] },
});

const APP_LAYERS = {
  group: ['@/app/**', '@/layouts/**'],
  message: 'Features and shared code must not depend on routes or layouts.',
};

const FEATURE_PAGES = {
  group: ['@/features/*/pages/**'],
  message: 'Feature pages are entry points for routes in src/app only.',
};

// src/components/ui belongs to shadcn. What has a look of ours is taken from src/components/core.
const CORE_FIRST = {
  group: [
    'badge',
    'button',
    'calendar',
    'checkbox',
    'input',
    'label',
    'select',
    'switch',
    'textarea',
  ].map((name) => `@/components/ui/${name}`),
  message: 'Use the component of the same kind in src/components/core.',
};

const NO_FEATURES = {
  group: ['@/features/**'],
  message: 'Shared code must not depend on a feature.',
};

const architectureRules = [
  restrictImports(['src/{components,hooks,lib,types}/**/*.{ts,tsx}'], [APP_LAYERS, NO_FEATURES]),
  restrictImports(
    ['src/components/{clinic,shared}/**/*.{ts,tsx}'],
    [APP_LAYERS, NO_FEATURES, CORE_FIRST],
  ),
  restrictImports(['src/app/**/*.{ts,tsx}'], [CORE_FIRST]),
  restrictImports(['src/features/**/*.{ts,tsx}'], [APP_LAYERS, FEATURE_PAGES, CORE_FIRST]),
  restrictImports(
    ['src/features/*/api/**/*.{ts,tsx}'],
    [
      APP_LAYERS,
      {
        group: ['components', 'hooks', 'pages', 'store'].flatMap((folder) => [
          `@/features/*/${folder}/**`,
          `../${folder}/**`,
        ]),
        message: 'The API layer must not depend on UI or state.',
      },
    ],
  ),
  restrictImports(
    ['src/layouts/**/*.{ts,tsx}'],
    [
      { group: ['@/app/**'], message: 'Layouts must not depend on routes.' },
      FEATURE_PAGES,
      CORE_FIRST,
    ],
  ),
  {
    files: ['src/{app,features,layouts}/**/*.tsx', 'src/components/{clinic,shared}/**/*.tsx'],
    rules: {
      'no-restricted-syntax': [
        'error',
        {
          selector: 'JSXOpeningElement[name.name=/^(button|input|textarea|select)$/]',
          message:
            'Use a component from src/components/core, so that its look is changed in one place.',
        },
      ],
    },
  },
];

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  ...architectureRules,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    '.next/**',
    'out/**',
    'build/**',
    'next-env.d.ts',
  ]),
]);

export default eslintConfig;

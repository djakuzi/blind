import js from '@eslint/js';
import prettierConfig from 'eslint-config-prettier';
import globals from 'globals';
import pluginVue from 'eslint-plugin-vue';
import tseslint from 'typescript-eslint';

const unusedVars = ['error', { argsIgnorePattern: '^_' }];
const headlessImports = [
  '@capacitor/*',
  '@capawesome/*',
  '@capgo/*',
  'electron',
  'electron/*',
  'vue',
  'vue/*',
  'vue-router',
  'pinia',
  'three',
  'three/*',
  'node:*',
  '@/*',
  '**/apps/client/**',
  '**/apps/documentation/**',
];

const headlessRules = (extra = [], allowThreeMath = false) => ({
  'no-restricted-globals': ['error', 'window', 'document', 'navigator', 'localStorage', 'sessionStorage', 'requestAnimationFrame', 'cancelAnimationFrame'],
  'no-restricted-imports': [
    'error',
    {
      patterns: [
        {
          group: [...headlessImports.filter((pattern) => !allowThreeMath || !['three', 'three/*'].includes(pattern)), ...extra],
          message: 'Headless simulation must use portable public APIs.',
        },
        ...(allowThreeMath
          ? [
              {
                regex: '^three(?:$|/(?!src/math/(?:MathUtils|Vector2|Vector3)\\.js$))',
                message: 'Only the approved Three.js mathematical modules are allowed in this adapter.',
              },
            ]
          : []),
      ],
    },
  ],
});

export default tseslint.config(
  {
    ignores: ['**/dist/**', '**/dist-electron/**', '**/node_modules/**', '**/android/**', '**/ios/**', 'apps/documentation/**'],
  },
  {
    files: ['apps/client/**/*.{js,ts,vue}'],
    extends: [js.configs.recommended, ...tseslint.configs.recommended, ...pluginVue.configs['flat/essential'], prettierConfig],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: globals.browser,
      parserOptions: {
        parser: tseslint.parser,
      },
    },
    rules: {
      '@typescript-eslint/no-unused-vars': unusedVars,
      'vue/multi-word-component-names': 'off',
    },
  },
  {
    files: ['apps/client/electron/**/*.ts', 'apps/client/electron.vite.config.ts'],
    languageOptions: {
      globals: globals.node,
    },
  },
  {
    files: ['engine/src/**/*.ts', 'game/src/**/*.ts'],
    extends: [js.configs.recommended, ...tseslint.configs.recommended, prettierConfig],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
    },
    rules: {
      '@typescript-eslint/no-unused-vars': unusedVars,
      ...headlessRules(),
    },
  },
  {
    files: ['engine/src/**/*.ts'],
    rules: headlessRules(['@blind/game', '@blind/game/*', '**/game/src/**']),
  },
  {
    files: ['engine/src/math/adapters/three.ts'],
    rules: headlessRules(['@blind/game', '@blind/game/*', '**/game/src/**'], true),
  },
);

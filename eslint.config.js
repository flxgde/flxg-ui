// @ts-check
const eslint = require('@eslint/js');
const { defineConfig } = require('eslint/config');
const tseslint = require('typescript-eslint');
const angular = require('angular-eslint');

/** Signal-only rule: classic decorators are not allowed (see docs/CONVENTIONS.md). */
const BANNED_DECORATORS =
  'Input|Output|HostBinding|HostListener|ViewChild|ViewChildren|ContentChild|ContentChildren';

module.exports = defineConfig([
  {
    ignores: [
      'projects/ui/schematics/**/testing/**',
      'dist/**',
      'out-tsc/**',
      '.angular/**',
      'node_modules/**',
    ],
  },
  {
    files: ['**/*.ts'],
    extends: [
      eslint.configs.recommended,
      tseslint.configs.recommended,
      tseslint.configs.stylistic,
      angular.configs.tsRecommended,
    ],
    processor: angular.processInlineTemplates,
    rules: {
      // Small, maintainable files.
      'max-lines': ['error', { max: 150, skipBlankLines: true, skipComments: true }],
      'no-restricted-syntax': [
        'error',
        {
          selector: `Decorator[expression.callee.name=/^(${BANNED_DECORATORS})$/]`,
          message: 'Use signal APIs (input(), model(), output(), viewChild(), …) and host: {}.',
        },
      ],
      '@angular-eslint/prefer-signals': 'error',
      '@angular-eslint/prefer-on-push-component-change-detection': 'error',
      // Aliases are used on purpose for attribute-style inputs (aria-label, fxSize).
      '@angular-eslint/no-input-rename': 'off',
      '@typescript-eslint/no-empty-function': 'off',
    },
  },
  {
    files: ['projects/ui/**/*.ts'],
    rules: {
      '@angular-eslint/component-selector': [
        'error',
        { type: ['element', 'attribute'], prefix: 'fx', style: 'kebab-case' },
      ],
      '@angular-eslint/directive-selector': [
        'error',
        { type: 'attribute', prefix: 'fx', style: 'camelCase' },
      ],
    },
  },
  {
    files: ['projects/showcase/**/*.ts'],
    rules: {
      '@angular-eslint/component-selector': [
        'error',
        { type: 'element', prefix: 'sc', style: 'kebab-case' },
      ],
    },
  },
  {
    files: ['projects/ui/schematics/**/*.generated.ts'],
    rules: { 'max-lines': 'off' },
  },
  {
    files: ['**/*.spec.ts'],
    rules: {
      'max-lines': 'off',
      '@angular-eslint/component-selector': 'off',
      '@angular-eslint/prefer-on-push-component-change-detection': 'off',
    },
  },
  {
    files: ['**/*.html'],
    extends: [angular.configs.templateRecommended, angular.configs.templateAccessibility],
    rules: {
      '@angular-eslint/template/prefer-control-flow': 'error',
      '@angular-eslint/template/prefer-self-closing-tags': 'error',
      // fx-toggle wraps a role="switch" button inside its label.
      '@angular-eslint/template/label-has-associated-control': [
        'error',
        { controlComponents: ['button'] },
      ],
    },
  },
]);

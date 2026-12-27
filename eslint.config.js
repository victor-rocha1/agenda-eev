import js from '@eslint/js';
import acessibilidade from 'eslint-plugin-jsx-a11y';
import react from 'eslint-plugin-react';
import ganchos from 'eslint-plugin-react-hooks';
import { defineConfig, globalIgnores } from 'eslint/config';
import globals from 'globals';

export default defineConfig([
  globalIgnores(['dist']),
  js.configs.recommended,
  { languageOptions: { globals: globals.node } },
  {
    files: ['src/**/*.{js,jsx}'],
    extends: [
      react.configs.flat.recommended,
      react.configs.flat['jsx-runtime'],
      ganchos.configs.flat.recommended,
      acessibilidade.flatConfigs.recommended,
    ],
    languageOptions: { globals: globals.browser },
    settings: { react: { version: 'detect' } },
    rules: {
      'react/prop-types': 'off',
      // Serve para tirar um campo: const { ordem, ...item } = linha.
      'no-unused-vars': ['error', { ignoreRestSiblings: true }],
      // O texto de um controle com explicação fica alguns elementos abaixo do label.
      'jsx-a11y/label-has-associated-control': ['error', { depth: 5 }],
    },
  },
]);

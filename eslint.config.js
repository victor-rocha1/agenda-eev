import js from '@eslint/js';
import acessibilidade from 'eslint-plugin-jsx-a11y';
import ganchos from 'eslint-plugin-react-hooks';
import { defineConfig, globalIgnores } from 'eslint/config';
import globals from 'globals';
import ts from 'typescript-eslint';

export default defineConfig([
  globalIgnores(['dist']),
  js.configs.recommended,
  ts.configs.strict,
  {
    files: ['src/**/*.{ts,tsx}'],
    extends: [ganchos.configs.flat.recommended, acessibilidade.flatConfigs.recommended],
    languageOptions: { globals: globals.browser },
  },
]);

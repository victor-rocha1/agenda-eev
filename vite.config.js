import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { loadEnv } from 'vite';
import { defineConfig } from 'vitest/config';
import { conferirChaves } from './ferramentas/conferir-chaves.js';

export default defineConfig(({ mode }) => {
  // Só o que começa com VITE_ chega ao navegador. Aqui a montagem para se for uma chave secreta.
  conferirChaves(loadEnv(mode, process.cwd(), 'VITE_'));

  return {
    plugins: [react(), tailwindcss()],
    test: {
      environment: 'jsdom',
      setupFiles: './src/testes/preparar.js',
    },
  };
});

import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { loadEnv } from 'vite';
import { defineConfig } from 'vitest/config';
import { conferirChaves, conferirObrigatorias } from './ferramentas/conferir-chaves.js';

export default defineConfig(({ mode }) => {
  // Só o que começa com VITE_ chega ao navegador. Aqui a montagem para se for uma chave secreta.
  const variaveis = loadEnv(mode, process.cwd(), 'VITE_');
  conferirChaves(variaveis);
  if (mode !== 'test') conferirObrigatorias(variaveis);

  return {
    plugins: [react(), tailwindcss()],
    test: {
      environment: 'jsdom',
      setupFiles: './src/testes/preparar.js',
      // Os testes nunca encostam no Supabase de verdade, mesmo com o .env preenchido.
      env: {
        VITE_SUPABASE_URL: 'http://localhost',
        VITE_SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_teste',
      },
    },
  };
});

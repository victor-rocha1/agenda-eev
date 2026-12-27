import { mkdir, writeFile } from 'node:fs/promises';
import { runnerImport } from 'vite';
import { criarBanco, listarMigracoes } from '../supabase/testes/banco.js';
import { descreverBanco } from './descrever-banco.js';

// O calendário é código do site, que só o Vite sabe abrir.
const { montarInstalacao } = (await runnerImport('./ferramentas/montar-instalacao.js')).module;

const banco = await criarBanco();
const texto = await descreverBanco(banco, await listarMigracoes());
await mkdir(new URL('../docs/', import.meta.url), { recursive: true });
await writeFile(new URL('../docs/banco.md', import.meta.url), texto);
await banco.close();
await writeFile(new URL('../supabase/instalacao.sql', import.meta.url), await montarInstalacao());
console.log('Gravados: docs/banco.md e supabase/instalacao.sql');

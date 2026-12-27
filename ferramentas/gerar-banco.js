import { writeFile } from 'node:fs/promises';
import { criarBanco, listarMigracoes } from '../supabase/testes/banco.js';
import { descreverBanco } from './descrever-banco.js';

const banco = await criarBanco();
const texto = await descreverBanco(banco, await listarMigracoes());
await writeFile(new URL('../docs/banco.md', import.meta.url), texto);
await banco.close();
console.log('Documento gravado em docs/banco.md');

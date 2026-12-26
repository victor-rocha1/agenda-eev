import { writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { criarBanco } from '../supabase/testes/banco.ts';
import { gerarTipos } from './tipos-do-banco.ts';

const destino = fileURLToPath(new URL('../src/banco/tipos.ts', import.meta.url));
const banco = await criarBanco();
await writeFile(destino, await gerarTipos(banco, destino));
await banco.close();
console.log('Tipos gravados em src/banco/tipos.ts');

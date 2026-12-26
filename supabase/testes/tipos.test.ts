// @vitest-environment node
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { expect, it } from 'vitest';
import { gerarTipos } from '../../ferramentas/tipos-do-banco';
import { criarBanco } from './banco';

it('os tipos do TypeScript estão iguais ao banco (se falhar, rode "npm run tipos")', async () => {
  const destino = fileURLToPath(new URL('../../src/banco/tipos.ts', import.meta.url));
  const banco = await criarBanco();
  const gerado = await gerarTipos(banco, destino);
  await banco.close();
  const gravado = (await readFile(destino, 'utf8')).replaceAll('\r\n', '\n');
  expect(gravado).toBe(gerado);
}, 60_000);

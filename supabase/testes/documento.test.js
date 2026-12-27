// @vitest-environment node
import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { afterAll, beforeAll, expect, it } from 'vitest';
import { descreverBanco } from '../../ferramentas/descrever-banco';
import { criarBanco, listarMigracoes } from './banco';

const DOCUMENTO = new URL('../../docs/banco.md', import.meta.url);

let banco;
beforeAll(async () => {
  banco = await criarBanco();
}, 60_000);
afterAll(() => banco.close());

// A pasta docs fica fora do git: em uma cópia nova do projeto ainda não há o que comparar.
it.skipIf(!existsSync(DOCUMENTO))(
  'docs/banco.md está igual ao banco (se falhar, rode "npm run banco")',
  async () => {
    const gravado = await readFile(DOCUMENTO, 'utf8');
    expect(gravado.replaceAll('\r\n', '\n')).toBe(
      await descreverBanco(banco, await listarMigracoes()),
    );
  },
);

it('toda tabela, coluna e função diz para que serve', async () => {
  const { rows } = await banco.query(`
    select c.relname || coalesce('.' || a.attname, '') as nome from pg_class c
    left join pg_attribute a on a.attrelid = c.oid and a.attnum > 0 and not a.attisdropped
    where c.relnamespace = 'public'::regnamespace and c.relkind = 'r'
      and (obj_description(c.oid, 'pg_class') is null or col_description(c.oid, a.attnum) is null)
    union all
    select proname::text from pg_proc
    where pronamespace = 'public'::regnamespace and obj_description(oid, 'pg_proc') is null`);
  expect(rows).toEqual([]);
});

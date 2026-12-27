import { readdir, readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { PGlite } from '@electric-sql/pglite';

const pasta = fileURLToPath(new URL('..', import.meta.url));

/** Na ordem em que rodam. */
export async function listarMigracoes() {
  const arquivos = await readdir(`${pasta}/migrations`);
  return arquivos.filter((nome) => nome.endsWith('.sql')).sort();
}

/** Postgres vazio, na memória, com as migrações aplicadas na ordem. Não precisa instalar nada. */
export async function criarBanco() {
  const banco = new PGlite();
  await banco.exec(await readFile(`${pasta}/testes/supabase-simulado.sql`, 'utf8'));
  for (const nome of await listarMigracoes()) {
    await banco.exec(await readFile(`${pasta}/migrations/${nome}`, 'utf8'));
  }
  return banco;
}

export async function aplicarExemplos(banco) {
  await banco.exec(await readFile(`${pasta}/testes/exemplos.sql`, 'utf8'));
}

/**
 * Executa como o site executaria: visitante quando não há pessoa, ou logado com o id dela.
 * No fim desfaz tudo, para um teste não atrapalhar o outro.
 */
export async function como(banco, pessoa, acao) {
  await banco.exec('begin');
  try {
    await banco.query(`select set_config('request.jwt.claims', $1, true)`, [
      pessoa ? JSON.stringify({ sub: pessoa, role: 'authenticated' }) : '',
    ]);
    await banco.exec(`set local role ${pessoa ? 'authenticated' : 'anon'}`);
    return await acao((sql, valores) => banco.query(sql, valores));
  } finally {
    await banco.exec('rollback');
  }
}

/** Dá papéis a uma pessoa, direto na tabela. Quem não tem nenhum vê o mesmo que o visitante. */
export async function darPapeis(banco, pessoa, ...papeis) {
  await banco.query(
    'insert into usuarios_papeis (usuario_id, papel) select $1, unnest($2::text[])',
    [pessoa, papeis],
  );
}

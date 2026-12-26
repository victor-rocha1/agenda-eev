import { readdir, readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { PGlite, type Results } from '@electric-sql/pglite';

const pasta = fileURLToPath(new URL('..', import.meta.url));

/** Postgres vazio, na memória, com as migrações aplicadas na ordem. Não precisa instalar nada. */
export async function criarBanco(): Promise<PGlite> {
  const banco = new PGlite();
  await banco.exec(await readFile(`${pasta}/testes/supabase-simulado.sql`, 'utf8'));
  const migracoes = (await readdir(`${pasta}/migrations`)).filter((nome) => nome.endsWith('.sql'));
  for (const nome of migracoes.sort()) {
    await banco.exec(await readFile(`${pasta}/migrations/${nome}`, 'utf8'));
  }
  return banco;
}

export async function aplicarExemplos(banco: PGlite): Promise<void> {
  await banco.exec(await readFile(`${pasta}/seed.sql`, 'utf8'));
}

type Consultar = <T>(sql: string, valores?: unknown[]) => Promise<Results<T>>;

/**
 * Executa como o site executaria: visitante quando não há pessoa, ou logado com o id dela.
 * No fim desfaz tudo, para um teste não atrapalhar o outro.
 */
export async function como<T>(
  banco: PGlite,
  pessoa: string | null,
  acao: (consultar: Consultar) => Promise<T>,
): Promise<T> {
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

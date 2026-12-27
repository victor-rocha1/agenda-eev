// @vitest-environment node
import type { PGlite } from '@electric-sql/pglite';
import { beforeEach, describe, expect, it } from 'vitest';
import { como, criarBanco } from './banco';

let banco: PGlite;
beforeEach(async () => {
  banco = await criarBanco();
});

async function criarPessoa(email: string, papel: string | null = null): Promise<string> {
  const { rows } = await banco.query<{ id: string }>(
    'insert into auth.users (email) values ($1) returning id',
    [email],
  );
  const id = rows[0]?.id ?? '';
  await banco.query('update usuarios set papel = $1 where id = $2', [papel, id]);
  return id;
}

/** Diferente de "como", grava de verdade, para conferir o que sobrou depois. */
async function excluirConta(pessoa: string) {
  await banco.transaction(async (transacao) => {
    await transacao.query(`select set_config('request.jwt.claims', $1, true)`, [
      JSON.stringify({ sub: pessoa, role: 'authenticated' }),
    ]);
    await transacao.exec('set local role authenticated');
    await transacao.query('select excluir_minha_conta()');
  });
}

const contar = async (sql: string) =>
  (await banco.query<{ total: number }>(`select count(*)::int as total from ${sql}`)).rows[0]
    ?.total;

describe('excluir a própria conta', () => {
  it.each([null, 'eev02'])('apaga só o login e a linha de quem pediu (papel %s)', async (papel) => {
    const pessoa = await criarPessoa('sai@exemplo.com', papel);
    await criarPessoa('fica@exemplo.com');
    await excluirConta(pessoa);
    const { rows } = await banco.query('select email from usuarios');
    expect(rows).toEqual([{ email: 'fica@exemplo.com' }]);
    expect(await contar('auth.users')).toBe(1);
  });

  it('mantém o nome nas escalas antigas e o histórico', async () => {
    const pessoa = await criarPessoa('sai@exemplo.com', 'eev02');
    await banco.exec(`
      insert into compromissos (titulo, tipo, data, hora_inicio, local)
      values ('Missa', 'missa', '2026-01-01', '19:00', 'Matriz')`);
    await banco.query(
      `insert into escala (compromisso_id, usuario_id, nome, ordem) select id, $1, 'Ana', 1 from compromissos`,
      [pessoa],
    );
    await excluirConta(pessoa);
    const { rows } = await banco.query('select nome, usuario_id from escala');
    expect(rows).toEqual([{ nome: 'Ana', usuario_id: null }]);
    expect(await contar('registros')).toBe(1);
  });

  it('recusa o último admin e não apaga nada', async () => {
    const pessoa = await criarPessoa('admin@exemplo.com', 'eevadm');
    await expect(excluirConta(pessoa)).rejects.toMatchObject({ hint: 'ultimo_admin' });
    expect(await contar('auth.users')).toBe(1);
    expect(await contar('usuarios')).toBe(1);
  });

  it('deixa um admin sair quando existe outro', async () => {
    const pessoa = await criarPessoa('admin@exemplo.com', 'eevadm');
    await criarPessoa('outro@exemplo.com', 'eevadm');
    await excluirConta(pessoa);
    expect(await contar('usuarios')).toBe(1);
  });

  it('não pode ser usada pelo visitante', async () => {
    await expect(
      como(banco, null, (consultar) => consultar('select excluir_minha_conta()')),
    ).rejects.toThrow(/permission denied/);
  });
});

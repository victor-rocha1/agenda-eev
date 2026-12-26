// @vitest-environment node
import type { PGlite } from '@electric-sql/pglite';
import { afterAll, beforeAll, expect, it } from 'vitest';
import { como, criarBanco } from './banco';

let banco: PGlite;
let admin = '';
beforeAll(async () => {
  banco = await criarBanco();
  const { rows } = await banco.query<{ id: string }>(
    `insert into auth.users (email) values ('admin@exemplo.com') returning id`,
  );
  admin = rows[0]?.id ?? '';
  await banco.query(`update usuarios set papel = 'eevadm'`);
}, 60_000);
afterAll(() => banco.close());

it('guarda pessoa, ação, título do momento e horário, e sobrevive à exclusão', async () => {
  const registros = await como(banco, admin, async (consultar) => {
    for (const sql of [
      `insert into compromissos (titulo, tipo, data, hora_inicio, local)
       values ('Missa', 'missa', '2026-12-27', '19:00', 'Matriz')`,
      `update compromissos set titulo = 'Missa da Juventude'`,
      `update compromissos set titulo = titulo`,
      `update compromissos set status = 'cancelado', motivo_cancelamento = 'Chuva'`,
      `update compromissos set motivo_cancelamento = 'Chuva forte'`,
      `update compromissos set status = 'ativo', motivo_cancelamento = null`,
      'delete from compromissos',
    ])
      await consultar(sql);
    // O site não lê a tabela. A conferência volta a ser o dono do banco.
    await consultar('reset role');
    return (
      await consultar(
        `select usuario_id, acao, titulo, criado_em is not null as tem_horario
         from registros order by id`,
      )
    ).rows;
  });
  const linha = (acao: string, titulo = 'Missa da Juventude') => ({
    usuario_id: admin,
    acao,
    titulo,
    tem_horario: true,
  });
  expect(registros).toEqual([
    linha('criou', 'Missa'),
    linha('alterou'),
    linha('cancelou'),
    linha('alterou'),
    linha('reativou'),
    linha('excluiu'),
  ]);
});

it('registra sem pessoa quando a mudança é feita no painel do banco', async () => {
  await banco.query(
    `insert into compromissos (titulo, tipo, data, hora_inicio, local)
     values ('Missa', 'missa', '2026-12-27', '19:00', 'Matriz')`,
  );
  expect((await banco.query('select usuario_id, acao from registros')).rows).toEqual([
    { usuario_id: null, acao: 'criou' },
  ]);
});

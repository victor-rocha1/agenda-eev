// @vitest-environment node
import type { PGlite } from '@electric-sql/pglite';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { como, criarBanco } from './banco';

let banco: PGlite;
const pessoas = { visitante: null, comum: '', musica: '', admin: '' } as {
  visitante: null;
  comum: string;
  musica: string;
  admin: string;
};
type Pessoa = keyof typeof pessoas;

const SEM_PERMISSAO = /permission denied/;
const RECUSADO_PELA_REGRA = /row-level security/;
const ids: Record<string, string> = {};

beforeAll(async () => {
  banco = await criarBanco();
  for (const [pessoa, papel] of [
    ['comum', null],
    ['musica', 'eev02'],
    ['admin', 'eevadm'],
  ] as const) {
    const { rows } = await banco.query<{ id: string }>(
      `insert into auth.users (email) values ($1) returning id`,
      [`${pessoa}@exemplo.com`],
    );
    pessoas[pessoa] = rows[0]?.id ?? '';
    await banco.query('update usuarios set papel = $1 where id = $2', [papel, pessoas[pessoa]]);
  }
  for (const [titulo, tipo, participantes] of [
    ['Missa', 'missa', null],
    ['Louvor', 'noite_louvor', null],
    ['Missão', 'missao', null],
    ['Intercessão', 'intercessao', null],
    ['Ensaio', 'ensaio', null],
    ['Reunião de todos', 'reuniao', 'todos'],
    ['Reunião da música', 'reuniao', 'musica'],
    ['Reunião da administração', 'reuniao', 'administracao'],
  ]) {
    const { rows } = await banco.query<{ id: string }>(
      `insert into compromissos (titulo, tipo, participantes, data, hora_inicio, local, exige_preparo)
       values ($1, $2, $3, '2026-12-27', '19:00', 'Matriz', true) returning id`,
      [titulo, tipo, participantes],
    );
    ids[titulo as string] = rows[0]?.id ?? '';
  }
  // O Ensaio já foi Missa: a escala e o repertório dele continuam guardados.
  for (const titulo of ['Missa', 'Ensaio']) {
    await banco.query(`insert into escala (compromisso_id, nome, ordem) values ($1, 'Ana', 1)`, [
      ids[titulo],
    ]);
    await banco.query(`insert into repertorios (compromisso_id, modelo) values ($1, 'missa')`, [
      ids[titulo],
    ]);
    await banco.query(
      `with b as (insert into blocos (compromisso_id, nome, ordem) values ($1, 'Entrada', 1) returning id)
       insert into musicas (bloco_id, nome, ordem) select id, 'Kyrie', 1 from b`,
      [ids[titulo]],
    );
  }
}, 60_000);
afterAll(() => banco.close());

const linhas = (pessoa: Pessoa, sql: string, valores?: unknown[]) =>
  como(banco, pessoas[pessoa], async (consultar) => (await consultar(sql, valores)).rows);
/** Quantas linhas o comando mudou. A RLS não dá erro: ela só não encontra a linha. */
const mudou = (pessoa: Pessoa, sql: string, valores?: unknown[]) =>
  como(banco, pessoas[pessoa], async (consultar) => (await consultar(sql, valores)).affectedRows);
const titulos = async (pessoa: Pessoa, origem: string) =>
  (await linhas(pessoa, `select titulo from ${origem} order by titulo`)).map(
    (linha) => (linha as { titulo: string }).titulo,
  );

const PUBLICOS = ['Intercessão', 'Louvor', 'Missa', 'Missão', 'Reunião de todos'];
const TODAS: Pessoa[] = ['visitante', 'comum', 'musica', 'admin'];
const DA_MUSICA = ['escala', 'repertorios', 'blocos', 'musicas'];

describe('toda tabela', () => {
  it('tem RLS ligada', async () => {
    const { rows } = await banco.query(
      `select relname from pg_class
       where relnamespace = 'public'::regnamespace and relkind = 'r' and not relrowsecurity`,
    );
    expect(rows).toEqual([]);
  });

  it('o visitante só tem acesso à agenda_publica, e só de leitura', async () => {
    const { rows } = await banco.query(
      `select table_name, privilege_type from information_schema.role_table_grants
       where grantee in ('anon', 'PUBLIC') and table_schema = 'public'`,
    );
    expect(rows).toEqual([{ table_name: 'agenda_publica', privilege_type: 'SELECT' }]);
  });

  it('ninguém logado esvazia tabelas, o que passaria por cima da RLS', async () => {
    const { rows } = await banco.query(
      `select table_name from information_schema.role_table_grants
       where grantee = 'authenticated' and table_schema = 'public' and privilege_type = 'TRUNCATE'`,
    );
    expect(rows).toEqual([]);
  });

  it('o site só executa as funções liberadas', async () => {
    const { rows } = await banco.query(
      `select p.proname, r.papel from pg_proc p, (values ('anon'), ('authenticated')) r(papel)
       where p.pronamespace = 'public'::regnamespace
         and has_function_privilege(r.papel, p.oid, 'execute')
       order by p.proname`,
    );
    expect(rows).toEqual([
      { proname: 'eh_admin', papel: 'authenticated' },
      { proname: 'eh_musico', papel: 'authenticated' },
      { proname: 'excluir_minha_conta', papel: 'authenticated' },
      { proname: 'listar_musicos', papel: 'authenticated' },
      { proname: 'salvar_musica', papel: 'authenticated' },
    ]);
  });
});

describe('agenda_publica', () => {
  it.each(TODAS)('%s vê os mesmos compromissos públicos', async (pessoa) => {
    expect(await titulos(pessoa, 'agenda_publica')).toEqual(PUBLICOS);
  });

  it('não traz exige_preparo nem participantes', async () => {
    const [linha] = await linhas('visitante', 'select * from agenda_publica limit 1');
    expect(Object.keys(linha as object)).toEqual([
      'id',
      'titulo',
      'tipo',
      'data',
      'hora_inicio',
      'hora_fim',
      'local',
      'descricao',
      'status',
      'motivo_cancelamento',
    ]);
    await expect(linhas('visitante', 'select exige_preparo from agenda_publica')).rejects.toThrow(
      /does not exist/,
    );
  });

  it.each(TODAS)('%s não altera a tabela por meio da visão', async (pessoa) => {
    for (const sql of [
      `update agenda_publica set titulo = 'x'`,
      'delete from agenda_publica',
      `insert into agenda_publica (titulo, tipo, data, hora_inicio, local)
       values ('x', 'missa', '2026-12-27', '19:00', 'x')`,
    ])
      await expect(linhas(pessoa, sql)).rejects.toThrow(SEM_PERMISSAO);
  });
});

describe('compromissos', () => {
  it('o visitante não lê a tabela', async () => {
    await expect(linhas('visitante', 'select * from compromissos')).rejects.toThrow(SEM_PERMISSAO);
  });

  it('o usuário comum não vê nenhum', async () => {
    expect(await titulos('comum', 'compromissos')).toEqual([]);
  });

  it('a música vê todos, menos a reunião da administração', async () => {
    expect(await titulos('musica', 'compromissos')).toEqual(
      [...PUBLICOS, 'Ensaio', 'Reunião da música'].sort(),
    );
  });

  it('o admin vê todos', async () => {
    expect(await titulos('admin', 'compromissos')).toHaveLength(8);
  });

  const INCLUIR = `insert into compromissos (titulo, tipo, data, hora_inicio, local)
                   values ('Novo', 'missa', '2026-12-28', '19:00', 'Matriz')`;

  it.each(['comum', 'musica'] as const)('%s não cria, não altera e não exclui', async (pessoa) => {
    await expect(mudou(pessoa, INCLUIR)).rejects.toThrow(RECUSADO_PELA_REGRA);
    expect(await mudou(pessoa, `update compromissos set titulo = 'x'`)).toBe(0);
    expect(await mudou(pessoa, 'delete from compromissos')).toBe(0);
  });

  it('o admin cria, altera e exclui', async () => {
    expect(await mudou('admin', INCLUIR)).toBe(1);
    expect(await mudou('admin', `update compromissos set titulo = 'x'`)).toBe(8);
    expect(await mudou('admin', 'delete from compromissos')).toBe(8);
  });
});

describe.each(DA_MUSICA)('%s', (tabela) => {
  it('o visitante não lê', async () => {
    await expect(linhas('visitante', `select * from ${tabela}`)).rejects.toThrow(SEM_PERMISSAO);
  });

  it('o usuário comum não vê nem apaga nada', async () => {
    expect(await linhas('comum', `select * from ${tabela}`)).toEqual([]);
    expect(await mudou('comum', `delete from ${tabela}`)).toBe(0);
  });

  it.each(['musica', 'admin'] as const)(
    '%s vê e altera só o que é de Missa, Noite de Louvor ou Missão',
    async (pessoa) => {
      expect(await linhas(pessoa, `select * from ${tabela}`)).toHaveLength(1);
      expect(await mudou(pessoa, `delete from ${tabela}`)).toBe(1);
    },
  );
});

describe('escala e repertório', () => {
  const incluirNaEscala = (pessoa: Pessoa, titulo: string) =>
    mudou(pessoa, `insert into escala (compromisso_id, nome, ordem) values ($1, 'Beto', 2)`, [
      ids[titulo],
    ]);

  it('a música monta a escala da Missa', async () => {
    expect(await incluirNaEscala('musica', 'Missa')).toBe(1);
  });

  it('o usuário comum não escreve na escala', async () => {
    await expect(incluirNaEscala('comum', 'Missa')).rejects.toThrow(RECUSADO_PELA_REGRA);
  });

  it.each(['Ensaio', 'Reunião da administração'])('ninguém monta escala em %s', async (titulo) => {
    for (const pessoa of ['musica', 'admin'] as const)
      await expect(incluirNaEscala(pessoa, titulo)).rejects.toThrow(RECUSADO_PELA_REGRA);
  });

  it('a música não leva a escala para um compromisso em que ela não existe', async () => {
    await expect(
      mudou('musica', 'update escala set compromisso_id = $1', [ids.Ensaio]),
    ).rejects.toThrow(RECUSADO_PELA_REGRA);
  });
});

describe('usuarios', () => {
  it('o visitante não lê', async () => {
    await expect(linhas('visitante', 'select * from usuarios')).rejects.toThrow(SEM_PERMISSAO);
  });

  it.each(['comum', 'musica', 'admin'] as const)('%s só vê o próprio e-mail', async (pessoa) => {
    expect(await linhas(pessoa, 'select email from usuarios')).toEqual([
      { email: `${pessoa}@exemplo.com` },
    ]);
  });

  it.each(['comum', 'musica', 'admin'] as const)(
    '%s muda só o próprio nome, e nunca o papel, o e-mail ou outra pessoa',
    async (pessoa) => {
      expect(await mudou(pessoa, `update usuarios set nome = 'Novo'`)).toBe(1);
      for (const sql of [
        `update usuarios set papel = 'eevadm'`,
        'update usuarios set papel = null',
        `update usuarios set nome = 'Novo', papel = 'eevadm'`,
        `update usuarios set email = 'x@exemplo.com'`,
        `insert into usuarios (id, email, nome, papel) values (gen_random_uuid(), 'x', 'x', 'eevadm')`,
        'delete from usuarios',
      ])
        await expect(mudou(pessoa, sql)).rejects.toThrow(SEM_PERMISSAO);
    },
  );
});

describe('registros', () => {
  it.each(TODAS)('%s não lê nem altera', async (pessoa) => {
    for (const sql of [
      'select * from registros',
      'delete from registros',
      `update registros set titulo = 'x'`,
      `insert into registros (acao, compromisso_id, titulo) values ('criou', gen_random_uuid(), 'x')`,
    ])
      await expect(linhas(pessoa, sql)).rejects.toThrow(SEM_PERMISSAO);
  });
});

describe('mudança de papel', () => {
  it('vale na consulta seguinte, sem novo login', async () => {
    await banco.query('update usuarios set papel = null where id = $1', [pessoas.musica]);
    expect(await titulos('musica', 'compromissos')).toEqual([]);
    await banco.query(`update usuarios set papel = 'eev02' where id = $1`, [pessoas.musica]);
    expect(await titulos('musica', 'compromissos')).toHaveLength(7);
  });
});

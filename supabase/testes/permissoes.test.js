// @vitest-environment node
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { como, criarBanco, darPapeis } from './banco';

let banco;
const pessoas = { visitante: null, comum: '', membro: '', musica: '', admin: '' };

const SEM_PERMISSAO = /permission denied/;
const RECUSADO_PELA_REGRA = /row-level security/;
const ids = {};

beforeAll(async () => {
  banco = await criarBanco();
  for (const [pessoa, papeis] of [
    ['comum', []],
    ['membro', ['eev01']],
    ['musica', ['eev02']],
    ['admin', ['eevadm']],
  ]) {
    const { rows } = await banco.query(`insert into auth.users (email) values ($1) returning id`, [
      `${pessoa}@exemplo.com`,
    ]);
    pessoas[pessoa] = rows[0]?.id ?? '';
    await darPapeis(banco, pessoas[pessoa], ...papeis);
  }
  for (const [titulo, tipo, quem_ve] of [
    ['Missa', 'missa', 'todos'],
    ['Missa da escala', 'missa', 'musica'],
    ['Louvor', 'noite_louvor', null],
    ['Missão', 'missao', null],
    ['Intercessão', 'intercessao', null],
    ['Retiro', 'evento', null],
    ['Ensaio', 'ensaio', null],
    ['Reunião de todos', 'reuniao', 'todos'],
    ['Reunião dos membros', 'reuniao', 'membros'],
    ['Reunião da música', 'reuniao', 'musica'],
    ['Reunião da administração', 'reuniao', 'lideranca'],
  ]) {
    const { rows } = await banco.query(
      `insert into compromissos (titulo, tipo, quem_ve, data, hora_inicio, local, exige_preparo)
       values ($1, $2, $3, '2026-12-27', '19:00', 'Matriz', true) returning id`,
      [titulo, tipo, quem_ve],
    );
    ids[titulo] = rows[0]?.id ?? '';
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

const linhas = (pessoa, sql, valores) =>
  como(banco, pessoas[pessoa], async (consultar) => (await consultar(sql, valores)).rows);
/** Quantas linhas o comando mudou. A RLS não dá erro: ela só não encontra a linha. */
const mudou = (pessoa, sql, valores) =>
  como(banco, pessoas[pessoa], async (consultar) => (await consultar(sql, valores)).affectedRows);
const titulos = async (pessoa, origem) =>
  (await linhas(pessoa, `select titulo from ${origem} order by titulo`)).map(
    (linha) => linha.titulo,
  );

const PUBLICOS = ['Louvor', 'Missa', 'Missão', 'Retiro', 'Reunião de todos'];
const DOS_MEMBROS = [...PUBLICOS, 'Intercessão', 'Reunião dos membros'].sort();
const TODAS = ['visitante', 'comum', 'membro', 'musica', 'admin'];
const DA_MUSICA = ['escala', 'repertorios', 'blocos', 'musicas'];

describe('toda tabela', () => {
  it('tem RLS ligada', async () => {
    const { rows } = await banco.query(
      `select relname from pg_class
       where relnamespace = 'public'::regnamespace and relkind = 'r' and not relrowsecurity`,
    );
    expect(rows).toEqual([]);
  });

  it('o visitante só tem acesso à agenda_publica e aos textos, e só de leitura', async () => {
    const { rows } = await banco.query(
      `select table_name, privilege_type from information_schema.role_table_grants
       where grantee in ('anon', 'PUBLIC') and table_schema = 'public'
       order by table_name`,
    );
    expect(rows).toEqual([
      { table_name: 'agenda_publica', privilege_type: 'SELECT' },
      { table_name: 'textos', privilege_type: 'SELECT' },
    ]);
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
       order by p.proname, r.papel`,
    );
    expect(rows).toEqual([
      { proname: 'excluir_minha_conta', papel: 'authenticated' },
      { proname: 'listar_musicos', papel: 'authenticated' },
      { proname: 'meu_acesso', papel: 'authenticated' },
      { proname: 'mudar_papeis', papel: 'authenticated' },
      { proname: 'pode', papel: 'anon' },
      { proname: 'pode', papel: 'authenticated' },
      { proname: 'salvar_musica', papel: 'authenticated' },
      { proname: 'salvar_permissoes', papel: 'authenticated' },
    ]);
  });
});

describe('agenda_publica', () => {
  it.each(['visitante', 'comum'])('%s sem papel vê só o que é para todos', async (pessoa) => {
    expect(await titulos(pessoa, 'agenda_publica')).toEqual(PUBLICOS);
  });

  it.each(['membro', 'musica', 'admin'])('%s vê também o dos membros', async (pessoa) => {
    expect(await titulos(pessoa, 'agenda_publica')).toEqual(DOS_MEMBROS);
  });

  it('não traz exige_preparo nem quem_ve', async () => {
    const [linha] = await linhas('visitante', 'select * from agenda_publica limit 1');
    expect(Object.keys(linha)).toEqual([
      'id',
      'titulo',
      'tipo',
      'nome_da_tag',
      'cor_da_tag',
      'data',
      'hora_inicio',
      'hora_fim',
      'local',
      'endereco',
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
      await expect(linhas(pessoa, sql)).rejects.toThrow(/permission denied|cannot/);
  });
});

describe('compromissos', () => {
  it('o visitante não lê a tabela', async () => {
    await expect(linhas('visitante', 'select * from compromissos')).rejects.toThrow(SEM_PERMISSAO);
  });

  it.each(['comum', 'membro'])('%s não vê nenhum', async (pessoa) => {
    expect(await titulos(pessoa, 'compromissos')).toEqual([]);
  });

  it('a música vê todos, menos a reunião da administração', async () => {
    expect(await titulos('musica', 'compromissos')).toEqual(
      [...DOS_MEMBROS, 'Ensaio', 'Missa da escala', 'Reunião da música'].sort(),
    );
  });

  it('o admin vê todos', async () => {
    expect(await titulos('admin', 'compromissos')).toHaveLength(11);
  });

  const INCLUIR = `insert into compromissos (titulo, tipo, quem_ve, data, hora_inicio, local)
                   values ('Novo', 'missa', 'todos', '2026-12-28', '19:00', 'Matriz')`;

  it.each(['comum', 'musica'])('%s não cria, não altera e não exclui', async (pessoa) => {
    await expect(mudou(pessoa, INCLUIR)).rejects.toThrow(RECUSADO_PELA_REGRA);
    expect(await mudou(pessoa, `update compromissos set titulo = 'x'`)).toBe(0);
    expect(await mudou(pessoa, 'delete from compromissos')).toBe(0);
  });

  it('o admin cria, altera e exclui', async () => {
    expect(await mudou('admin', INCLUIR)).toBe(1);
    expect(await mudou('admin', `update compromissos set titulo = 'x'`)).toBe(11);
    expect(await mudou('admin', 'delete from compromissos')).toBe(11);
  });
});

describe.each(DA_MUSICA)('%s', (tabela) => {
  it('o visitante não lê', async () => {
    await expect(linhas('visitante', `select * from ${tabela}`)).rejects.toThrow(SEM_PERMISSAO);
  });

  it('o usuário comum não vê nada', async () => {
    expect(await linhas('comum', `select * from ${tabela}`)).toEqual([]);
  });

  it.each(['musica', 'admin'])('%s vê só o que é de tag com repertório', async (pessoa) => {
    expect(await linhas(pessoa, `select * from ${tabela}`)).toHaveLength(1);
  });

  it.each(['comum', 'musica', 'admin'])('%s só grava por salvar_musica', async (pessoa) => {
    for (const sql of [
      `insert into ${tabela} default values`,
      `update ${tabela} set compromisso_id = null`.replace(
        'compromisso_id',
        tabela === 'musicas' ? 'nome' : 'compromisso_id',
      ),
      `delete from ${tabela}`,
    ])
      await expect(linhas(pessoa, sql)).rejects.toThrow(SEM_PERMISSAO);
  });
});

describe('usuarios', () => {
  it('o visitante não lê', async () => {
    await expect(linhas('visitante', 'select * from usuarios')).rejects.toThrow(SEM_PERMISSAO);
  });

  it('quem gerencia acessos vê o nome, o e-mail e os papéis de todos', async () => {
    const lista = await linhas(
      'admin',
      `select email, papel from usuarios left join usuarios_papeis on usuario_id = id order by email`,
    );
    expect(lista).toEqual([
      { email: 'admin@exemplo.com', papel: 'eevadm' },
      { email: 'comum@exemplo.com', papel: null },
      { email: 'membro@exemplo.com', papel: 'eev01' },
      { email: 'musica@exemplo.com', papel: 'eev02' },
    ]);
  });

  it('os outros só veem os próprios papéis, e o visitante nenhum', async () => {
    const sql = 'select papel from usuarios_papeis';
    expect(await linhas('comum', sql)).toEqual([]);
    expect(await linhas('musica', sql)).toEqual([{ papel: 'eev02' }]);
    await expect(linhas('visitante', sql)).rejects.toThrow(SEM_PERMISSAO);
  });

  it.each(['comum', 'musica'])('%s só vê o próprio e-mail', async (pessoa) => {
    expect(await linhas(pessoa, 'select email from usuarios')).toEqual([
      { email: `${pessoa}@exemplo.com` },
    ]);
  });

  it.each(['comum', 'musica', 'admin'])(
    '%s muda só o próprio nome, e nunca o papel, o e-mail ou outra pessoa',
    async (pessoa) => {
      expect(await mudou(pessoa, `update usuarios set nome = 'Novo'`)).toBe(1);
      for (const sql of [
        `insert into usuarios_papeis (usuario_id, papel) select id, 'eevadm' from usuarios`,
        `update usuarios_papeis set papel = 'eevadm'`,
        'delete from usuarios_papeis',
        `update usuarios set email = 'x@exemplo.com'`,
        `insert into usuarios (id, email, nome) values (gen_random_uuid(), 'x', 'x')`,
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
    await banco.query('delete from usuarios_papeis where usuario_id = $1', [pessoas.musica]);
    expect(await titulos('musica', 'compromissos')).toEqual([]);
    await darPapeis(banco, pessoas.musica, 'eev02');
    expect(await titulos('musica', 'compromissos')).toHaveLength(10);
  });
});

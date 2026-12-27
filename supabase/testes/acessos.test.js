// @vitest-environment node
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { criarBanco, darPapeis } from './banco';

const SEM_PERMISSAO = /permission denied/;
const DEPOIS = 'depois';
const pessoas = {};
let banco;

beforeAll(async () => {
  banco = await criarBanco();
  // "regente" é um acesso criado depois, só com permissões próprias.
  await banco.exec(`insert into papeis (codigo, nome, explicacao, ordem)
    values ('regente', 'Regente', 'Monta a escala.', 4)`);
  for (const [pessoa, papeis] of [
    ['novo', []],
    ['membro', ['eev01']],
    ['musico', ['eev02']],
    ['lider', ['eevadm']],
    ['regente', ['regente']],
  ]) {
    const { rows } = await banco.query('insert into auth.users (email) values ($1) returning id', [
      `${pessoa}@exemplo.com`,
    ]);
    pessoas[pessoa] = rows[0].id;
    await darPapeis(banco, rows[0].id, ...papeis);
  }
  await banco.exec(`insert into compromissos (titulo, tipo, quem_ve, data) values
    ('Missa', 'missa', 'todos', '2027-01-10'),
    ('Ensaio', 'ensaio', null, '2027-01-11'),
    ('Coordenação', 'reuniao', 'lideranca', '2027-01-12')`);
}, 60_000);
afterAll(() => banco.close());
beforeEach(() => banco.exec('begin'));
afterEach(() => banco.exec('rollback'));

/** Como o site, mas na mesma transação do teste, para ver o efeito de uma mudança na outra pessoa. */
async function como(pessoa, sql, valores) {
  await banco.exec(`savepoint ${DEPOIS}`);
  await banco.query(`select set_config('request.jwt.claims', $1, true)`, [
    pessoa === 'visitante' ? '' : JSON.stringify({ sub: pessoas[pessoa], role: 'authenticated' }),
  ]);
  await banco.exec(`set local role ${pessoa === 'visitante' ? 'anon' : 'authenticated'}`);
  try {
    return (await banco.query(sql, valores)).rows;
  } catch (erro) {
    await banco.exec(`rollback to ${DEPOIS}`);
    throw erro;
  } finally {
    await banco.exec('reset role');
  }
}

const titulos = async (pessoa) =>
  (await como(pessoa, 'select titulo from compromissos order by titulo')).map((c) => c.titulo);
const mudarPapeis = (quem, pessoa, ...papeis) =>
  como(quem, 'select mudar_papeis($1, $2)', [pessoas[pessoa], papeis]);
const papeisDe = async (pessoa) => {
  const sql = 'select papel from usuarios_papeis where usuario_id = $1 order by papel';
  return (await banco.query(sql, [pessoas[pessoa]])).rows.map(({ papel }) => papel);
};
const meuAcesso = async (pessoa) => (await como(pessoa, 'select meu_acesso()'))[0].meu_acesso;
const lerPermissoes = async () =>
  (await banco.query('select papel, funcionalidade from permissoes order by 1, 2')).rows;
const salvarPermissoes = (quem, lista) =>
  como(quem, 'select salvar_permissoes($1)', [JSON.stringify(lista)]);

describe('o que cada acesso pode no começo', () => {
  it.each([
    ['membro', 'Membro', ['ver_internos']],
    ['musico', 'Músico', ['montar_musica', 'ver_internos', 'ver_musica']],
    [
      'lider',
      'Liderança',
      [
        'cadastrar_compromissos',
        'gerenciar_acessos',
        'montar_musica',
        'mudar_textos',
        'ver_internos',
        'ver_musica',
      ],
    ],
  ])('%s', async (pessoa, nome, permissoes) => {
    expect(await meuAcesso(pessoa)).toEqual({
      id: pessoas[pessoa],
      nome: pessoa,
      email: `${pessoa}@exemplo.com`,
      acessos: [nome],
      permissoes,
    });
  });
});

describe('mudar o acesso de uma pessoa', () => {
  it('quem só entrou não tem acesso nem permissão, até a liderança marcar como Membro', async () => {
    expect(await meuAcesso('novo')).toMatchObject({ acessos: [], permissoes: [] });
    await mudarPapeis('lider', 'novo', 'eev01');
    expect(await meuAcesso('novo')).toMatchObject({
      acessos: ['Membro'],
      permissoes: ['ver_internos'],
    });
    await mudarPapeis('lider', 'novo');
    expect(await meuAcesso('novo')).toMatchObject({ acessos: [], permissoes: [] });
  });

  it('a liderança muda, e vale na consulta seguinte', async () => {
    expect(await titulos('membro')).toEqual([]);
    await mudarPapeis('lider', 'membro', 'eev02');
    expect(await titulos('membro')).toEqual(['Ensaio', 'Missa']);
    await mudarPapeis('lider', 'membro');
    expect(await papeisDe('membro')).toEqual([]);
    expect(await titulos('membro')).toEqual([]);
  });

  it('quem tem dois papéis pode tudo o que os dois podem', async () => {
    const antes = await lerPermissoes();
    await salvarPermissoes('lider', [
      ...antes.filter(
        ({ papel, funcionalidade }) => papel !== 'eevadm' || !/musica/.test(funcionalidade),
      ),
      { papel: 'regente', funcionalidade: 'ver_musica' },
    ]);
    expect((await meuAcesso('lider')).permissoes).not.toContain('ver_musica');
    await mudarPapeis('lider', 'lider', 'eevadm', 'eev02', 'regente');
    const acesso = await meuAcesso('lider');
    expect(acesso.acessos).toEqual(['Músico', 'Liderança', 'Regente']);
    expect(acesso.permissoes).toEqual([
      'cadastrar_compromissos',
      'gerenciar_acessos',
      'montar_musica',
      'mudar_textos',
      'ver_internos',
      'ver_musica',
    ]);
    // Quem tem dois papéis que veem a Música aparece uma vez só.
    const musicos = await como('lider', 'select nome from listar_musicos()');
    expect(musicos.map(({ nome }) => nome)).toEqual(['lider', 'musico', 'regente']);
  });

  it('a troca vale inteira: sai o que não veio e fica o que veio', async () => {
    await mudarPapeis('lider', 'musico', 'eev02', 'regente');
    await mudarPapeis('lider', 'musico', 'regente');
    expect(await papeisDe('musico')).toEqual(['regente']);
  });

  it.each(['novo', 'membro', 'musico', 'regente'])(
    '%s não muda nem o próprio acesso',
    async (pessoa) => {
      await expect(mudarPapeis(pessoa, pessoa, 'eevadm')).rejects.toThrow('não pode mudar acessos');
    },
  );

  it('o visitante não chama a função', async () => {
    await expect(mudarPapeis('visitante', 'membro', 'eevadm')).rejects.toThrow(SEM_PERMISSAO);
  });

  it('recusa acesso que não existe e pessoa que não existe', async () => {
    await expect(mudarPapeis('lider', 'membro', 'chefe')).rejects.toThrow(
      'usuarios_papeis_papel_fkey',
    );
    await expect(
      como('lider', `select mudar_papeis(gen_random_uuid(), '{eev02}')`),
    ).rejects.toThrow('Pessoa não encontrada');
  });

  it('a última pessoa da liderança não sai', async () => {
    await expect(mudarPapeis('lider', 'lider', 'eev02')).rejects.toMatchObject({
      hint: 'ultimo_admin',
    });
    await mudarPapeis('lider', 'membro', 'eevadm');
    await mudarPapeis('lider', 'lider', 'eev02');
    expect(await papeisDe('lider')).toEqual(['eev02']);
  });
});

describe('mudar o que cada acesso pode', () => {
  it('o que Membro pode vale só para quem é Membro', async () => {
    const antes = await lerPermissoes();
    await salvarPermissoes('lider', [...antes, { papel: 'eev01', funcionalidade: 'mudar_textos' }]);
    expect((await meuAcesso('membro')).permissoes).toContain('mudar_textos');
    for (const pessoa of ['novo', 'musico'])
      expect((await meuAcesso(pessoa)).permissoes).not.toContain('mudar_textos');
  });

  it('vale para as pessoas na consulta seguinte', async () => {
    const antes = await lerPermissoes();
    await salvarPermissoes('lider', [
      ...antes.filter(({ papel }) => papel !== 'eev02'),
      { papel: 'regente', funcionalidade: 'cadastrar_compromissos' },
    ]);
    expect(await titulos('musico')).toEqual([]);
    expect(await titulos('regente')).toEqual(['Coordenação', 'Ensaio', 'Missa']);
    await como(
      'regente',
      `insert into compromissos (titulo, tipo, data) values ('Luau', 'evento', '2027-10-23')`,
    );
  });

  it('quem monta a escala também ganha ver a Música', async () => {
    const antes = await lerPermissoes();
    await salvarPermissoes('lider', [
      ...antes,
      { papel: 'regente', funcionalidade: 'montar_musica' },
    ]);
    expect(await titulos('regente')).toEqual(['Ensaio', 'Missa']);
    const musicos = await como('regente', 'select nome from listar_musicos()');
    expect(musicos.map(({ nome }) => nome)).toEqual(['lider', 'musico', 'regente']);
  });

  it('não tira da liderança a permissão de gerenciar acessos, e não muda nada', async () => {
    const antes = await lerPermissoes();
    await expect(salvarPermissoes('lider', [])).rejects.toMatchObject({
      hint: 'lideranca_gerencia_acessos',
    });
    expect(await lerPermissoes()).toEqual(antes);
  });

  it.each(['novo', 'membro', 'musico', 'regente'])('%s não muda', async (pessoa) => {
    await expect(salvarPermissoes(pessoa, [])).rejects.toThrow('não pode mudar permissões');
  });

  it.each(['papeis', 'funcionalidades', 'permissoes'])(
    '%s: quem entrou lê, e ninguém escreve direto',
    async (tabela) => {
      expect((await como('membro', `select * from ${tabela}`)).length).toBeGreaterThan(0);
      await expect(como('visitante', `select * from ${tabela}`)).rejects.toThrow(SEM_PERMISSAO);
      await expect(como('lider', `delete from ${tabela}`)).rejects.toThrow(SEM_PERMISSAO);
    },
  );
});

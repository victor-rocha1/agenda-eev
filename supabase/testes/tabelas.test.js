// @vitest-environment node
import { afterAll, beforeAll, beforeEach, afterEach, describe, expect, it } from 'vitest';
import { aplicarExemplos, criarBanco } from './banco';

let banco;
beforeAll(async () => {
  banco = await criarBanco();
}, 60_000);
afterAll(() => banco.close());
beforeEach(() => banco.exec('begin'));
afterEach(() => banco.exec('rollback'));

const criarConta = async (email, dados = {}) => {
  const { rows } = await banco.query(
    'insert into auth.users (email, raw_user_meta_data) values ($1, $2) returning id',
    [email, JSON.stringify(dados)],
  );
  return rows[0]?.id ?? '';
};

const criarCompromisso = async (tipo = 'missa', participantes = null) => {
  const { rows } = await banco.query(
    `insert into compromissos (titulo, tipo, participantes, data, hora_inicio, local)
     values ('Teste', $1, $2, '2026-12-27', '19:00', 'Matriz') returning id`,
    [tipo, participantes],
  );
  return rows[0]?.id ?? '';
};

const contar = async (tabela) =>
  (await banco.query(`select count(*)::int as n from ${tabela}`)).rows[0]?.n;

describe('usuarios', () => {
  it('o primeiro login cria a pessoa com nome e e-mail, sem papel', async () => {
    await criarConta('ana@exemplo.com', { full_name: 'Ana Lima', papel: 'eevadm' });
    const { rows } = await banco.query('select email, nome, papel from usuarios');
    expect(rows).toEqual([{ email: 'ana@exemplo.com', nome: 'Ana Lima', papel: null }]);
  });

  it('sem nome no Google, usa o começo do e-mail', async () => {
    await criarConta('ana@exemplo.com', { full_name: '  ' });
    expect((await banco.query('select nome from usuarios')).rows).toEqual([{ nome: 'ana' }]);
  });

  it.each(['admin', 'EEVADM', ''])('recusa o papel "%s"', async (papel) => {
    await criarConta('ana@exemplo.com');
    await expect(banco.query('update usuarios set papel = $1', [papel])).rejects.toThrow(
      'usuarios_papel_fkey',
    );
  });

  it('guarda Membro só como papel vazio', async () => {
    await criarConta('ana@exemplo.com');
    await expect(banco.query(`update usuarios set papel = 'membro'`)).rejects.toThrow(
      'membro_e_vazio',
    );
  });

  it('recusa nome vazio', async () => {
    await criarConta('ana@exemplo.com');
    await expect(banco.query(`update usuarios set nome = ' '`)).rejects.toThrow('nome_preenchido');
  });
});

describe('último admin', () => {
  const ERRO = 'A última pessoa da liderança não pode perder o acesso nem ser apagada.';

  it.each([
    ['esvaziar o papel', 'update usuarios set papel = null'],
    ['trocar para música', `update usuarios set papel = 'eev02'`],
    ['apagar a linha', 'delete from usuarios'],
    ['apagar o login', 'delete from auth.users'],
  ])('recusa %s', async (_acao, sql) => {
    await criarConta('ana@exemplo.com');
    await banco.query(`update usuarios set papel = 'eevadm'`);
    await expect(banco.query(sql)).rejects.toThrow(ERRO);
  });

  it('recusa tirar todos os admins de uma vez', async () => {
    await criarConta('ana@exemplo.com');
    await criarConta('beto@exemplo.com');
    await banco.query(`update usuarios set papel = 'eevadm'`);
    await expect(banco.query('update usuarios set papel = null')).rejects.toThrow(ERRO);
  });

  it('com outro admin, deixa trocar o papel e apagar', async () => {
    const ana = await criarConta('ana@exemplo.com');
    const beto = await criarConta('beto@exemplo.com');
    await criarConta('caio@exemplo.com');
    await banco.query(`update usuarios set papel = 'eevadm'`);
    await banco.query('update usuarios set papel = null where id = $1', [ana]);
    await banco.query('delete from auth.users where id = $1', [beto]);
    expect(await contar('usuarios')).toBe(2);
  });

  it('não atrapalha mudar o nome do último admin', async () => {
    await criarConta('ana@exemplo.com');
    await banco.query(`update usuarios set papel = 'eevadm'`);
    await expect(banco.query(`update usuarios set nome = 'Ana'`)).resolves.toBeDefined();
  });
});

describe('compromissos', () => {
  it('recusa reunião sem participantes', async () => {
    await expect(criarCompromisso('reuniao')).rejects.toThrow('participantes_so_em_reuniao');
  });

  it('a missa pode ser de todos ou só da equipe de música', async () => {
    await expect(criarCompromisso('missa', 'musica')).resolves.toBeTruthy();
    await expect(criarCompromisso('missa', 'administracao')).rejects.toThrow(
      'participantes_so_em_reuniao',
    );
  });

  it.each(['missa', 'noite_louvor', 'missao', 'intercessao', 'evento', 'ensaio'])(
    'recusa %s com participantes',
    async (tipo) => {
      await expect(criarCompromisso(tipo, 'todos')).rejects.toThrow('participantes_so_em_reuniao');
    },
  );

  it('aceita horário e local a confirmar, mas não um fim sem início nem um local em branco', async () => {
    await criarCompromisso();
    const mudar = (campos) => banco.query(`update compromissos set ${campos}`);
    await expect(mudar('hora_inicio = null, local = null')).resolves.toBeDefined();
    await banco.exec('savepoint antes');
    await expect(mudar(`hora_fim = '20:00'`)).rejects.toThrow('fim_so_com_inicio');
    await banco.exec('rollback to antes');
    await expect(mudar(`local = ' '`)).rejects.toThrow('local_preenchido');
  });

  it('recusa motivo em compromisso ativo', async () => {
    await criarCompromisso();
    await expect(
      banco.query(`update compromissos set motivo_cancelamento = 'Chuva'`),
    ).rejects.toThrow('motivo_so_em_cancelado');
  });

  it('aceita dois no mesmo horário e fim no dia seguinte', async () => {
    await criarCompromisso();
    await criarCompromisso();
    await banco.query(`update compromissos set hora_inicio = '22:00', hora_fim = '02:00'`);
    expect(await contar('compromissos')).toBe(2);
  });

  it('excluir apaga escala, repertório, blocos e músicas', async () => {
    await aplicarExemplos(banco);
    for (const tabela of ['escala', 'repertorios', 'blocos', 'musicas'])
      expect(await contar(tabela)).toBeGreaterThan(0);
    await banco.query('delete from compromissos');
    for (const tabela of ['escala', 'repertorios', 'blocos', 'musicas'])
      expect(await contar(tabela)).toBe(0);
  });
});

describe('escala e repertório', () => {
  it('a mesma conta não entra duas vezes, mas nomes avulsos entram', async () => {
    const compromisso = await criarCompromisso();
    const ana = await criarConta('ana@exemplo.com');
    const incluir = (usuario) =>
      banco.query(
        `insert into escala (compromisso_id, usuario_id, nome, ordem) values ($1, $2, 'Ana', 1)`,
        [compromisso, usuario],
      );
    await incluir(null);
    await incluir(null);
    await incluir(ana);
    await expect(incluir(ana)).rejects.toThrow('conta_uma_vez_por_compromisso');
  });

  it('apagar a conta mantém o nome na escala', async () => {
    const compromisso = await criarCompromisso();
    const ana = await criarConta('ana@exemplo.com');
    await banco.query(
      `insert into escala (compromisso_id, usuario_id, nome, ordem) values ($1, $2, 'Ana', 1)`,
      [compromisso, ana],
    );
    await banco.query('delete from auth.users');
    const { rows } = await banco.query('select usuario_id, nome from escala');
    expect(rows).toEqual([{ usuario_id: null, nome: 'Ana' }]);
  });

  describe('música', () => {
    const incluir = async (nome, link) => {
      const compromisso = await criarCompromisso();
      await banco.query(`insert into repertorios (compromisso_id, modelo) values ($1, 'missa')`, [
        compromisso,
      ]);
      return banco.query(
        `with bloco as (
           insert into blocos (compromisso_id, nome, ordem) values ($1, 'Entrada', 1) returning id
         )
         insert into musicas (bloco_id, nome, link, ordem) select id, $2, $3, 1 from bloco`,
        [compromisso, nome, link],
      );
    };

    it.each([
      ['Kyrie', null],
      [null, 'https://youtu.be/abc'],
      ['Kyrie', 'http://exemplo.com'],
    ])('aceita nome %s e link %s', async (nome, link) => {
      await expect(incluir(nome, link)).resolves.toBeDefined();
    });

    it.each([
      [null, null, 'nome_ou_link'],
      ['  ', null, 'nome_preenchido'],
      ['Kyrie', 'javascript:alert(1)', 'link_valido'],
      ['Kyrie', 'youtu.be/abc', 'link_valido'],
    ])('recusa nome %s e link %s', async (nome, link, regra) => {
      await expect(incluir(nome, link)).rejects.toThrow(regra);
    });
  });
});

describe('dados de exemplo', () => {
  it('recusam um banco que já tem compromissos', async () => {
    await criarCompromisso();
    await expect(aplicarExemplos(banco)).rejects.toThrow('só para um banco local vazio');
  });
});

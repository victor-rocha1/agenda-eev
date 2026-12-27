// @vitest-environment node
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { como, criarBanco, darPapeis } from './banco';

let banco;
const pessoas = { visitante: null, comum: '', ana: '', victor: '' };
const ids = {};

const DADOS = {
  modelo: 'missa',
  link_cifra: 'https://cifraclub.com.br/lista',
  escala: [{ usuario_id: null, nome: 'Beto' }],
  blocos: [
    {
      nome: 'Entrada',
      extra: false,
      pulado: false,
      musicas: [
        { nome: 'Primeira', link: null },
        { nome: null, link: 'https://exemplo.com/segunda' },
      ],
    },
    { nome: 'Santo', extra: false, pulado: true, musicas: [] },
    { nome: 'Teatro', extra: true, pulado: false, musicas: [{ nome: 'Fundo', link: null }] },
  ],
};

beforeAll(async () => {
  banco = await criarBanco();
  for (const [pessoa, papeis] of [
    ['comum', []],
    ['ana', ['eev02']],
    ['victor', ['eevadm']],
  ]) {
    const { rows } = await banco.query(`insert into auth.users (email) values ($1) returning id`, [
      `${pessoa}@exemplo.com`,
    ]);
    pessoas[pessoa] = rows[0]?.id ?? '';
    await banco.query('update usuarios set nome = $1 where id = $2', [pessoa, pessoas[pessoa]]);
    await darPapeis(banco, pessoas[pessoa], ...papeis);
  }
  for (const tipo of [
    'missa',
    'noite_louvor',
    'missao',
    'intercessao',
    'evento',
    'ensaio',
    'reuniao',
  ]) {
    const { rows } = await banco.query(
      `insert into compromissos (titulo, tipo, quem_ve, data, hora_inicio, local)
       values ($1, $1, $2, '2026-12-27', '19:00', 'Matriz')
       returning id`,
      [tipo, ['missa', 'reuniao'].includes(tipo) ? 'musica' : null],
    );
    ids[tipo] = rows[0]?.id ?? '';
  }
}, 60_000);
afterAll(() => banco.close());

async function salvar(consultar, versao, dados = DADOS, tipo = 'missa') {
  const { rows } = await consultar('select salvar_musica($1, $2, $3) as resposta', [
    ids[tipo],
    versao,
    JSON.stringify(dados),
  ]);
  return rows[0]?.resposta;
}

/** Troca de pessoa no meio de um teste, sem desfazer o que a outra salvou. */
async function virar(consultar, pessoa) {
  await consultar(`select set_config('request.jwt.claims', $1, true)`, [
    JSON.stringify({ sub: pessoas[pessoa], role: 'authenticated' }),
  ]);
}

const lerTudo = async (consultar) => ({
  repertorio: (await consultar('select modelo, link_cifra, versao from repertorios')).rows,
  escala: (await consultar('select usuario_id, nome from escala order by ordem')).rows,
  blocos: (await consultar('select nome, extra, pulado from blocos order by ordem')).rows,
  musicas: (
    await consultar(
      `select b.nome as bloco, m.nome, m.link from musicas m join blocos b on b.id = m.bloco_id
       order by b.ordem, m.ordem`,
    )
  ).rows,
});

describe('salvar_musica', () => {
  it('grava escala, link, blocos e músicas de uma vez, na ordem', async () => {
    const salvo = await como(banco, pessoas.ana, async (consultar) => {
      const dados = {
        ...DADOS,
        escala: [...DADOS.escala, { usuario_id: pessoas.ana, nome: 'Ana' }],
      };
      expect(await salvar(consultar, 0, dados)).toEqual({ salvo: true, versao: 1 });
      return lerTudo(consultar);
    });
    expect(salvo).toEqual({
      repertorio: [{ modelo: 'missa', link_cifra: 'https://cifraclub.com.br/lista', versao: 1 }],
      escala: [
        { usuario_id: null, nome: 'Beto' },
        { usuario_id: pessoas.ana, nome: 'Ana' },
      ],
      blocos: [
        { nome: 'Entrada', extra: false, pulado: false },
        { nome: 'Santo', extra: false, pulado: true },
        { nome: 'Teatro', extra: true, pulado: false },
      ],
      musicas: [
        { bloco: 'Entrada', nome: 'Primeira', link: null },
        { bloco: 'Entrada', nome: null, link: 'https://exemplo.com/segunda' },
        { bloco: 'Teatro', nome: 'Fundo', link: null },
      ],
    });
  });

  it('salvar de novo substitui tudo, sem sobra do que havia antes', async () => {
    const salvo = await como(banco, pessoas.ana, async (consultar) => {
      await salvar(consultar, 0);
      const vazio = { ...DADOS, link_cifra: null, escala: [], blocos: [] };
      expect(await salvar(consultar, 1, vazio)).toEqual({ salvo: true, versao: 2 });
      return lerTudo(consultar);
    });
    expect(salvo).toEqual({
      repertorio: [{ modelo: 'missa', link_cifra: null, versao: 2 }],
      escala: [],
      blocos: [],
      musicas: [],
    });
  });

  it.each([0, 1])('duas pessoas abrem a versão %d: a segunda é recusada e nada muda', async (v) => {
    await como(banco, pessoas.victor, async (consultar) => {
      if (v === 1) await salvar(consultar, 0);
      // As duas telas abriram a mesma versão. Ana salva primeiro.
      await virar(consultar, 'ana');
      await salvar(consultar, v);
      const daAna = await lerTudo(consultar);

      await virar(consultar, 'victor');
      const deVictor = { ...DADOS, escala: [{ usuario_id: null, nome: 'Outra pessoa' }] };
      expect(await salvar(consultar, v, deVictor)).toEqual({
        salvo: false,
        versao: v + 1,
        salvo_por: 'ana',
        salvo_em: expect.any(String),
      });
      expect(await lerTudo(consultar)).toEqual(daAna);

      // Só depois de escolher a própria versão ela vale por cima.
      expect(await salvar(consultar, v + 1, deVictor)).toEqual({ salvo: true, versao: v + 2 });
    });
  });

  it('grava tudo ou nada quando uma música é inválida', async () => {
    await como(banco, pessoas.ana, async (consultar) => {
      await salvar(consultar, 0);
      const antes = await lerTudo(consultar);
      const ruim = structuredClone(DADOS);
      ruim.escala = [];
      ruim.blocos.at(-1)?.musicas.push({ nome: null, link: 'javascript:alert(1)' });
      await consultar('savepoint antes');
      await expect(salvar(consultar, 1, ruim)).rejects.toThrow(/link_valido/);
      await consultar('rollback to antes');
      expect(await lerTudo(consultar)).toEqual(antes);
    });
  });

  it.each([
    ['falta o nome de uma parte', { ...DADOS, blocos: [{ ...DADOS.blocos[1], nome: null }] }],
    [
      'a mesma conta aparece duas vezes na escala',
      () => ({ ...DADOS, escala: [1, 2].map(() => ({ usuario_id: pessoas.ana, nome: 'Ana' })) }),
    ],
  ])('recusa quando %s', async (_, dados) => {
    await como(banco, pessoas.ana, async (consultar) => {
      const corpo = typeof dados === 'function' ? dados() : dados;
      await expect(salvar(consultar, 0, corpo)).rejects.toThrow(/constraint/);
    });
  });

  it('aceita sem modelo, porque ele pode ter sido apagado com a tela aberta', async () => {
    await como(banco, pessoas.ana, async (consultar) => {
      const dados = { ...DADOS, modelo: 'apagado' };
      expect(await salvar(consultar, 0, dados)).toEqual({ salvo: true, versao: 1 });
      expect((await lerTudo(consultar)).repertorio).toMatchObject([{ modelo: null }]);
    });
  });

  it('guarda só o nome de quem excluiu a conta enquanto a tela estava aberta', async () => {
    await como(banco, pessoas.ana, async (consultar) => {
      const escala = [{ usuario_id: '00000000-0000-0000-0000-000000000000', nome: 'Lucas' }];
      await salvar(consultar, 0, { ...DADOS, escala });
      expect((await lerTudo(consultar)).escala).toEqual([{ usuario_id: null, nome: 'Lucas' }]);
    });
  });

  it.each(['missa', 'noite_louvor', 'missao'])('aceita %s', async (tipo) => {
    await como(banco, pessoas.ana, async (consultar) => {
      expect(await salvar(consultar, 0, DADOS, tipo)).toMatchObject({ salvo: true });
    });
  });

  it.each(['ensaio', 'reuniao', 'intercessao', 'evento'])(
    'recusa %s, até do admin',
    async (tipo) => {
      await como(banco, pessoas.victor, async (consultar) => {
        await expect(salvar(consultar, 0, DADOS, tipo)).rejects.toThrow(/não tem escala/);
      });
    },
  );

  it('recusa compromisso que não existe', async () => {
    await como(banco, pessoas.ana, async (consultar) => {
      await expect(salvar(consultar, 0, DADOS, 'nenhum')).rejects.toThrow(/não encontrado/);
    });
  });

  it('recusa usuário comum e visitante', async () => {
    await como(banco, pessoas.comum, async (consultar) => {
      await expect(salvar(consultar, 0)).rejects.toThrow(/não pode mudar escala/);
    });
    await como(banco, null, async (consultar) => {
      await expect(salvar(consultar, 0)).rejects.toThrow(/permission denied/);
    });
  });
});

describe('listar_musicos', () => {
  const listar = (pessoa) =>
    como(banco, pessoas[pessoa], async (consultar) => {
      return (await consultar('select * from listar_musicos()')).rows;
    });

  it.each(['ana', 'victor'])('%s recebe id e nome da equipe, sem e-mail', async (quem) => {
    expect(await listar(quem)).toEqual([
      { id: pessoas.ana, nome: 'ana' },
      { id: pessoas.victor, nome: 'victor' },
    ]);
  });

  it('o usuário comum não recebe nada, e o visitante é recusado', async () => {
    expect(await listar('comum')).toEqual([]);
    await expect(listar('visitante')).rejects.toThrow(/permission denied/);
  });
});

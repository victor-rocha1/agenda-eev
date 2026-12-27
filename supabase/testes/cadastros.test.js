// @vitest-environment node
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { como, criarBanco, darPapeis } from './banco';

let banco;
const pessoas = { visitante: null, comum: '', musica: '', lideranca: '' };

beforeAll(async () => {
  banco = await criarBanco();
  for (const [pessoa, papeis] of [
    ['comum', []],
    ['musica', ['eev02']],
    ['lideranca', ['eevadm']],
  ]) {
    const { rows } = await banco.query('insert into auth.users (email) values ($1) returning id', [
      `${pessoa}@exemplo.com`,
    ]);
    pessoas[pessoa] = rows[0].id;
    await darPapeis(banco, rows[0].id, ...papeis);
  }
}, 60_000);
afterAll(() => banco.close());

const SEM_PERMISSAO = /permission denied/;
const RECUSADO_PELA_REGRA = /row-level security/;

/** Roda como a pessoa, com "consultar" devolvendo só as linhas. Desfaz tudo no fim. */
const virando = (pessoa, acao) =>
  como(banco, pessoas[pessoa], (consultar) =>
    acao(async (sql, valores) => (await consultar(sql, valores)).rows),
  );

const cadastrar = async (consultar, dados) => {
  const campos = { titulo: 'Teste', tipo: 'missao', data: '2027-01-10', ...dados };
  const nomes = Object.keys(campos);
  const [linha] = await consultar(
    `insert into compromissos (${nomes}) values (${nomes.map((_, i) => `$${i + 1}`)}) returning id`,
    Object.values(campos),
  );
  return linha.id;
};
const naAgendaPublica = (consultar) => consultar('select * from agenda_publica');

describe('quem pode mudar os cadastros', () => {
  const CADASTROS = [
    ['tags', `insert into tags (nome, cor) values ('Teatro', 'roxo')`, `nome = nome || '!'`],
    [
      'modelos',
      `insert into modelos (nome, blocos) values ('Vigília', '{Entrada}')`,
      `nome = nome || '!'`,
    ],
    ['enderecos', `insert into enderecos (nome) values ('Capela')`, `nome = nome || '!'`],
  ];

  it.each(CADASTROS)('%s: a liderança cria, muda e apaga', async (tabela, criar, mudanca) => {
    await virando('lideranca', async (consultar) => {
      await consultar(criar);
      expect(await consultar(`update ${tabela} set ${mudanca} returning 1`)).not.toEqual([]);
      expect(await consultar(`delete from ${tabela} returning 1`)).not.toEqual([]);
    });
  });

  it.each(CADASTROS)('%s: a música e o membro não mudam nada', async (tabela, criar, mudanca) => {
    for (const pessoa of ['musica', 'comum']) {
      await expect(virando(pessoa, (consultar) => consultar(criar))).rejects.toThrow(
        RECUSADO_PELA_REGRA,
      );
      await virando(pessoa, async (consultar) => {
        expect(await consultar(`update ${tabela} set ${mudanca} returning 1`)).toEqual([]);
        expect(await consultar(`delete from ${tabela} returning 1`)).toEqual([]);
      });
    }
  });

  it.each(CADASTROS)('%s: o visitante nem lê', async (tabela) => {
    await expect(
      virando('visitante', (consultar) => consultar(`select * from ${tabela}`)),
    ).rejects.toThrow(SEM_PERMISSAO);
  });

  it('os endereços salvos podem ser de casas, então o membro não vê a lista', async () => {
    await banco.query(`insert into enderecos (nome) values ('Casa da Ana')`);
    const ler = (consultar) => consultar('select nome from enderecos');
    expect(await virando('comum', ler)).toEqual([]);
    expect(await virando('musica', ler)).toEqual([{ nome: 'Casa da Ana' }]);
    await banco.query('delete from enderecos');
  });
});

describe('tags', () => {
  it('começa com as sete de hoje, na ordem da tela', async () => {
    const { rows } = await banco.query(
      'select codigo, cor, quem_ve, tem_repertorio, modelo, arquivada from tags order by ordem',
    );
    expect(rows.map((tag) => Object.values(tag))).toEqual([
      ['missa', 'azul', null, true, 'missa', false],
      ['noite_louvor', 'rosa', 'todos', true, 'noite_louvor', false],
      ['intercessao', 'vermelho', 'membros', false, null, false],
      ['evento', 'cinza', 'todos', false, null, false],
      ['missao', 'verde', 'todos', true, null, false],
      ['ensaio', 'turquesa', 'musica', false, null, false],
      ['reuniao', 'marrom', null, false, null, false],
    ]);
  });

  it('a nova entra no fim, com código próprio', async () => {
    await virando('lideranca', async (consultar) => {
      await consultar(`insert into tags (nome, cor) values ('Teatro', 'roxo')`);
      const [tag] = await consultar('select nome, codigo from tags order by ordem desc limit 1');
      expect(tag).toEqual({ nome: 'Teatro', codigo: expect.stringMatching(/^[\da-f-]{36}$/) });
    });
  });

  it.each([
    [`'Missa', 'roxo'`, 'tags_nome_unico'],
    [`'missa ', 'roxo'`, 'tags_nome_unico'],
    [`' ', 'roxo'`, 'nome_preenchido'],
    [`'Teatro', '#ff0000'`, 'cor_da_paleta'],
  ])('recusa (%s)', async (valores, regra) => {
    await expect(
      virando('lideranca', (consultar) =>
        consultar(`insert into tags (nome, cor) values (${valores})`),
      ),
    ).rejects.toThrow(regra);
  });

  it('a que está em uso não é apagada', async () => {
    await expect(
      virando('lideranca', async (consultar) => {
        await cadastrar(consultar, { tipo: 'missao' });
        await consultar(`delete from tags where codigo = 'missao'`);
      }),
    ).rejects.toThrow('compromissos_tipo_fkey');
  });

  it('apagar o modelo não apaga a tag nem o repertório', async () => {
    await virando('lideranca', async (consultar) => {
      const compromisso = await cadastrar(consultar, { tipo: 'missa', quem_ve: 'todos' });
      await consultar('select salvar_musica($1, 0, $2)', [
        compromisso,
        JSON.stringify({ modelo: 'missa', escala: [], blocos: [] }),
      ]);
      await consultar(`delete from modelos where codigo = 'missa'`);
      expect(await consultar(`select modelo from tags where codigo = 'missa'`)).toEqual([
        { modelo: null },
      ]);
      expect(await consultar('select modelo from repertorios')).toEqual([{ modelo: null }]);
    });
  });
});

describe('quem vê', () => {
  it('a tag decide, e o que vier no compromisso é ignorado', async () => {
    await virando('lideranca', async (consultar) => {
      await cadastrar(consultar, { tipo: 'ensaio', quem_ve: 'todos' });
      expect(await consultar('select quem_ve from compromissos')).toEqual([{ quem_ve: null }]);
      expect(await naAgendaPublica(consultar)).toEqual([]);
    });
  });

  it('quando a tag não decide, é obrigatório escolher', async () => {
    await expect(
      virando('lideranca', (consultar) => cadastrar(consultar, { tipo: 'reuniao' })),
    ).rejects.toThrow('Escolha quem vê este compromisso.');
  });

  it('mudar a tag muda os compromissos que já existem', async () => {
    await virando('lideranca', async (consultar) => {
      await cadastrar(consultar, { tipo: 'missao' });
      expect(await naAgendaPublica(consultar)).toHaveLength(1);
      await consultar(`update tags set quem_ve = 'lideranca' where codigo = 'missao'`);
      expect(await naAgendaPublica(consultar)).toEqual([]);
    });
  });

  it('se a tag passa a decidir, vale o que ela diz, para todo mundo igual', async () => {
    await virando('lideranca', async (consultar) => {
      await cadastrar(consultar, { tipo: 'reuniao', quem_ve: 'lideranca' });
      await consultar(`update tags set quem_ve = 'todos' where codigo = 'reuniao'`);
      expect(await naAgendaPublica(consultar)).toHaveLength(1);
      await consultar(`select set_config('request.jwt.claims', $1, true)`, [
        JSON.stringify({ sub: pessoas.musica, role: 'authenticated' }),
      ]);
      expect(await consultar('select titulo from compromissos')).toHaveLength(1);
    });
  });

  it('passar a escolher em cada compromisso mantém os antigos como estavam', async () => {
    await virando('lideranca', async (consultar) => {
      await cadastrar(consultar, { tipo: 'missao' });
      await cadastrar(consultar, { tipo: 'ensaio' });
      await consultar(`update tags set quem_ve = null where codigo in ('missao', 'ensaio')`);
      expect(await consultar('select tipo, quem_ve from compromissos order by tipo')).toEqual([
        { tipo: 'ensaio', quem_ve: 'musica' },
        { tipo: 'missao', quem_ve: 'todos' },
      ]);
    });
  });

  it('o que é só da liderança não aparece para a música, em qualquer tag', async () => {
    await virando('lideranca', async (consultar) => {
      await consultar(`update tags set quem_ve = 'lideranca' where codigo = 'missao'`);
      await cadastrar(consultar, { tipo: 'missao' });
      await consultar(`select set_config('request.jwt.claims', $1, true)`, [
        JSON.stringify({ sub: pessoas.musica, role: 'authenticated' }),
      ]);
      expect(await consultar('select titulo from compromissos')).toEqual([]);
    });
  });
});

describe('endereços', () => {
  it('a agenda pública traz o nome e a cor da tag e o endereço do lugar', async () => {
    await virando('lideranca', async (consultar) => {
      await consultar(`insert into enderecos (nome, endereco) values ('Matriz', 'Rua A, 10')`);
      await cadastrar(consultar, { local: 'Matriz' });
      const [linha] = await naAgendaPublica(consultar);
      expect(linha).toMatchObject({
        tipo: 'missao',
        nome_da_tag: 'Missão',
        cor_da_tag: 'verde',
        local: 'Matriz',
        endereco: 'Rua A, 10',
      });
    });
  });

  it('mudar o nome do lugar muda os compromissos, e apagar não', async () => {
    await virando('lideranca', async (consultar) => {
      await consultar(`insert into enderecos (nome, endereco) values ('Matriz', 'Rua A, 10')`);
      await cadastrar(consultar, { local: 'Matriz' });
      await consultar(`update enderecos set nome = 'Igreja Matriz'`);
      await consultar('delete from enderecos');
      expect(await naAgendaPublica(consultar)).toMatchObject([
        { local: 'Igreja Matriz', endereco: null },
      ]);
    });
  });

  it('não repete nem deixa em branco', async () => {
    const criar = (nomes) =>
      virando('lideranca', (consultar) =>
        consultar(`insert into enderecos (nome) select unnest($1::text[])`, [nomes]),
      );
    await expect(criar(['Matriz', 'matriz'])).rejects.toThrow('enderecos_nome_unico');
    await expect(criar([' '])).rejects.toThrow('nome_preenchido');
  });
});

describe('modelos', () => {
  it('começa com Missa e Noite de Louvor', async () => {
    const { rows } = await banco.query(
      'select nome, cardinality(blocos) as partes from modelos order by nome',
    );
    expect(rows).toEqual([
      { nome: 'Missa', partes: 10 },
      { nome: 'Noite de Louvor', partes: 3 },
    ]);
  });

  it.each([`'{}'`, `'{Entrada,"   "}'`, `array['Entrada', null]`])(
    'recusa partes vazias: %s',
    async (blocos) => {
      await expect(
        virando('lideranca', (consultar) =>
          consultar(`insert into modelos (nome, blocos) values ('Vigília', ${blocos})`),
        ),
      ).rejects.toThrow('partes_preenchidas');
    },
  );
});

describe('textos', () => {
  it('todo mundo lê, até o visitante', async () => {
    const lidos = await virando('visitante', (consultar) =>
      consultar('select codigo, valor from textos order by codigo'),
    );
    expect(lidos).toEqual([
      { codigo: 'agenda_forte', valor: 'Espírito em Verdade' },
      { codigo: 'agenda_leve', valor: 'agenda' },
      { codigo: 'whatsapp_titulo', valor: 'Agenda do Ministério' },
    ]);
  });

  it('só quem tem a permissão muda, e só o valor', async () => {
    const mudar = (consultar) => consultar(`update textos set valor = 'Novo' returning 1`);
    expect(await virando('lideranca', mudar)).toHaveLength(3);
    expect(await virando('musica', mudar)).toEqual([]);
    await expect(virando('visitante', mudar)).rejects.toThrow(SEM_PERMISSAO);
    for (const sql of [
      `update textos set codigo = 'x'`,
      'delete from textos',
      `insert into textos (codigo, valor) values ('x', 'x')`,
    ])
      await expect(virando('lideranca', (consultar) => consultar(sql))).rejects.toThrow(
        SEM_PERMISSAO,
      );
  });

  it('recusa texto em branco', async () => {
    await expect(
      virando('lideranca', (consultar) => consultar(`update textos set valor = ' '`)),
    ).rejects.toThrow('valor_preenchido');
  });
});

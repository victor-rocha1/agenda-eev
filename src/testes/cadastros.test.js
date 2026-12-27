import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { lerBanco, mudarBanco, recomecarBanco } from '../data/bancoLocal';
import * as cadastros from '../data/cadastros';
import {
  alterarCompromisso,
  criarCompromissos,
  lerAgendaPublica,
  lerCompromissos,
} from '../data/compromissos';
import { sugerirLugares, tagsParaEscolher, validarModelo } from '../utils/cadastros';

const NOVA = { nome: 'Teatro', cor: 'roxo', quem_ve: 'todos', tem_repertorio: false, modelo: null };
const compromisso = (dados) => ({
  titulo: 'Teste',
  tipo: 'missao',
  quem_ve: null,
  data: '2027-01-10',
  hora_inicio: null,
  hora_fim: null,
  local: null,
  descricao: null,
  exige_preparo: false,
  ...dados,
});
const daTag = (codigo) => lerBanco().tags.find((tag) => tag.codigo === codigo);
const publicos = async () => (await lerAgendaPublica()).map(({ titulo }) => titulo);

/* O banco de mentira precisa responder como o de verdade, testado em supabase/testes. */
beforeEach(() => mudarBanco((banco) => (banco.compromissos = [])));
afterEach(recomecarBanco);

describe('tags', () => {
  it('a nova entra no fim, sem repetir nome', async () => {
    expect(await cadastros.salvarTag(NOVA)).toBe('salvo');
    expect(lerBanco().tags.at(-1)).toMatchObject({ ...NOVA, arquivada: false });
    expect(await cadastros.salvarTag({ ...NOVA, nome: ' teatro ' })).toBe('nome-repetido');
    expect(await cadastros.salvarTag({ ...daTag('missa'), cor: 'dourado' })).toBe('salvo');
    expect(daTag('missa').cor).toBe('dourado');
  });

  it('a que está em uso é arquivada, e a outra é apagada', async () => {
    await criarCompromissos([compromisso()]);
    expect(await cadastros.excluirTag('missao')).toBe('arquivada');
    expect(daTag('missao').arquivada).toBe(true);
    expect(await cadastros.excluirTag('evento')).toBe('excluida');
    expect(daTag('evento')).toBeUndefined();
    expect(await publicos()).toEqual(['Teste']);
  });

  it('passar a escolher em cada compromisso mantém os antigos como estavam', async () => {
    await criarCompromissos([compromisso()]);
    await cadastros.salvarTag({ ...daTag('missao'), quem_ve: null });
    expect(lerBanco().compromissos[0].quem_ve).toBe('todos');
    expect(await publicos()).toEqual(['Teste']);
  });

  it('a tag decide quem vê, e limpa o que vier no compromisso', async () => {
    await criarCompromissos([compromisso({ tipo: 'ensaio', quem_ve: 'todos' })]);
    expect(lerBanco().compromissos[0].quem_ve).toBeNull();
    await alterarCompromisso(lerBanco().compromissos[0].id, compromisso({ quem_ve: 'musica' }));
    expect(lerBanco().compromissos[0]).toMatchObject({ tipo: 'missao', quem_ve: null });
  });
});

describe('endereços', () => {
  it('o compromisso traz o endereço do lugar, e acompanha a mudança de nome', async () => {
    await cadastros.salvarEndereco({ nome: 'Matriz', endereco: 'Rua A, 10' });
    await criarCompromissos([compromisso({ local: 'Matriz' })]);
    expect(await lerAgendaPublica()).toMatchObject([{ local: 'Matriz', endereco: 'Rua A, 10' }]);

    const matriz = lerBanco().enderecos.find(({ nome }) => nome === 'Matriz');
    await cadastros.salvarEndereco({ ...matriz, nome: 'Igreja Matriz' });
    expect(await lerCompromissos()).toMatchObject([
      { local: 'Igreja Matriz', endereco: 'Rua A, 10' },
    ]);
    await cadastros.excluirEndereco(matriz.id);
    expect(await lerAgendaPublica()).toMatchObject([{ local: 'Igreja Matriz', endereco: null }]);
  });

  it('sugere pelo pedaço do nome ou do endereço, e para quando já foi escolhido', () => {
    const lugares = [
      { id: '1', nome: 'Igreja da Conceição', endereco: null },
      { id: '2', nome: 'Matriz', endereco: 'Rua da Igreja, 10' },
    ];
    const ids = (digitado) => sugerirLugares(lugares, digitado).map(({ id }) => id);
    expect(ids('igr')).toEqual(['1', '2']);
    expect(ids('conceicao')).toEqual(['1']);
    expect(ids('Matriz')).toEqual([]);
    expect(ids(' ')).toEqual([]);
  });
});

describe('modelos', () => {
  it('apagar tira da tag e mantém o repertório montado', async () => {
    mudarBanco((banco) => {
      banco.musica = { x: { modelo: 'missa', blocos: [{ nome: 'Entrada' }] } };
    });
    await cadastros.excluirModelo('missa');
    expect(lerBanco().modelos.map(({ codigo }) => codigo)).toEqual(['noite_louvor']);
    expect(daTag('missa').modelo).toBeNull();
    expect(lerBanco().musica.x).toEqual({ modelo: null, blocos: [{ nome: 'Entrada' }] });
  });

  it('precisa de nome e de pelo menos uma parte', () => {
    expect(validarModelo({ nome: ' ', blocos: [], parte: '' })).toEqual({
      nome: 'Preencha o nome.',
      blocos: 'Adicione pelo menos uma parte.',
    });
    expect(validarModelo({ nome: 'Vigília', blocos: ['Entrada'], parte: '' })).toEqual({});
  });
});

it('só entra na escolha a tag em uso, mais a arquivada que o compromisso já tem', () => {
  const tags = [
    { codigo: 'a', arquivada: false },
    { codigo: 'b', arquivada: true },
    { codigo: 'c', arquivada: true },
  ];
  const codigos = (atual) => tagsParaEscolher(tags, atual).map(({ codigo }) => codigo);
  expect(codigos()).toEqual(['a']);
  expect(codigos('b')).toEqual(['a', 'b']);
});

it('quem já usava o site antes das tags não perde nada', async () => {
  localStorage.setItem(
    'agenda-eev:calendario-2027',
    JSON.stringify({
      musica: {},
      compromissos: [
        {
          ...compromisso({ titulo: 'Páscoa', tipo: 'missa' }),
          quem_ve: undefined,
          participantes: null,
        },
        {
          ...compromisso({ titulo: 'Escala', tipo: 'missa' }),
          quem_ve: undefined,
          participantes: 'musica',
        },
        {
          ...compromisso({ titulo: 'Coordenação', tipo: 'reuniao' }),
          quem_ve: undefined,
          participantes: 'administracao',
        },
      ],
    }),
  );
  expect(await publicos()).toEqual(['Páscoa']);
  expect((await lerCompromissos()).map(({ quem_ve }) => quem_ve)).toEqual([
    'todos',
    'musica',
    'lideranca',
  ]);
});

it('os textos do site mudam, e o que não mudou continua', async () => {
  await cadastros.salvarTextos({ agenda_forte: 'Em Espírito' });
  expect(await cadastros.lerTextos()).toEqual({
    agenda_leve: 'agenda',
    agenda_forte: 'Em Espírito',
    whatsapp_titulo: 'Agenda do Ministério',
  });
});

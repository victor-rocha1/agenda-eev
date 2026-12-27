import { describe, expect, it } from 'vitest';
import { encurtarLink, lerLink } from './link';
import {
  abrir,
  adicionarBloco,
  adicionarNome,
  guardarMusica,
  lerMusicaDigitada,
  moverBloco,
  moverMusica,
  paraSalvar,
  pular,
  removerMusica,
  saoIguais,
  sugerir,
  trocarModelo,
  type BlocoNaTela,
} from './repertorio';

const MUSICOS = [
  { id: '1', nome: 'Ana' },
  { id: '2', nome: 'João Pedro' },
];
const nomes = (blocos: readonly BlocoNaTela[]) => blocos.map(({ nome }) => nome);
const idDe = (blocos: readonly BlocoNaTela[], nome: string) =>
  blocos.find((bloco) => bloco.nome === nome)?.id ?? '';
const titulos = (blocos: readonly BlocoNaTela[], nome: string) =>
  blocos.find((bloco) => bloco.nome === nome)?.musicas.map((musica) => musica.nome);
const comMusica = (blocos: readonly BlocoNaTela[], bloco: string, nome: string) =>
  guardarMusica(blocos, idDe(blocos, bloco), { nome, link: null });

describe('links', () => {
  it.each([
    ['https://youtu.be/abc', 'https://youtu.be/abc'],
    ['  youtu.be/abc ', 'https://youtu.be/abc'],
    ['http://site.com.br/a?b=c#d', 'http://site.com.br/a?b=c#d'],
    ['', null],
    ['   ', null],
  ])('aceita %j', (digitado, link) => {
    expect(lerLink(digitado)).toEqual({ link });
  });

  it.each([
    'https://',
    'kyrie',
    'Ó luz do Senhor',
    'https://a b.com',
    'javascript:alert(1)',
    'ftp://site.com',
    'mailto:ana@site.com',
  ])('recusa %j', (digitado) => {
    expect(lerLink(digitado).erro).toBeTruthy();
  });

  it('mostra sem o https, e o que mostra volta a ser o mesmo link', () => {
    expect(encurtarLink('https://youtu.be/abc')).toBe('youtu.be/abc');
    expect(encurtarLink('http://site.com')).toBe('http://site.com');
  });
});

describe('abrir', () => {
  it('Missa e Noite de Louvor abrem com o modelo, e Missão pede para escolher', () => {
    const missa = abrir('missa', null);
    expect(missa.modelo).toBe('missa');
    expect(nomes(missa.blocos)).toEqual([
      'Acendimento da Vela',
      'Entrada',
      'Ato Penitencial',
      'Hino de Louvor',
      'Ofertório',
      'Santo',
      'Cordeiro',
      'Antífona de comunhão',
      'Comunhão',
      'Final',
    ]);
    expect(nomes(abrir('noite_louvor', null).blocos)).toEqual(['Marianas', 'Animadas', 'Oração']);
    expect(abrir('missao', null)).toMatchObject({ modelo: null, blocos: [] });
  });

  it('o que foi salvo abre igual', () => {
    const dados = {
      modelo: 'missa' as const,
      link_cifra: 'https://cifraclub.com.br/lista',
      escala: [{ usuario_id: '1', nome: 'Ana' }],
      blocos: [
        { nome: 'Santo', extra: true, pulado: true, musicas: [{ nome: 'Santo', link: null }] },
      ],
    };
    expect(paraSalvar(abrir('missa', dados))).toEqual(dados);
  });

  it('percebe mudança em qualquer parte, inclusive em um link ainda errado', () => {
    const aberto = abrir('missa', null);
    expect(saoIguais(aberto, { ...aberto })).toBe(true);
    expect(saoIguais(aberto, { ...aberto, link_cifra: 'errado' })).toBe(false);
    expect(saoIguais(aberto, { ...aberto, blocos: aberto.blocos.slice(1) })).toBe(false);
    expect(saoIguais(aberto, { ...aberto, escala: [{ usuario_id: null, nome: 'Beto' }] })).toBe(
      false,
    );
  });
});

describe('escala', () => {
  it('liga à conta quem tem conta, e aceita nome avulso', () => {
    expect(adicionarNome([], ' joao  pedro ', MUSICOS)).toEqual({
      escala: [{ usuario_id: '2', nome: 'João Pedro' }],
    });
    expect(adicionarNome([], ' Beto ', MUSICOS)).toEqual({
      escala: [{ usuario_id: null, nome: 'Beto' }],
    });
  });

  it('recusa nome vazio e repetido', () => {
    expect(adicionarNome([], '  ', MUSICOS)).toEqual({ erro: 'Digite um nome para adicionar.' });
    const escala = [
      // Ana mudou de nome depois de entrar na escala, mas a conta é a mesma.
      { usuario_id: '1', nome: 'Aninha' },
      { usuario_id: null, nome: 'Beto' },
    ];
    expect(adicionarNome(escala, 'ana', MUSICOS)).toEqual({ erro: 'Ana já está na escala.' });
    expect(adicionarNome(escala, 'BETO', MUSICOS)).toEqual({ erro: 'BETO já está na escala.' });
  });

  it('sugere só quem combina e ainda não entrou', () => {
    expect(sugerir(MUSICOS, [], 'joao')).toEqual([MUSICOS[1]]);
    expect(sugerir(MUSICOS, [], 'a')).toEqual(MUSICOS);
    expect(sugerir(MUSICOS, [{ usuario_id: '1', nome: 'Ana' }], 'a')).toEqual([MUSICOS[1]]);
    expect(sugerir(MUSICOS, [], ' ')).toEqual([]);
  });
});

describe('trocar o modelo', () => {
  it('leva os blocos preenchidos para extras, no fim, sem perder música', () => {
    let blocos = comMusica(abrir('missa', null).blocos, 'Entrada', 'Primeira');
    blocos = pular(comMusica(blocos, 'Santo', 'Segunda'), idDe(blocos, 'Santo'), true);
    const louvor = trocarModelo(blocos, 'noite_louvor');
    expect(nomes(louvor)).toEqual(['Marianas', 'Animadas', 'Oração', 'Entrada', 'Santo']);
    expect(louvor.map(({ extra }) => extra)).toEqual([false, false, false, true, true]);
    expect(titulos(louvor, 'Entrada')).toEqual(['Primeira']);
    expect(louvor.at(-1)).toMatchObject({ pulado: true });

    const deVolta = trocarModelo(louvor, 'missa');
    expect(nomes(deVolta)).toEqual(nomes(abrir('missa', null).blocos));
    expect(titulos(deVolta, 'Entrada')).toEqual(['Primeira']);
    expect(deVolta.every(({ extra }) => !extra)).toBe(true);
  });

  it('mantém o bloco que a pessoa criou, mesmo vazio', () => {
    const blocos = adicionarBloco(abrir('missa', null).blocos, ' Teatro ');
    expect(nomes(trocarModelo(blocos, 'noite_louvor')).at(-1)).toBe('Teatro');
  });
});

describe('blocos', () => {
  const louvor = () => abrir('noite_louvor', null).blocos;

  it('não cria bloco sem nome', () => {
    expect(adicionarBloco(louvor(), '  ')).toHaveLength(3);
    expect(adicionarBloco(louvor(), 'Teatro').at(-1)).toMatchObject({
      nome: 'Teatro',
      extra: true,
    });
  });

  it('o bloco pulado volta no mesmo lugar, com as músicas que tinha', () => {
    const blocos = comMusica(louvor(), 'Animadas', 'Eu navegarei');
    const id = idDe(blocos, 'Animadas');
    expect(pular(pular(blocos, id, true), id, false)).toEqual(blocos);
  });

  it('sobe e desce passando por cima dos pulados, e para nas pontas', () => {
    const blocos = pular(louvor(), '', true);
    const semMeio = pular(blocos, idDe(blocos, 'Animadas'), true);
    const oracao = idDe(blocos, 'Oração');
    expect(nomes(moverBloco(blocos, oracao, 'subir'))).toEqual(['Marianas', 'Oração', 'Animadas']);
    expect(nomes(moverBloco(semMeio, oracao, 'subir'))).toEqual(['Oração', 'Animadas', 'Marianas']);
    expect(moverBloco(blocos, oracao, 'descer')).toEqual(blocos);
    expect(moverBloco(blocos, idDe(blocos, 'Marianas'), 'subir')).toEqual(blocos);
  });
});

describe('músicas', () => {
  const base = () =>
    comMusica(comMusica(abrir('missa', null).blocos, 'Entrada', 'A'), 'Entrada', 'B');
  const primeira = (blocos: readonly BlocoNaTela[]) =>
    blocos.find(({ nome }) => nome === 'Entrada')?.musicas[0]?.id ?? '';

  it('um bloco aceita várias, e dá para editar, mover e remover', () => {
    const blocos = base();
    const entrada = idDe(blocos, 'Entrada');
    const a = primeira(blocos);
    expect(titulos(blocos, 'Entrada')).toEqual(['A', 'B']);
    const editada = guardarMusica(blocos, entrada, { nome: 'C', link: null }, a);
    expect(titulos(editada, 'Entrada')).toEqual(['C', 'B']);
    expect(titulos(moverMusica(blocos, entrada, a, 'descer'), 'Entrada')).toEqual(['B', 'A']);
    expect(titulos(moverMusica(blocos, entrada, a, 'subir'), 'Entrada')).toEqual(['A', 'B']);
    expect(titulos(removerMusica(blocos, entrada, a), 'Entrada')).toEqual(['B']);
  });

  it('salva com nome, com link ou com os dois', () => {
    expect(lerMusicaDigitada(' Kyrie ', '')).toEqual({ musica: { nome: 'Kyrie', link: null } });
    expect(lerMusicaDigitada('', 'youtu.be/a')).toEqual({
      musica: { nome: null, link: 'https://youtu.be/a' },
    });
    expect(lerMusicaDigitada(' ', ' ')).toEqual({
      erros: { nome: 'Preencha o nome ou o link para salvar.' },
    });
    expect(lerMusicaDigitada('Kyrie', 'errado')).toMatchObject({
      erros: { link: expect.any(String) },
    });
  });
});

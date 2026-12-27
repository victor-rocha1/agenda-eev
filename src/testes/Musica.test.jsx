import { screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { lerBanco, mudarBanco, recomecarBanco } from './banco/bancoLocal';
import * as fonte from '../data/musica';
import { abrir, ana, endereco, joao, victor } from './abrir';
import { usarExemplos } from './exemplos';

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'], now: new Date('2025-12-26T15:00:00-03:00') });
  usarExemplos();
  window.scrollTo = () => undefined;
});
afterEach(() => {
  recomecarBanco();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

const janela = async (nome) => within(await screen.findByRole('dialog', { name: nome }));
const botao = (nome) => screen.getByRole('button', { name: nome });
const salva = (id = 'missa') => lerBanco().musica[id];
const itens = () => screen.getAllByRole('listitem').map((item) => item.textContent);
const abrirMissa = async () => {
  const aberta = abrir('/musica/repertorio/missa', ana);
  await screen.findByRole('heading', { name: 'Escala' });
  return aberta;
};
/** Outra pessoa salva no banco enquanto a tela está aberta. */
const outraPessoaSalva = () =>
  mudarBanco(({ musica }) => {
    const atual = musica.missa;
    if (!atual) throw new Error('A missa de exemplo tem música.');
    atual.versao += 1;
    atual.salvo_por = 'Lucas';
    atual.salvo_em = '2025-12-26T17:14:00Z';
    atual.escala = [{ usuario_id: 'lucas', nome: 'Lucas' }];
  });

describe('acesso', () => {
  it.each([null, joao])('devolve %o para a agenda', async (pessoa) => {
    for (const inicio of ['/musica', '/musica/repertorio/missa']) {
      const { fechar } = abrir(inicio, pessoa);
      await screen.findAllByText('Reunião do Grupo');
      expect(endereco()).toBe('/');
      expect(screen.queryByRole('link', { name: 'Música' })).toBeNull();
      fechar();
    }
  });

  it.each([ana, victor])('abre para $nome', async (pessoa) => {
    abrir('/musica', pessoa);
    expect(await screen.findByRole('heading', { name: 'equipe de Música' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Música' })).toBeTruthy();
  });
});

describe('lista', () => {
  it('mostra só o que envolve a música, com a marca de preparo', async () => {
    abrir('/musica', ana);
    await screen.findByText('Missa da Juventude');
    const texto = itens().join('\n');
    for (const nome of [
      'Missa 27/12',
      'Noite de Louvor',
      'Missão na',
      'Ensaio',
      'Reunião da Música',
    ])
      expect(texto).toContain(nome);
    for (const nome of ['Reunião do Grupo', 'Coordenadores', 'Intercessão'])
      expect(texto).not.toContain(nome);
    expect(itens().find((item) => item?.includes('Juventude'))).toContain('Exige preparo');
  });

  it('filtra por tipo e mostra os anteriores do mais recente para o mais antigo', async () => {
    const { usuario } = abrir('/musica', ana);
    await screen.findByText('Missa da Juventude');
    await usuario.selectOptions(screen.getByRole('combobox', { name: 'Período' }), 'anteriores');
    expect(itens().map((item) => item?.slice(0, 8))).toEqual(['Dom14/12', 'Ter09/12', 'Sáb29/11']);
    await usuario.selectOptions(
      screen.getByRole('combobox', { name: 'Tipo de compromisso' }),
      'missao',
    );
    expect(screen.getByText('Nenhum compromisso com esses filtros')).toBeTruthy();
  });

  it('filtra pela escala: eu, outra pessoa ou todos', async () => {
    mudarBanco(({ musica }) => {
      const escala = [
        { usuario_id: 'lucas', nome: 'Lucas' },
        { usuario_id: null, nome: 'Zeca' },
      ];
      musica['missao-na-comunidade'] = { ...musica.missa, escala };
    });
    const { usuario } = abrir('/musica', ana);
    await screen.findByText('Missa da Juventude');
    const lista = screen.getByRole('combobox', { name: 'Quem está na escala' });
    const opcoes = within(lista).getAllByRole('option');
    expect(opcoes.map(({ textContent }) => textContent)).toEqual([
      'Todos',
      'Eu',
      'Lucas',
      'Maria',
      'Pedro',
      'Victor',
      'Zeca',
    ]);
    const titulos = () => screen.queryAllByRole('listitem').map((item) => item.textContent);
    await usuario.selectOptions(lista, 'Eu');
    expect(titulos()).toHaveLength(2);
    expect(titulos().join()).not.toContain('Missão');
    await usuario.selectOptions(lista, 'Zeca');
    expect(titulos()).toHaveLength(1);
    expect(titulos()[0]).toContain('Missão na Comunidade');
    await usuario.selectOptions(lista, 'Maria');
    expect(screen.getByText('Nenhum compromisso com esses filtros')).toBeTruthy();
    await usuario.selectOptions(lista, 'Todos');
    expect(titulos().length).toBeGreaterThan(5);
  });

  it('o filtro da escala vale junto com os outros e fica no endereço', async () => {
    const { usuario } = abrir('/musica?escala=eu&tipo=missa', ana);
    await screen.findByText('Missa 27/12');
    expect(itens()).toHaveLength(1);
    await usuario.selectOptions(screen.getByRole('combobox', { name: 'Período' }), 'anteriores');
    expect(screen.getByText('Nenhum compromisso com esses filtros')).toBeTruthy();
  });

  it('um nome que não existe mais no endereço vale como Todos', async () => {
    abrir('/musica?escala=ninguem', ana);
    await screen.findByText('Missa da Juventude');
    expect(screen.getByRole('combobox', { name: 'Quem está na escala' })).toHaveProperty(
      'value',
      'todos',
    );
  });

  it('ensaio abre só o detalhe, e a volta mantém o filtro', async () => {
    const { usuario } = abrir('/musica?tipo=ensaio', ana);
    await usuario.click(await screen.findByRole('link', { name: /Ensaio Geral/ }));
    await janela('Ensaio Geral');
    expect(endereco()).toBe('/musica/compromisso/ensaio-geral');
    await usuario.click(botao('Fechar'));
    await waitFor(() => expect(endereco()).toBe('/musica'));
    expect(itens()).toHaveLength(1);
  });

  it('não abre repertório de ensaio nem de compromisso que não existe', async () => {
    for (const id of ['ensaio-geral', 'intercessao', 'nada']) {
      const { fechar } = abrir(`/musica/repertorio/${id}`, ana);
      expect(
        await screen.findByRole('heading', { name: 'compromisso não encontrado' }),
      ).toBeTruthy();
      fechar();
    }
  });
});

describe('escala', () => {
  it('sugere quem é da equipe, aceita avulso, recusa repetido e só grava ao salvar', async () => {
    const { usuario } = abrir('/musica/repertorio/missa-da-juventude', ana);
    const campo = await screen.findByLabelText('Novo nome');
    await usuario.type(campo, 'lu');
    await usuario.click(
      within(screen.getByRole('list', { name: 'Sugestões' })).getByRole('button', {
        name: 'Lucas',
      }),
    );
    await usuario.type(campo, 'Beto{Enter}');
    await usuario.type(campo, 'beto{Enter}');
    expect(screen.getByText('beto já está na escala.')).toBeTruthy();
    await usuario.clear(campo);
    await usuario.click(botao('Adicionar'));
    expect(screen.getByText('Digite um nome para adicionar.')).toBeTruthy();
    await usuario.type(campo, 'Ana{Enter}');
    await usuario.click(botao('Tirar Ana da escala'));
    expect(salva('missa-da-juventude')).toBeUndefined();

    await usuario.click(botao('Salvar alterações'));
    expect(await screen.findByText('Escala e repertório salvos.')).toBeTruthy();
    expect(salva('missa-da-juventude')).toMatchObject({
      versao: 1,
      escala: [
        { usuario_id: 'lucas', nome: 'Lucas' },
        { usuario_id: null, nome: 'Beto' },
      ],
    });
  });
});

describe('nome digitado e não adicionado', () => {
  it('não salva sem avisar, e leva a pessoa ao campo', async () => {
    const { usuario } = abrir('/musica/repertorio/missa-da-juventude', ana);
    const campo = await screen.findByLabelText('Novo nome');
    await usuario.type(campo, 'Carla');
    await usuario.click(botao('Salvar alterações'));
    expect(screen.getByText('Toque em Adicionar ou apague o nome.')).toBeTruthy();
    expect(document.activeElement).toBe(campo);
    expect(salva('missa-da-juventude')).toBeUndefined();

    await usuario.click(botao('Adicionar'));
    expect(screen.queryByText('Toque em Adicionar ou apague o nome.')).toBeNull();
    await usuario.click(botao('Salvar alterações'));
    expect(await screen.findByText('Escala e repertório salvos.')).toBeTruthy();
    expect(salva('missa-da-juventude').escala).toEqual([{ usuario_id: null, nome: 'Carla' }]);
  });

  it('com o link da cifra errado, também leva ao campo', async () => {
    const { usuario } = abrir('/musica/repertorio/missa-da-juventude', ana);
    const campo = await screen.findByLabelText('Link da lista (opcional)');
    await usuario.type(campo, 'errado');
    await usuario.click(botao('Salvar alterações'));
    expect(document.activeElement).toBe(campo);
  });
});

describe('repertório', () => {
  it('adiciona, corrige os erros, edita e remove músicas', async () => {
    const { usuario } = await abrirMissa();
    await usuario.click(botao('Adicionar música em Entrada'));
    let tela = await janela('Música em Entrada');
    await usuario.click(tela.getByRole('button', { name: 'Salvar música' }));
    expect(tela.getByText('Preencha o nome ou o link para salvar.')).toBeTruthy();
    await usuario.type(tela.getByLabelText('Link'), 'errado');
    await usuario.click(tela.getByRole('button', { name: 'Salvar música' }));
    expect(tela.getByText(/Este link não é válido/)).toBeTruthy();
    expect(tela.getByLabelText('Link')).toHaveProperty('value', 'errado');
    await usuario.clear(tela.getByLabelText('Link'));
    await usuario.type(tela.getByLabelText('Nome'), 'Eis-me aqui');
    await usuario.click(tela.getByRole('button', { name: 'Salvar música' }));

    await usuario.click(botao('Editar Kyrie'));
    tela = await janela('Música em Ato Penitencial');
    await usuario.click(tela.getByRole('button', { name: 'Remover música' }));
    expect(screen.queryByText('Kyrie')).toBeNull();

    await usuario.click(botao('Salvar alterações'));
    await screen.findByText('Escala e repertório salvos.');
    const blocos = salva()?.blocos ?? [];
    expect(blocos.find(({ nome }) => nome === 'Entrada')?.musicas).toHaveLength(2);
    expect(blocos.find(({ nome }) => nome === 'Ato Penitencial')?.musicas).toEqual([]);
  });

  it('o ícone abre o link em outra aba', async () => {
    await abrirMissa();
    const link = screen.getByRole('link', { name: 'Abrir Kyrie em outra aba' });
    expect(link.getAttribute('href')).toBe('https://youtu.be/p3__LsTHMzQ');
    expect(link.getAttribute('target')).toBe('_blank');
  });

  it('tira, traz de volta, cria e reordena, e o texto segue a mesma ordem', async () => {
    const { usuario } = await abrirMissa();
    await usuario.click(botao('Não vai ter Acendimento da Vela'));
    expect(screen.getByRole('heading', { name: 'Não vai ter neste dia' })).toBeTruthy();
    await usuario.click(botao('Trazer Antífona de comunhão de volta'));
    await usuario.click(botao('Adicionar bloco'));
    let tela = await janela('Adicionar bloco');
    await usuario.click(tela.getByRole('button', { name: 'Adicionar bloco' }));
    expect(tela.getByText('Preencha o nome do bloco.')).toBeTruthy();
    await usuario.type(tela.getByLabelText('Nome do bloco'), 'Teatro');
    await usuario.click(tela.getByRole('button', { name: 'Adicionar bloco' }));

    await usuario.click(botao('Reordenar'));
    tela = await janela('Reordenar repertório');
    expect(tela.queryByText('Acendimento da Vela')).toBeNull();
    expect(tela.getByRole('button', { name: 'Subir Entrada' })).toHaveProperty('disabled', true);
    expect(tela.getByRole('button', { name: 'Descer Teatro' })).toHaveProperty('disabled', true);
    await usuario.click(tela.getByRole('button', { name: 'Descer Entrada' }));
    expect(document.activeElement).toBe(tela.getByRole('button', { name: 'Descer Entrada' }));
    await usuario.click(tela.getByRole('button', { name: 'Pronto' }));

    await usuario.click(botao(/^Copiar escala e repertório/));
    await usuario.click(
      (await janela('Salvar antes de copiar?')).getByRole('button', { name: 'Salvar e copiar' }),
    );
    tela = await janela('Escala e repertório');
    const texto = tela.getByRole('region', { name: 'Prévia do texto' }).textContent;
    expect(texto).toMatch(
      /\*Repertório\*\n\n\*Ato Penitencial\*\n- Kyrie[^\n]+\n\n\*Entrada\*\n- https/,
    );
    expect(texto).not.toContain('Acendimento da Vela');
    expect(texto).not.toContain('Teatro');
    await usuario.click(tela.getByRole('button', { name: 'Copiar texto' }));
    expect(await navigator.clipboard.readText()).toBe(texto);
  });

  it('trocar o modelo com músicas pergunta antes e guarda tudo em extras', async () => {
    const { usuario } = await abrirMissa();
    await usuario.click(botao('Noite de Louvor'));
    await usuario.click(
      (await janela('Trocar para Noite de Louvor?')).getByRole('button', { name: 'Trocar modelo' }),
    );
    expect(screen.getByRole('heading', { name: 'Marianas' })).toBeTruthy();
    expect(screen.getByText('Kyrie')).toBeTruthy();
  });

  it('Missão pede o modelo antes de salvar', async () => {
    const { usuario } = abrir('/musica/repertorio/missao-na-comunidade', ana);
    await usuario.type(await screen.findByLabelText('Novo nome'), 'Beto{Enter}');
    await usuario.click(botao('Salvar alterações'));
    expect(screen.getByRole('alert').textContent).toBe('Escolha um modelo para salvar.');
    await usuario.click(botao('Missa'));
    expect(screen.queryByRole('alert')).toBeNull();
    await usuario.click(botao('Salvar alterações'));
    await screen.findByText('Escala e repertório salvos.');
    expect(salva('missao-na-comunidade')?.modelo).toBe('missa');
  });
});

describe('Cifra Club', () => {
  it('desliga os botões sem link, recusa link errado e copia o certo', async () => {
    const { usuario } = await abrirMissa();
    const campo = screen.getByLabelText('Link da lista (opcional)');
    expect(screen.getByRole('link', { name: 'Abrir' }).getAttribute('href')).toBe(
      'https://cifraclub.com.br/lista',
    );
    await usuario.click(botao('Copiar link'));
    expect(await navigator.clipboard.readText()).toBe('https://cifraclub.com.br/lista');
    expect(await screen.findByText('Link copiado.')).toBeTruthy();

    await usuario.clear(campo);
    expect(botao('Abrir')).toHaveProperty('disabled', true);
    expect(botao('Copiar link')).toHaveProperty('disabled', true);
    await usuario.type(campo, 'errado');
    await usuario.click(botao('Salvar alterações'));
    expect(screen.getByText(/Este link não é válido/)).toBeTruthy();
    expect(salva()?.versao).toBe(1);
  });
});

describe('salvar sem perder nada', () => {
  const mudarEscala = (usuario) => usuario.type(screen.getByLabelText('Novo nome'), 'Beto{Enter}');

  it('só liga o botão quando há mudança, e desliga depois de salvar', async () => {
    const { usuario } = await abrirMissa();
    expect(botao('Salvar alterações')).toHaveProperty('disabled', true);
    await mudarEscala(usuario);
    await usuario.dblClick(botao('Salvar alterações'));
    await screen.findByText('Escala e repertório salvos.');
    expect(botao('Salvar alterações')).toHaveProperty('disabled', true);
    expect(salva()?.versao).toBe(2);
  });

  it('pergunta ao sair, e "Salvar e sair" grava antes de ir', async () => {
    const { usuario } = await abrirMissa();
    await mudarEscala(usuario);
    await usuario.click(botao('Voltar para a lista'));
    let pergunta = await janela('Sair sem salvar?');
    await usuario.click(pergunta.getByRole('button', { name: 'Continuar editando' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(screen.getByText('Beto')).toBeTruthy();

    await usuario.click(screen.getByRole('link', { name: 'Agenda' }));
    pergunta = await janela('Sair sem salvar?');
    await usuario.click(pergunta.getByRole('button', { name: 'Salvar e sair' }));
    await waitFor(() => expect(endereco()).toBe('/'));
    expect(salva()?.escala.at(-1)).toEqual({ usuario_id: null, nome: 'Beto' });
  });

  it('o botão Sair também pergunta, e só depois encerra o acesso', async () => {
    const { usuario } = await abrirMissa();
    await mudarEscala(usuario);
    await usuario.click(screen.getByRole('link', { name: 'Sair' }));
    const pergunta = await janela('Sair sem salvar?');
    expect(screen.getByRole('link', { name: 'Ana, minha conta' })).toBeTruthy();
    await usuario.click(pergunta.getByRole('button', { name: 'Sair sem salvar' }));
    expect(await screen.findByRole('link', { name: 'Entrar' })).toBeTruthy();
    expect(endereco()).toBe('/');
  });

  it('sem internet, mostra o erro e mantém o que foi digitado', async () => {
    vi.spyOn(fonte, 'salvarMusica').mockRejectedValue(new Error('sem internet'));
    const { usuario } = await abrirMissa();
    await mudarEscala(usuario);
    await usuario.click(botao('Salvar alterações'));
    expect((await screen.findByRole('alert')).textContent).toContain('Não foi possível salvar.');
    expect(screen.getByText('Beto')).toBeTruthy();
    expect(botao('Salvar alterações')).toHaveProperty('disabled', false);
  });

  it('avisa que outra pessoa salvou, e mostra a versão dela', async () => {
    const { usuario } = await abrirMissa();
    await mudarEscala(usuario);
    outraPessoaSalva();
    await usuario.click(botao('Salvar alterações'));
    const aviso = await janela('Outra pessoa salvou antes');
    expect(
      aviso.getByText('Lucas salvou este repertório às 14h14, enquanto você editava.'),
    ).toBeTruthy();
    expect(salva()?.escala).toHaveLength(1);
    await usuario.click(aviso.getByRole('button', { name: 'Ver a versão de Lucas' }));
    await waitFor(() => expect(screen.queryByText('Beto')).toBeNull());
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(botao('Tirar Lucas da escala')).toBeTruthy();
    expect(botao('Salvar alterações')).toHaveProperty('disabled', true);
  });

  it('usa a minha versão só quando a pessoa escolhe', async () => {
    const { usuario } = await abrirMissa();
    await mudarEscala(usuario);
    outraPessoaSalva();
    await usuario.click(botao('Salvar alterações'));
    await usuario.click(
      (await janela('Outra pessoa salvou antes')).getByText('Usar a minha versão'),
    );
    await screen.findByText('Escala e repertório salvos.');
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(salva()).toMatchObject({ versao: 3 });
    expect(salva()?.escala).toHaveLength(5);
  });
});

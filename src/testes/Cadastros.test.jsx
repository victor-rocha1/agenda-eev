import { screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { lerBanco, mudarBanco, recomecarBanco } from '../data/bancoLocal';
import * as fonte from '../data/cadastros';
import { abrir, ana, comPermissoes, endereco, joao, victor } from './abrir';
import { usarExemplos } from './exemplos';

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'], now: new Date('2025-12-26T15:00:00-03:00') });
  usarExemplos();
});
afterEach(() => {
  recomecarBanco();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

const janela = async (nome) => within(await screen.findByRole('dialog', { name: nome }));
const botao = (name) => screen.findByRole('button', { name });
const TAGS = '/lideranca/cadastros/tags';
const ENDERECOS = '/lideranca/cadastros/enderecos';
const MODELOS = '/lideranca/cadastros/modelos';
const TEXTOS = '/lideranca/textos';

describe('acesso', () => {
  it.each([null, joao, ana])('devolve %o para a agenda', async (pessoa) => {
    for (const inicio of [TAGS, TEXTOS]) {
      const { fechar } = abrir(inicio, pessoa);
      await waitFor(() => expect(endereco()).toBe('/'));
      fechar();
    }
  });

  it('uma permissão só abre as tags, os endereços, os modelos e os textos', async () => {
    const { usuario } = abrir('/', comPermissoes('mudar_textos'));
    await usuario.click(await screen.findByRole('link', { name: 'Liderança' }));
    expect(endereco()).toBe(TAGS);
    for (const nome of ['Endereços', 'Modelos', 'Textos']) expect(await botao(nome)).toBeTruthy();
    expect(screen.queryByRole('link', { name: 'Voltar para o calendário' })).toBeNull();
  });

  it('um cadastro que não existe leva para as tags', async () => {
    abrir('/lideranca/cadastros/outro', victor);
    await waitFor(() => expect(endereco()).toBe(TAGS));
  });
});

it('abre pelo calendário da Liderança, troca de cadastro e volta', async () => {
  const { usuario } = abrir('/lideranca', victor);
  await usuario.click(await screen.findByRole('link', { name: 'Tags, endereços e modelos' }));
  expect(endereco()).toBe(TAGS);
  await usuario.click(await botao('Endereços'));
  expect(endereco()).toBe(ENDERECOS);
  await usuario.click(await botao('Textos'));
  expect(endereco()).toBe(TEXTOS);
  await usuario.click(screen.getByRole('link', { name: 'Voltar para o calendário' }));
  expect(endereco()).toBe('/lideranca');
});

describe('tags', () => {
  it('cria uma tag e ela já aparece no cadastro de compromissos', async () => {
    const { usuario } = abrir(TAGS, victor);
    await usuario.click(await botao('Nova tag'));
    const tela = await janela('Nova tag');
    await usuario.click(tela.getByRole('button', { name: 'Salvar tag' }));
    expect(tela.getByText('Preencha o nome.')).toBeTruthy();
    expect(document.activeElement).toBe(tela.getByLabelText('Nome'));

    await usuario.type(tela.getByLabelText('Nome'), 'Teatro');
    await usuario.click(tela.getByRole('radio', { name: 'Roxo' }));
    await usuario.click(tela.getByRole('radio', { name: /Escolher em cada compromisso/ }));
    expect(tela.queryByLabelText('Modelo sugerido')).toBeNull();
    await usuario.click(tela.getByRole('switch', { name: /^Tem escala e repertório/ }));
    await usuario.selectOptions(tela.getByLabelText('Modelo sugerido'), 'Noite de Louvor');
    await usuario.click(tela.getByRole('button', { name: 'Salvar tag' }));

    expect(await screen.findByText('Tag salva.')).toBeTruthy();
    expect(lerBanco().tags.at(-1)).toMatchObject({
      nome: 'Teatro',
      cor: 'roxo',
      quem_ve: null,
      tem_repertorio: true,
      modelo: 'noite_louvor',
    });
    await usuario.click(screen.getByRole('link', { name: 'Voltar para o calendário' }));
    await usuario.click(await botao('Novo compromisso'));
    const cadastro = await janela('Novo compromisso');
    await usuario.click(cadastro.getByRole('button', { name: 'Teatro' }));
    expect(cadastro.getByText('Tem escala e repertório. Escolha abaixo quem vê.')).toBeTruthy();
  });

  it('recusa um nome que já existe', async () => {
    const { usuario } = abrir(TAGS, victor);
    await usuario.click(await botao('Nova tag'));
    const tela = await janela('Nova tag');
    await usuario.type(tela.getByLabelText('Nome'), 'missa');
    await usuario.click(tela.getByRole('button', { name: 'Salvar tag' }));
    expect(await tela.findByText('Já existe outro com esse nome.')).toBeTruthy();
    expect(lerBanco().tags).toHaveLength(7);
  });

  it('mudar o nome muda na agenda', async () => {
    const { usuario } = abrir(TAGS, victor);
    await usuario.click((await screen.findAllByRole('button', { name: 'Editar Missão' }))[0]);
    const tela = await janela('Editar tag');
    await usuario.clear(tela.getByLabelText('Nome'));
    await usuario.type(tela.getByLabelText('Nome'), 'Visita');
    await usuario.click(tela.getByRole('button', { name: 'Salvar tag' }));
    await usuario.click(await screen.findByRole('link', { name: 'Agenda' }));
    expect(await screen.findByText('Visita')).toBeTruthy();
  });

  it('avisa que mudar quem vê muda também os compromissos antigos', async () => {
    const { usuario } = abrir(TAGS, victor);
    await usuario.click((await screen.findAllByRole('button', { name: 'Editar Reunião' }))[0]);
    const tela = await janela('Editar tag');
    const aviso = /também os que já existem/;
    expect(tela.queryByText(aviso)).toBeNull();
    await usuario.click(tela.getByRole('radio', { name: /Todos/ }));
    expect(tela.getByText(aviso)).toBeTruthy();
  });

  it('a que está em uso é arquivada, some do cadastro e pode voltar', async () => {
    const { usuario } = abrir(TAGS, victor);
    const editar = async () =>
      usuario.click((await screen.findAllByRole('button', { name: 'Editar Missão' }))[0]);
    await editar();
    await usuario.click(await botao('Excluir tag'));
    const pergunta = await janela('Excluir Missão?');
    await usuario.click(pergunta.getByRole('button', { name: 'Excluir tag' }));
    expect(await screen.findByText('Tag arquivada, porque já está em uso.')).toBeTruthy();
    expect(screen.getAllByText('Arquivada').length).toBeGreaterThan(0);

    const { fechar, usuario: outro } = abrir('/lideranca/novo', victor);
    const cadastro = await janela('Novo compromisso');
    expect(cadastro.queryByRole('button', { name: 'Missão' })).toBeNull();
    await outro.click(cadastro.getByRole('button', { name: 'Fechar' }));
    fechar();

    await editar();
    await usuario.click(await botao('Voltar a usar'));
    await waitFor(() => expect(screen.queryByText('Arquivada')).toBeNull());
    expect(lerBanco().tags.every(({ arquivada }) => !arquivada)).toBe(true);
  });
});

describe('endereços', () => {
  it('salva o lugar, que aparece ao digitar no cadastro, e o detalhe abre o mapa', async () => {
    const { usuario } = abrir(ENDERECOS, victor);
    await usuario.click(await botao('Novo endereço'));
    const tela = await janela('Novo endereço');
    await usuario.type(tela.getByLabelText('Nome do lugar'), 'Capela São José');
    await usuario.type(tela.getByLabelText('Endereço (opcional)'), 'Rua A, 10');
    await usuario.click(tela.getByRole('button', { name: 'Salvar endereço' }));
    expect(await screen.findByText('Endereço salvo.')).toBeTruthy();

    await usuario.click(screen.getByRole('link', { name: 'Voltar para o calendário' }));
    await usuario.click(await botao('Novo compromisso'));
    const cadastro = await janela('Novo compromisso');
    await usuario.type(cadastro.getByLabelText('Título'), 'Retiro');
    await usuario.click(cadastro.getByRole('button', { name: 'Evento' }));
    await usuario.type(cadastro.getByLabelText('Data'), '2026-01-20');
    await usuario.type(cadastro.getByLabelText('Local (opcional)'), 'sao jo');
    await usuario.click(cadastro.getByRole('button', { name: /Capela São José/ }));
    expect(cadastro.getByLabelText('Local (opcional)')).toHaveProperty('value', 'Capela São José');
    await usuario.click(cadastro.getByRole('button', { name: 'Salvar compromisso' }));

    await usuario.click(await screen.findByRole('link', { name: 'Agenda' }));
    await usuario.click(await screen.findByRole('link', { name: /Retiro/ }));
    const detalhe = await janela('Retiro');
    const mapa = detalhe.getByRole('link', { name: /Rua A, 10/ });
    expect(mapa.getAttribute('href')).toBe(
      'https://www.google.com/maps/search/?api=1&query=Capela%20S%C3%A3o%20Jos%C3%A9%2C%20Rua%20A%2C%2010',
    );
  });

  it('exclui só depois de confirmar', async () => {
    mudarBanco((banco) => {
      banco.enderecos = [{ id: '1', nome: 'Matriz', endereco: null }];
    });
    const { usuario } = abrir(ENDERECOS, victor);
    await usuario.click((await screen.findAllByRole('button', { name: 'Editar Matriz' }))[0]);
    await usuario.click(await botao('Excluir endereço'));
    const pergunta = await janela('Excluir Matriz?');
    expect(lerBanco().enderecos).toHaveLength(1);
    await usuario.click(pergunta.getByRole('button', { name: 'Excluir endereço' }));
    expect(await screen.findByText('Nenhum endereço salvo ainda')).toBeTruthy();
  });
});

describe('modelos', () => {
  it('não salva com uma parte digitada e não adicionada', async () => {
    const { usuario } = abrir(MODELOS, victor);
    await usuario.click(
      (await screen.findAllByRole('button', { name: 'Editar Noite de Louvor' }))[0],
    );
    const tela = await janela('Editar modelo');
    await usuario.type(tela.getByLabelText('Nova parte'), 'Envio');
    await usuario.click(tela.getByRole('button', { name: 'Salvar modelo' }));
    expect(tela.getByText('Toque em Adicionar ou apague a parte.')).toBeTruthy();
    await usuario.click(tela.getByRole('button', { name: 'Adicionar' }));
    await usuario.click(tela.getByRole('button', { name: 'Salvar modelo' }));
    expect(await screen.findByText('Modelo salvo.')).toBeTruthy();
    const { blocos, ...resto } = lerBanco().modelos[1];
    expect(blocos.at(-1)).toBe('Envio');
    expect(resto).not.toHaveProperty('parte');
  });

  it('monta as partes na ordem, e o repertório novo já abre com elas', async () => {
    const { usuario } = abrir(MODELOS, victor);
    await usuario.click(
      (await screen.findAllByRole('button', { name: 'Editar Noite de Louvor' }))[0],
    );
    const tela = await janela('Editar modelo');
    await usuario.type(tela.getByLabelText('Nova parte'), 'Abertura{Enter}');
    await usuario.type(tela.getByLabelText('Nova parte'), 'marianas');
    await usuario.click(tela.getByRole('button', { name: 'Adicionar' }));
    expect(tela.getByText('marianas já está no modelo.')).toBeTruthy();
    for (let vez = 0; vez < 3; vez++)
      await usuario.click(tela.getByRole('button', { name: 'Subir Abertura' }));
    expect(tela.getByRole('button', { name: 'Subir Abertura' })).toHaveProperty('disabled', true);
    await usuario.click(tela.getByRole('button', { name: 'Tirar Oração' }));
    await usuario.click(tela.getByRole('button', { name: 'Salvar modelo' }));
    expect(await screen.findByText('Modelo salvo.')).toBeTruthy();
    expect(lerBanco().modelos[1].blocos).toEqual(['Abertura', 'Marianas', 'Animadas']);
  });

  it('pergunta antes de fechar com mudanças não salvas', async () => {
    const { usuario } = abrir(MODELOS, victor);
    await usuario.click(await botao('Novo modelo'));
    await usuario.type(await screen.findByLabelText('Nome'), 'Vigília');
    await usuario.click(await botao('Fechar'));
    const pergunta = await janela('Sair sem salvar?');
    await usuario.click(pergunta.getByRole('button', { name: 'Sair sem salvar' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(lerBanco().modelos).toHaveLength(2);
  });
});

describe('textos', () => {
  it('mudam o título da agenda e o do resumo', async () => {
    const { usuario } = abrir(TEXTOS, victor);
    const forte = await screen.findByLabelText('Título da agenda, parte em negrito');
    await usuario.clear(forte);
    await usuario.click(await botao('Salvar textos'));
    expect(screen.getByText('Preencha este texto.')).toBeTruthy();
    await usuario.type(forte, 'Em Espírito');
    const resumo = screen.getByLabelText('Título do resumo para WhatsApp');
    await usuario.clear(resumo);
    await usuario.type(resumo, 'Agenda da equipe');
    await usuario.click(await botao('Salvar textos'));
    expect(await screen.findByText('Textos salvos.')).toBeTruthy();

    await usuario.click(screen.getByRole('link', { name: 'Agenda' }));
    expect(await screen.findByRole('heading', { name: 'agenda Em Espírito' })).toBeTruthy();
    await usuario.click(await botao('Copiar resumo para WhatsApp'));
    expect(await screen.findByText(/\*Agenda semanal da equipe\*/)).toBeTruthy();
  });

  it('continuam na tela quando o banco não responde', async () => {
    vi.spyOn(fonte, 'salvarTextos').mockRejectedValue(new Error('sem internet'));
    const { usuario } = abrir(TEXTOS, victor);
    const leve = await screen.findByLabelText('Título da agenda, parte em itálico');
    await usuario.type(leve, ' nova');
    await usuario.click(await botao('Salvar textos'));
    expect((await screen.findByRole('alert')).textContent).toContain('Não foi possível salvar.');
    expect(leve).toHaveProperty('value', 'agenda nova');
  });
});

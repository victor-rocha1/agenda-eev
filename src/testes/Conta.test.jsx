import { screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { recomecarBanco } from './banco/bancoLocal';
import { abrir, ana, bia, endereco, joao, victor } from './abrir';
import { usarExemplos } from './exemplos';

afterEach(recomecarBanco);

const janela = async (nome) => within(await screen.findByRole('dialog', { name: nome }));

describe('entrar', () => {
  it('tem só o Google e a volta', async () => {
    const entrar = vi.fn(() => Promise.resolve());
    const { usuario } = abrir('/entrar', null, { entrar });
    expect(screen.queryByRole('link', { name: 'Entrar' })).toBeNull();
    await usuario.click(screen.getByRole('button', { name: 'Entrar com Google' }));
    expect(entrar).toHaveBeenCalledOnce();
    await usuario.click(screen.getByRole('link', { name: 'Voltar para a agenda' }));
    expect(endereco()).toBe('/');
  });

  it.each([
    ['access_denied', /Você cancelou a entrada/],
    ['server_error', /O Google não concluiu a entrada/],
  ])('explica quando o Google devolve %s', (motivo, texto) => {
    abrir(`/entrar?error=${motivo}`);
    expect(screen.getByRole('alert').textContent).toMatch(texto);
  });

  it('avisa quando não consegue falar com o Google', async () => {
    const entrar = () => Promise.reject(new Error('sem internet'));
    const { usuario } = abrir('/entrar', null, { entrar });
    await usuario.click(screen.getByRole('button', { name: 'Entrar com Google' }));
    expect((await screen.findByRole('alert')).textContent).toContain('Não foi possível entrar.');
  });

  it('quem já entrou vai para a agenda', async () => {
    abrir('/entrar', joao);
    await waitFor(() => expect(endereco()).toBe('/'));
  });

  it('a página de privacidade explica como apagar', async () => {
    abrir('/privacidade');
    expect(screen.getByRole('heading', { name: 'Como apagar' })).toBeTruthy();
  });
});

describe('enquanto o acesso é conferido', () => {
  it('a área fechada espera, em vez de mandar a pessoa embora', async () => {
    abrir('/musica', null, { situacao: 'carregando' });
    expect(await screen.findByRole('status', { name: 'Carregando o seu acesso' })).toBeTruthy();
    expect(endereco()).toBe('/musica');
    expect(screen.queryByRole('link', { name: 'Entrar' })).toBeNull();
  });

  it('sem internet, deixa tentar de novo', async () => {
    const tentarDeNovo = vi.fn();
    const { usuario } = abrir('/conta', null, { situacao: 'erro', tentarDeNovo });
    await usuario.click(await screen.findByRole('button', { name: 'Tentar de novo' }));
    expect(tentarDeNovo).toHaveBeenCalled();
    expect(endereco()).toBe('/conta');
  });

  it('na volta do Google, o botão mostra que está carregando', async () => {
    abrir('/entrar?code=abc', null, { situacao: 'carregando' });
    const botao = await screen.findByRole('button', { name: 'Entrar com Google' });
    expect(botao.getAttribute('aria-busy')).toBe('true');
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('avisa quando o Google mandou de volta e a entrada não aconteceu', async () => {
    abrir('/entrar?code=vencido');
    expect((await screen.findByRole('alert')).textContent).toContain('não concluiu a entrada');
  });

  it('avisa quando entrou, mas o acesso não pôde ser lido', async () => {
    abrir('/entrar', null, { situacao: 'erro' });
    expect((await screen.findByRole('alert')).textContent).toContain('conferir o seu acesso');
  });
});

describe('acesso', () => {
  it('nenhuma tela manda pedir acesso a alguém', async () => {
    for (const inicio of ['/', '/conta', '/entrar', '/privacidade']) {
      const { fechar } = abrir(inicio, inicio === '/entrar' ? null : joao);
      await screen.findByRole('main');
      expect(document.body.textContent).not.toMatch(/peça|liberação|definido pela/i);
      fechar();
    }
  });
});

describe('minha conta', () => {
  it('o visitante volta para a agenda', async () => {
    abrir('/conta');
    await waitFor(() => expect(endereco()).toBe('/'));
  });

  it.each([
    [bia, 'Visitante'],
    [joao, 'Membro'],
    [ana, 'Músico'],
    [victor, 'Músico'],
    [victor, 'Liderança'],
  ])('tocar no nome mostra os dados de %o', async (pessoa, acesso) => {
    const { usuario } = abrir('/', pessoa);
    await usuario.click(screen.getByRole('link', { name: `${pessoa.nome}, minha conta` }));
    expect(screen.getByLabelText('Nome')).toHaveProperty('value', pessoa.nome);
    const dados = within(screen.getByRole('main'));
    expect(dados.getByText(pessoa.email)).toBeTruthy();
    expect(dados.getByText(acesso)).toBeTruthy();
    expect(dados.getAllByRole('textbox')).toHaveLength(1);
  });

  it('muda o nome, e não aceita nome vazio', async () => {
    const mudarNome = vi.fn(() => Promise.resolve());
    const { usuario } = abrir('/conta', ana, { mudarNome });
    const campo = screen.getByLabelText('Nome');
    await usuario.clear(campo);
    await usuario.type(campo, '  ');
    await usuario.click(screen.getByRole('button', { name: 'Salvar nome' }));
    expect(screen.getByText('Preencha o seu nome.')).toBeTruthy();
    expect(mudarNome).not.toHaveBeenCalled();
    await usuario.type(campo, 'Ana Clara ');
    await usuario.click(screen.getByRole('button', { name: 'Salvar nome' }));
    expect(await screen.findByText('Nome salvo.')).toBeTruthy();
    expect(mudarNome).toHaveBeenCalledWith('Ana Clara');
    expect(screen.getByRole('link', { name: 'Ana Clara, minha conta' })).toBeTruthy();
  });

  it('exclui só depois de confirmar, e a pessoa vira visitante', async () => {
    const excluirConta = vi.fn(() => Promise.resolve('excluida'));
    const { usuario } = abrir('/conta', ana, { excluirConta });
    await usuario.click(screen.getByRole('button', { name: 'Excluir minha conta' }));
    const pergunta = await janela('Excluir sua conta?');
    expect(pergunta.getByText('Seu nome continua nas escalas antigas.')).toBeTruthy();
    expect(excluirConta).not.toHaveBeenCalled();
    await usuario.click(pergunta.getByRole('button', { name: 'Excluir minha conta' }));
    await waitFor(() => expect(endereco()).toBe('/'));
    expect(await screen.findByRole('link', { name: 'Entrar' })).toBeTruthy();
  });

  it('a única pessoa da liderança vê o motivo e continua com a conta', async () => {
    const { usuario } = abrir('/conta', victor, {
      excluirConta: () => Promise.resolve('unico-lider'),
    });
    await usuario.click(screen.getByRole('button', { name: 'Excluir minha conta' }));
    await usuario.click(
      (await janela('Excluir sua conta?')).getByRole('button', { name: 'Excluir minha conta' }),
    );
    await usuario.click(
      (await janela('Só você está na liderança')).getByRole('button', { name: 'Voltar' }),
    );
    expect(endereco()).toBe('/conta');
  });
});

describe('compromissos dos membros', () => {
  const interno = () => screen.queryByText('Noite de Intercessão');

  it('o visitante não vê, nem abrindo o endereço', async () => {
    usarExemplos();
    const { fechar } = abrir('/');
    expect(await screen.findAllByText('Noite de Louvor')).not.toEqual([]);
    expect(interno()).toBeNull();
    fechar();
    abrir('/compromisso/intercessao');
    expect(await screen.findByText(/é só para os membros/)).toBeTruthy();
  });

  it('quem só entrou, sem acesso, também não vê', async () => {
    usarExemplos();
    const { fechar } = abrir('/', bia);
    expect(await screen.findAllByText('Noite de Louvor')).not.toEqual([]);
    expect(interno()).toBeNull();
    fechar();
    abrir('/compromisso/intercessao', bia);
    expect(await screen.findByText(/é só para os membros\.$/)).toBeTruthy();
  });

  it('o membro vê na agenda, e ao sair some', async () => {
    usarExemplos();
    const { usuario } = abrir('/', joao);
    expect(await screen.findByText('Noite de Intercessão')).toBeTruthy();
    await usuario.click(screen.getAllByRole('link', { name: 'Sair' })[0]);
    await waitFor(() => expect(interno()).toBeNull());
    expect(screen.getByRole('link', { name: 'Entrar' })).toBeTruthy();
  });
});

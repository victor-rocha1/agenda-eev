import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { afterEach, describe, expect, it } from 'vitest';
import App from '../App';
import { lerBanco, mudarBanco, recomecarBanco } from './banco/bancoLocal';
import { ContextoDaSessao } from '../data/sessao';
import { acessoDe } from './banco/acessos';
import { abrir, ana, bia, VISITANTE, comPermissoes, endereco, joao, victor } from './abrir';
import { usarExemplos } from './exemplos';

afterEach(recomecarBanco);

const janela = async (nome) => within(await screen.findByRole('dialog', { name: nome }));
const linha = (nome) => within(screen.getByRole('row', { name: new RegExp(nome) }));
const papeisDe = (id) => lerBanco().pessoas.find((pessoa) => pessoa.id === id).papeis;
const caixa = (acesso, permissao) =>
  screen.getByRole('checkbox', { name: `${acesso}: ${permissao}` });

/** O site com o acesso da pessoa lido do banco de mentira, para ver ele mudar de verdade. */
function abrirComSessao(inicio, id = 'victor') {
  const roteador = createMemoryRouter([{ path: '*', element: <SiteDe id={id} /> }], {
    initialEntries: [inicio],
  });
  const { unmount } = render(<RouterProvider router={roteador} />);
  return { usuario: userEvent.setup(), roteador, fechar: unmount };
}

function SiteDe({ id }) {
  const ler = () => acessoDe(lerBanco().pessoas.find((pessoa) => pessoa.id === id));
  const [pessoa, setPessoa] = useState(ler);
  return (
    <ContextoDaSessao value={{ ...VISITANTE, pessoa, atualizar: () => setPessoa(ler()) }}>
      <App />
    </ContextoDaSessao>
  );
}

describe('quem abre', () => {
  it.each([null, bia, joao, ana, comPermissoes('cadastrar_compromissos')])(
    'devolve %o para a agenda',
    async (pessoa) => {
      abrir('/lideranca/acessos', pessoa);
      await waitFor(() => expect(endereco()).toBe('/'));
    },
  );

  it('quem só gerencia acessos vai direto para eles, sem as abas', async () => {
    const { usuario } = abrir('/', comPermissoes('gerenciar_acessos'));
    await usuario.click(screen.getByRole('link', { name: 'Liderança' }));
    expect(await screen.findByRole('heading', { name: 'Pessoas' })).toBeTruthy();
    expect(screen.queryByRole('group', { name: 'Área da Liderança' })).toBeNull();
  });

  it('as abas trocam entre Calendário e Acessos', async () => {
    const { usuario } = abrir('/lideranca', victor);
    await usuario.click(await screen.findByRole('button', { name: 'Acessos' }));
    expect(endereco()).toBe('/lideranca/acessos');
    await usuario.click(await screen.findByRole('button', { name: 'Calendário' }));
    expect(endereco()).toBe('/lideranca');
  });
});

describe('pessoas', () => {
  it('mostra nome, e-mail e acesso, marca você, e filtra', async () => {
    const { usuario } = abrir('/lideranca/acessos', victor);
    await screen.findByRole('row', { name: /Victor/ });
    expect(linha('Victor').getByText('Você')).toBeTruthy();
    expect(linha('Ana').getByText('ana@exemplo.com')).toBeTruthy();
    expect(linha('Ana').getByText('Músico')).toBeTruthy();
    await usuario.type(screen.getByLabelText('Buscar pessoa'), 'joao');
    expect(screen.queryByRole('row', { name: /Ana/ })).toBeNull();
    expect(linha('João').getByText('Membro')).toBeTruthy();
    await usuario.selectOptions(screen.getByRole('combobox', { name: 'Acesso' }), 'eevadm');
    expect(screen.getByText('Ninguém com esse nome ou acesso')).toBeTruthy();
  });

  it('muda o acesso de uma pessoa', async () => {
    const { usuario } = abrir('/lideranca/acessos', victor);
    await screen.findByRole('row', { name: /João/ });
    await usuario.click(linha('João').getByRole('button', { name: 'Mudar acesso de João' }));
    const tela = await janela('Mudar acesso');
    expect(tela.getByText('João, joao@exemplo.com')).toBeTruthy();
    await usuario.click(tela.getByRole('checkbox', { name: /Membro/, checked: true }));
    await usuario.click(tela.getByRole('checkbox', { name: /Músico/ }));
    await usuario.click(tela.getByRole('button', { name: 'Salvar acesso' }));
    expect(await screen.findByText('Acesso salvo.')).toBeTruthy();
    await waitFor(() => expect(linha('João').getByText('Músico')).toBeTruthy());
    expect(papeisDe('joao')).toEqual(['eev02']);
  });

  it('quem acabou de entrar é Visitante, até a liderança marcar como Membro', async () => {
    const { usuario } = abrir('/lideranca/acessos', victor);
    await screen.findByRole('row', { name: /Bia/ });
    await usuario.selectOptions(screen.getByRole('combobox', { name: 'Acesso' }), 'visitante');
    expect(screen.queryByRole('row', { name: /João/ })).toBeNull();
    expect(linha('Bia').getByText('Visitante')).toBeTruthy();
    await usuario.click(linha('Bia').getByRole('button', { name: 'Mudar acesso de Bia' }));
    const tela = await janela('Mudar acesso');
    expect(tela.queryByRole('checkbox', { checked: true })).toBeNull();
    await usuario.click(tela.getByRole('checkbox', { name: /Membro/ }));
    await usuario.click(tela.getByRole('button', { name: 'Salvar acesso' }));
    expect(await screen.findByText('Acesso salvo.')).toBeTruthy();
    expect(papeisDe('bia')).toEqual(['eev01']);
  });

  it('uma pessoa pode ter mais de um papel', async () => {
    const { usuario } = abrir('/lideranca/acessos', victor);
    await screen.findByRole('row', { name: /Ana/ });
    await usuario.click(linha('Ana').getByRole('button', { name: 'Mudar acesso de Ana' }));
    const tela = await janela('Mudar acesso');
    await usuario.click(tela.getByRole('checkbox', { name: /Liderança/ }));
    await usuario.click(tela.getByRole('button', { name: 'Salvar acesso' }));
    await waitFor(() => expect(linha('Ana').getByText('Liderança')).toBeTruthy());
    expect(linha('Ana').getByText('Músico')).toBeTruthy();
    expect(papeisDe('ana')).toEqual(['eev02', 'eevadm']);
  });

  it('não deixa a agenda sem ninguém na liderança', async () => {
    mudarBanco(({ pessoas }) => (pessoas.find(({ id }) => id === 'maria').papeis = []));
    const { usuario } = abrir('/lideranca/acessos', victor);
    await screen.findByRole('row', { name: /Victor/ });
    await usuario.click(linha('Victor').getByRole('button', { name: /Mudar acesso/ }));
    const tela = await janela('Mudar acesso');
    await usuario.click(tela.getByRole('checkbox', { name: /Liderança/ }));
    await usuario.click(tela.getByRole('button', { name: 'Salvar acesso' }));
    expect(await tela.findByText(/A agenda precisa de pelo menos uma pessoa/)).toBeTruthy();
    expect(papeisDe('victor')).toContain('eevadm');
  });

  it('quem tira o próprio acesso sai da área na hora', async () => {
    const { usuario, roteador } = abrirComSessao('/lideranca/acessos');
    await screen.findByRole('row', { name: /Victor/ });
    await usuario.click(linha('Victor').getByRole('button', { name: /Mudar acesso/ }));
    const tela = await janela('Mudar acesso');
    await usuario.click(tela.getByRole('checkbox', { name: /Liderança/ }));
    await usuario.click(tela.getByRole('button', { name: 'Salvar acesso' }));
    await waitFor(() => expect(roteador.state.location.pathname).toBe('/'));
    expect(screen.queryByRole('link', { name: 'Liderança' })).toBeNull();
  });
});

describe('permissões', () => {
  it('salva a tabela e muda o que a pessoa vê', async () => {
    const { usuario, fechar } = abrirComSessao('/lideranca/acessos');
    await screen.findByRole('heading', { name: 'O que cada acesso pode fazer' });
    await usuario.click(caixa('Membro', 'Montar escala e repertório'));
    expect(caixa('Membro', 'Ver a Música')).toHaveProperty('checked', true);
    await usuario.click(screen.getByRole('button', { name: 'Salvar permissões' }));
    expect(await screen.findByText('Permissões salvas.')).toBeTruthy();
    fechar();
    abrirComSessao('/', 'joao');
    expect(await screen.findByRole('link', { name: 'Música' })).toBeTruthy();
  });

  it('a Liderança sempre gerencia os acessos', async () => {
    abrir('/lideranca/acessos', victor);
    await screen.findByRole('heading', { name: 'O que cada acesso pode fazer' });
    expect(caixa('Liderança', 'Gerenciar acessos')).toHaveProperty('disabled', true);
    expect(caixa('Liderança', 'Gerenciar acessos')).toHaveProperty('checked', true);
  });

  it('pergunta antes de sair com mudança não salva', async () => {
    const { usuario } = abrir('/lideranca/acessos', victor);
    await screen.findByRole('heading', { name: 'O que cada acesso pode fazer' });
    await usuario.click(caixa('Membro', 'Ver a Música'));
    await usuario.click(screen.getByRole('button', { name: 'Calendário' }));
    const pergunta = await janela('Sair sem salvar?');
    await usuario.click(pergunta.getByRole('button', { name: 'Sair sem salvar' }));
    await waitFor(() => expect(endereco()).toBe('/lideranca'));
  });
});

it('quem só vê a Música lê a escala e o repertório, sem nada para editar', async () => {
  usarExemplos();
  window.scrollTo = () => undefined;
  abrir('/musica/repertorio/missa', comPermissoes('ver_musica'));
  await screen.findByRole('heading', { name: 'Escala' });
  expect(screen.getByText('Lucas')).toBeTruthy();
  expect(screen.getByText('Kyrie')).toBeTruthy();
  expect(screen.getByRole('button', { name: /Copiar escala e repertório/ })).toBeTruthy();
  for (const nome of [
    /Salvar/,
    /Tirar/,
    /Editar/,
    /Adicionar/,
    /Não vai ter/,
    /Reordenar/,
    /Trazer/,
  ])
    expect(screen.queryByRole('button', { name: nome })).toBeNull();
  expect(screen.queryByRole('textbox')).toBeNull();
});

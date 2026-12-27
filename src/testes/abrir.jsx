import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { createMemoryRouter, RouterProvider, useLocation } from 'react-router';
import App from '../App';
import { acessoDe } from './banco/acessos';
import { PERMISSOES, PESSOAS } from './banco/acessosIniciais';
import { sessao as sessaoNoBanco } from './banco/bancoLocal';
import { ContextoDaSessao } from '../data/sessao';

const [victor, , ana, , , joao, bia] = PESSOAS.map((pessoa) => acessoDe(pessoa, PERMISSOES));
export { ana, bia, joao, victor };

/** Alguém de um acesso criado depois, só com estas permissões. */
export const comPermissoes = (...permissoes) => ({
  id: 'rita',
  nome: 'Rita',
  email: 'rita@exemplo.com',
  acessos: ['Regente'],
  permissoes,
});

const nada = () => undefined;
export const VISITANTE = {
  pessoa: null,
  situacao: 'pronta',
  tentarDeNovo: nada,
  atualizar: nada,
  entrar: nada,
  sair: nada,
  mudarNome: nada,
  excluirConta: nada,
};

/** Só para os testes: abre o site em um endereço, como visitante ou como a pessoa dada. */
export function abrir(inicio, pessoa = null, outros = {}) {
  sessaoNoBanco.veInternos = pessoa?.permissoes.includes('ver_internos') ?? false;
  const usuario = userEvent.setup();
  const roteador = createMemoryRouter(
    [{ path: '*', element: <Site sessao={{ ...VISITANTE, pessoa, ...outros }} /> }],
    {
      initialEntries: [inicio],
    },
  );
  const { unmount } = render(<RouterProvider router={roteador} />);
  return { usuario, fechar: unmount };
}

function Site({ sessao: inicial }) {
  const [pessoa, setPessoa] = useState(inicial.pessoa);
  const sessao = {
    ...inicial,
    pessoa,
    sair: async () => {
      sessaoNoBanco.veInternos = false;
      setPessoa(null);
    },
    mudarNome: async (nome) => {
      await inicial.mudarNome(nome);
      setPessoa((atual) => atual && { ...atual, nome });
    },
    excluirConta: async () => {
      const resposta = await inicial.excluirConta();
      if (resposta === 'excluida') setPessoa(null);
      return resposta;
    },
  };
  return (
    <ContextoDaSessao value={sessao}>
      <App />
      <span data-testid="endereco">{useLocation().pathname}</span>
    </ContextoDaSessao>
  );
}

export const endereco = () => screen.getByTestId('endereco').textContent;

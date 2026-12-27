import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { createMemoryRouter, RouterProvider, useLocation } from 'react-router';
import App from '../App';
import { ContextoDaSessao, VISITANTE } from '../data/sessao';

export const joao = { nome: 'João', email: 'joao@exemplo.com', papel: null };
export const ana = { nome: 'Ana', email: 'ana@exemplo.com', papel: 'eev02' };
export const victor = { nome: 'Victor', email: 'victor@exemplo.com', papel: 'eevadm' };

/** Só para os testes: abre o site em um endereço, como visitante ou como a pessoa dada. */
export function abrir(inicio, pessoa = null, outros = {}) {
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
    sair: async () => setPessoa(null),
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

import { useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider, useLocation } from 'react-router';
import { App } from '../App';
import type { Pessoa } from '../sessao/papel';
import { ContextoDaSessao, VISITANTE, type Sessao } from '../sessao/sessao';

export const joao: Pessoa = { nome: 'João', email: 'joao@exemplo.com', papel: null };
export const ana: Pessoa = { nome: 'Ana', email: 'ana@exemplo.com', papel: 'eev02' };
export const victor: Pessoa = { nome: 'Victor', email: 'victor@exemplo.com', papel: 'eevadm' };

/** Só para os testes: abre o site em um endereço, como visitante ou como a pessoa dada. */
export function abrir(inicio: string, pessoa: Pessoa | null = null, outros: Partial<Sessao> = {}) {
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

function Site({ sessao: inicial }: { sessao: Sessao }) {
  const [pessoa, setPessoa] = useState(inicial.pessoa);
  const sessao = {
    ...inicial,
    pessoa,
    sair: async () => setPessoa(null),
    mudarNome: async (nome: string) => {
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

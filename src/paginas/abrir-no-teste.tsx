import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider, useLocation } from 'react-router';
import { App } from '../App';
import type { Pessoa } from '../sessao/papel';
import { ContextoDaSessao } from '../sessao/sessao';

/** Só para os testes: abre o site em um endereço, como visitante ou como a pessoa dada. */
export function abrir(inicio: string, pessoa: Pessoa | null = null) {
  const usuario = userEvent.setup();
  const roteador = createMemoryRouter([{ path: '*', element: <Site pessoa={pessoa} /> }], {
    initialEntries: [inicio],
  });
  const { unmount } = render(<RouterProvider router={roteador} />);
  return { usuario, fechar: unmount };
}

function Site({ pessoa }: { pessoa: Pessoa | null }) {
  return (
    <ContextoDaSessao value={{ pessoa, sair: () => undefined }}>
      <App />
      <span data-testid="endereco">{useLocation().pathname}</span>
    </ContextoDaSessao>
  );
}

export const endereco = () => screen.getByTestId('endereco').textContent;

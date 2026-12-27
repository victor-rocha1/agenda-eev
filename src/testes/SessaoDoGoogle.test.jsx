import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useSessao } from '../data/sessao';
import SessaoDoGoogle from '../data/SessaoDoGoogle';
import { supabase } from '../data/cliente';

vi.mock('../data/cliente', async (importar) => ({
  ...(await importar()),
  supabase: {
    auth: { onAuthStateChange: vi.fn(), signInWithOAuth: vi.fn(), signOut: vi.fn() },
    rpc: vi.fn(),
  },
}));

const certo = (data = null) => ({ data, error: null });
const acesso = { id: 'ana', nome: 'Ana', email: 'ana@exemplo.com', acessos: [], permissoes: [] };
/** Como o do Supabase: guarda, em segundos, quando a pessoa passou pelo Google. */
const tokenDe = (diasAtras) => {
  const timestamp = Math.floor(Date.now() / 1000) - diasAtras * 24 * 60 * 60;
  return `cabecalho.${btoa(JSON.stringify({ amr: [{ method: 'oauth', timestamp }] }))}.assinatura`;
};
let avisar;
beforeEach(() => {
  vi.resetAllMocks();
  supabase.auth.onAuthStateChange.mockImplementation((ouvinte) => {
    avisar = (id, diasAtras = 0) =>
      act(async () => ouvinte('EVENTO', id && { user: { id }, access_token: tokenDe(diasAtras) }));
    return { data: { subscription: { unsubscribe: vi.fn() } } };
  });
  supabase.auth.signOut.mockResolvedValue(certo());
  supabase.auth.signInWithOAuth.mockResolvedValue(certo());
  supabase.rpc.mockResolvedValue(certo(acesso));
});

/** Mostra a sessão como texto, com um botão para cada ação. */
function Sonda() {
  const { pessoa, situacao, ...acoes } = useSessao();
  return (
    <>
      <p>{`${situacao}: ${pessoa?.nome ?? 'ninguém'}`}</p>
      {['entrar', 'tentarDeNovo', 'excluirConta'].map((nome) => (
        <button
          key={nome}
          type="button"
          onClick={async (evento) => {
            const { currentTarget } = evento;
            currentTarget.title = await acoes[nome]();
          }}
        >
          {nome}
        </button>
      ))}
    </>
  );
}
const abrirSonda = () =>
  render(
    <SessaoDoGoogle>
      <Sonda />
    </SessaoDoGoogle>,
  );
const clicar = (nome) => userEvent.click(screen.getByRole('button', { name: nome }));

describe('quem está usando', () => {
  it('espera o Supabase dizer se alguém entrou, e lê o acesso no banco', async () => {
    abrirSonda();
    expect(screen.getByText('carregando: ninguém')).toBeTruthy();
    await avisar('ana');
    expect(supabase.rpc).toHaveBeenCalledWith('meu_acesso');
    expect(await screen.findByText('pronta: Ana')).toBeTruthy();
    await avisar(null);
    expect(await screen.findByText('pronta: ninguém')).toBeTruthy();
  });

  it('renovar a sessão da mesma pessoa não lê tudo de novo', async () => {
    abrirSonda();
    await avisar('ana');
    await avisar('ana');
    expect(supabase.rpc).toHaveBeenCalledTimes(1);
  });

  it('continua dentro por 30 dias, e depois pede para entrar de novo', async () => {
    abrirSonda();
    await avisar('ana', 29);
    expect(await screen.findByText('pronta: Ana')).toBeTruthy();
    expect(supabase.auth.signOut).not.toHaveBeenCalled();
    await avisar('ana', 31);
    expect(await screen.findByText('pronta: ninguém')).toBeTruthy();
    await waitFor(() => expect(supabase.auth.signOut).toHaveBeenCalledWith({ scope: 'local' }));
  });

  it('sem internet diz que falhou, e deixa tentar de novo', async () => {
    supabase.rpc.mockResolvedValueOnce({ data: null, error: new Error('sem internet') });
    abrirSonda();
    await avisar('ana');
    expect(await screen.findByText('erro: ninguém')).toBeTruthy();
    await clicar('tentarDeNovo');
    expect(await screen.findByText('pronta: Ana')).toBeTruthy();
  });

  it('se a conta foi apagada em outro aparelho, sai deste também', async () => {
    supabase.rpc.mockResolvedValue(certo(null));
    abrirSonda();
    await avisar('ana');
    await waitFor(() => expect(supabase.auth.signOut).toHaveBeenCalledWith({ scope: 'local' }));
    expect(await screen.findByText('pronta: ninguém')).toBeTruthy();
  });
});

describe('ações', () => {
  it('entrar abre o Google e volta para a página Entrar', async () => {
    abrirSonda();
    await avisar(null);
    await clicar('entrar');
    expect(supabase.auth.signInWithOAuth).toHaveBeenCalledWith({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/entrar`,
        queryParams: { prompt: 'select_account' },
      },
    });
  });

  it('excluir a conta avisa quando é a única pessoa da liderança, e não sai', async () => {
    abrirSonda();
    await avisar('ana');
    supabase.rpc.mockResolvedValueOnce({ data: null, error: { hint: 'ultimo_admin' } });
    await clicar('excluirConta');
    expect(await screen.findByTitle('unico-lider')).toBeTruthy();
    expect(supabase.auth.signOut).not.toHaveBeenCalled();
    supabase.rpc.mockResolvedValueOnce(certo());
    await clicar('excluirConta');
    expect(await screen.findByTitle('excluida')).toBeTruthy();
    expect(supabase.rpc).toHaveBeenLastCalledWith('excluir_minha_conta');
    expect(supabase.auth.signOut).toHaveBeenCalled();
  });
});

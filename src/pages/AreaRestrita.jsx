import { useEffect } from 'react';
import { Navigate, Outlet, useNavigate } from 'react-router';
import { usePode, useSessao } from '../data/sessao';
import { ENDERECOS } from '../utils/enderecos';

/**
 * Quem não tem a permissão volta para a agenda. É só conforto: quem protege os dados é o banco, que
 * recusa a leitura mesmo que alguém burle a tela.
 */
export default function AreaRestrita({ permissao }) {
  return usePode(permissao) ? <Outlet /> : <Navigate to={ENDERECOS.agenda} replace />;
}

/** Páginas de qualquer pessoa que entrou. */
export function SoQuemEntrou() {
  return useSessao().pessoa ? <Outlet /> : <Navigate to={ENDERECOS.agenda} replace />;
}

/**
 * "Sair" é um endereço, e não só um botão, para a tela com mudanças não salvas perguntar antes, como
 * em qualquer outra saída.
 */
export function Saida() {
  const { sair } = useSessao();
  const navegar = useNavigate();
  useEffect(() => {
    sair().finally(() => navegar(ENDERECOS.agenda, { replace: true }));
    // Só ao abrir o endereço.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return null;
}

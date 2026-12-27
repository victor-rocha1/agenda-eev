import { useEffect } from 'react';
import { Navigate, Outlet, useNavigate } from 'react-router';
import { usePodeAbrir, useSessao } from '../data/sessao';
import { ENDERECOS } from '../utils/enderecos';

/**
 * Quem não tem o papel volta para a agenda. É só conforto: quem protege os dados é o banco, que
 * recusa a leitura mesmo que alguém burle a tela.
 */
export default function AreaRestrita({ area }) {
  return usePodeAbrir(area) ? <Outlet /> : <Navigate to={ENDERECOS.agenda} replace />;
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

import { Navigate, Outlet } from 'react-router';
import { ENDERECOS } from '../enderecos';
import type { Area } from './papel';
import { usePodeAbrir } from './sessao';

/**
 * Quem não tem o papel volta para a agenda. É só conforto: quem protege os dados é o banco, que
 * recusa a leitura mesmo que alguém burle a tela.
 */
export function AreaRestrita({ area }: { area: Area }) {
  return usePodeAbrir(area) ? <Outlet /> : <Navigate to={ENDERECOS.agenda} replace />;
}

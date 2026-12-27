import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router';
import { ENDERECOS } from './enderecos';
import { PaginaDaAdministracao } from './paginas/PaginaDaAdministracao';
import { PaginaDaAgenda } from './paginas/PaginaDaAgenda';
import { PaginaDaMusica } from './paginas/PaginaDaMusica';
import { PaginaDoRepertorio } from './paginas/PaginaDoRepertorio';
import { AreaRestrita } from './sessao/AreaRestrita';

// Só existe no ambiente local e não entra na versão publicada.
const Conferencia = import.meta.env.DEV ? lazy(() => import('./conferencia/Conferencia')) : null;

export function App() {
  return (
    <Suspense>
      <Routes>
        {/* As janelas com endereço abrem por cima da página, que continua montada atrás delas. */}
        <Route element={<PaginaDaAgenda />}>
          <Route path={ENDERECOS.agenda} element={null} />
          <Route path={ENDERECOS.compromisso} element={null} />
          <Route element={<AreaRestrita area="admin" />}>
            <Route path={ENDERECOS.novoNaAgenda} element={null} />
          </Route>
        </Route>
        <Route element={<AreaRestrita area="musica" />}>
          <Route element={<PaginaDaMusica />}>
            <Route path={ENDERECOS.musica} element={null} />
            <Route path={ENDERECOS.detalheDaMusica} element={null} />
          </Route>
          <Route path={ENDERECOS.repertorio} element={<PaginaDoRepertorio />} />
        </Route>
        <Route element={<AreaRestrita area="admin" />}>
          <Route element={<PaginaDaAdministracao />}>
            <Route path={ENDERECOS.admin} element={null} />
            <Route path={ENDERECOS.novo} element={null} />
            <Route path={ENDERECOS.edicao} element={null} />
          </Route>
        </Route>
        {Conferencia && <Route path={ENDERECOS.conferencia} element={<Conferencia />} />}
        <Route path="*" element={<Navigate to={ENDERECOS.agenda} replace />} />
      </Routes>
    </Suspense>
  );
}

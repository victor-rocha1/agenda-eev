import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router';
import { ENDERECOS } from './enderecos';
import { PaginaDaAgenda } from './paginas/PaginaDaAgenda';

// Só existe no ambiente local e não entra na versão publicada.
const Conferencia = import.meta.env.DEV ? lazy(() => import('./conferencia/Conferencia')) : null;

export function App() {
  return (
    <Suspense>
      <Routes>
        {/* O detalhe abre por cima da agenda, que continua montada atrás dele. */}
        <Route element={<PaginaDaAgenda />}>
          <Route path={ENDERECOS.agenda} element={null} />
          <Route path={ENDERECOS.compromisso} element={null} />
        </Route>
        {Conferencia && <Route path={ENDERECOS.conferencia} element={<Conferencia />} />}
        <Route path="*" element={<Navigate to={ENDERECOS.agenda} replace />} />
      </Routes>
    </Suspense>
  );
}

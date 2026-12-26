import { lazy, StrictMode, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import './estilos/global.css';

/** Página de conferência dos componentes. Só existe no ambiente local e não entra na versão publicada. */
const Conferencia = import.meta.env.DEV ? lazy(() => import('./conferencia/Conferencia')) : null;

const raiz = document.getElementById('raiz');
if (!raiz) throw new Error('O index.html precisa do elemento #raiz.');

createRoot(raiz).render(
  <StrictMode>
    {Conferencia && window.location.pathname === '/conferencia' ? (
      <Suspense>
        <Conferencia />
      </Suspense>
    ) : (
      <App />
    )}
  </StrictMode>,
);

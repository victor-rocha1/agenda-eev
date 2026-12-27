import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter, RouterProvider } from 'react-router';
import { App } from './App';
import { SessaoDeTeste } from './sessao/SessaoDeTeste';
import './estilos/global.css';

const raiz = document.getElementById('raiz');
if (!raiz) throw new Error('O index.html precisa do elemento #raiz.');

// Os endereços ficam na App. O roteador é criado aqui, neste formato, porque só ele consegue segurar
// a saída de uma tela com mudanças não salvas.
// Enquanto o login não entra, o ambiente local troca de perfil sem senha. A versão publicada só tem o
// visitante.
const Site = () =>
  import.meta.env.DEV ? (
    <SessaoDeTeste>
      <App />
    </SessaoDeTeste>
  ) : (
    <App />
  );

const roteador = createBrowserRouter([{ path: '*', element: <Site /> }]);

createRoot(raiz).render(
  <StrictMode>
    <RouterProvider router={roteador} />
  </StrictMode>,
);

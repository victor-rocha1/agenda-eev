import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter, RouterProvider } from 'react-router';
import App from './App';
import SessaoDoGoogle from './data/SessaoDoGoogle';
import './index.css';

const raiz = document.getElementById('raiz');
if (!raiz) throw new Error('O index.html precisa do elemento #raiz.');

// Os endereços ficam na App. O roteador é criado aqui, neste formato, porque só ele consegue segurar
// a saída de uma tela com mudanças não salvas.
const roteador = createBrowserRouter([
  {
    path: '*',
    element: (
      <SessaoDoGoogle>
        <App />
      </SessaoDoGoogle>
    ),
  },
]);

createRoot(raiz).render(
  <StrictMode>
    <RouterProvider router={roteador} />
  </StrictMode>,
);

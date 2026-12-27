import { cleanup } from '@testing-library/react';
import { afterEach, vi } from 'vitest';

// Nos testes, as telas falam com o banco de mentira, e não com o Supabase.
vi.mock('../data/acessos', () => import('./banco/acessos'));
vi.mock('../data/cadastros', () => import('./banco/cadastros'));
vi.mock('../data/compromissos', () => import('./banco/compromissos'));
vi.mock('../data/musica', () => import('./banco/musica'));

afterEach(cleanup);

// O jsdom ainda não abre janelas nem rola a página. Os testes do banco rodam sem navegador e não
// têm esses elementos.
if (typeof HTMLDialogElement !== 'undefined') {
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function () {
    this.open = false;
  };
  Element.prototype.scrollIntoView = () => undefined;
  // Tela de celular, sem pedido de menos movimento.
  window.matchMedia = () => ({ matches: false });
}

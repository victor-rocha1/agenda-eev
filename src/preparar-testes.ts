import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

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
  window.matchMedia = () => ({ matches: false }) as MediaQueryList;
}

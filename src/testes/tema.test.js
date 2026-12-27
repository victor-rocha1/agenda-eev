import { beforeEach, describe, expect, it, vi } from 'vitest';
import { aplicarTema, CHAVE_DO_TEMA, comTransicaoDeTema, temaAtual } from '../utils/tema';

beforeEach(() => {
  localStorage.clear();
  document.documentElement.removeAttribute('data-tema');
});

describe('tema', () => {
  it('começa no escuro', () => {
    expect(temaAtual()).toBe('escuro');
  });

  it('troca na hora e lembra a escolha', () => {
    aplicarTema('claro');
    expect(temaAtual()).toBe('claro');
    expect(document.documentElement.dataset.tema).toBe('claro');
    expect(localStorage.getItem(CHAVE_DO_TEMA)).toBe('claro');
  });

  it('troca mesmo quando o aparelho não deixa salvar', () => {
    const salvar = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('bloqueado');
    });
    expect(() => aplicarTema('claro')).not.toThrow();
    expect(temaAtual()).toBe('claro');
    salvar.mockRestore();
  });

  it('não deixa erro solto quando a pessoa troca de novo antes de a primeira terminar', () => {
    const pulada = vi.fn();
    document.startViewTransition = (trocar) => {
      trocar();
      return { ready: { catch: pulada }, finished: Promise.resolve() };
    };
    comTransicaoDeTema(() => aplicarTema('claro'));
    delete document.startViewTransition;
    expect(temaAtual()).toBe('claro');
    expect(pulada).toHaveBeenCalledOnce();
  });
});

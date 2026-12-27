import { createContext, use } from 'react';
import { podeAbrir, type Area, type Pessoa } from './papel';

export interface Sessao {
  /** Vazia para o visitante. */
  pessoa: Pessoa | null;
  sair: () => void;
}

export const ContextoDaSessao = createContext<Sessao>({ pessoa: null, sair: () => undefined });

export function useSessao(): Sessao {
  return use(ContextoDaSessao);
}

export function usePodeAbrir(area: Area): boolean {
  return podeAbrir(area, useSessao().pessoa);
}

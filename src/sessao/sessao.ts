import { createContext, use } from 'react';
import { podeAbrir, type Area, type Pessoa } from './papel';

export interface Sessao {
  /** Vazia para o visitante. */
  pessoa: Pessoa | null;
  entrar: () => Promise<void>;
  sair: () => Promise<void>;
  mudarNome: (nome: string) => Promise<void>;
  /** Apaga o login e os dados. O banco recusa quando é o único admin, e nada muda. */
  excluirConta: () => Promise<'excluida' | 'unico-admin'>;
}

/** Enquanto o login com Google não está ligado, a versão publicada só tem visitante. */
const semLogin = () => Promise.reject(new Error('O login ainda não está ligado.'));

export const VISITANTE: Sessao = {
  pessoa: null,
  entrar: semLogin,
  sair: () => Promise.resolve(),
  mudarNome: semLogin,
  excluirConta: semLogin,
};

export const ContextoDaSessao = createContext<Sessao>(VISITANTE);

export function useSessao(): Sessao {
  return use(ContextoDaSessao);
}

export function usePodeAbrir(area: Area): boolean {
  return podeAbrir(area, useSessao().pessoa);
}

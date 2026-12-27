import { createContext, use } from 'react';

/** Enquanto o login com Google não está ligado, a versão publicada só tem visitante. */
const semLogin = () => Promise.reject(new Error('O login ainda não está ligado.'));

export const VISITANTE = {
  pessoa: null,
  /** Lê de novo o acesso de quem entrou, depois de uma mudança. */
  atualizar: () => undefined,
  entrar: semLogin,
  sair: () => Promise.resolve(),
  mudarNome: semLogin,
  excluirConta: semLogin,
};

export const ContextoDaSessao = createContext(VISITANTE);

export function useSessao() {
  return use(ContextoDaSessao);
}

/** Diz se quem está usando tem a permissão, pelo código dela no banco. */
export function usePode(funcionalidade) {
  return pode(useSessao().pessoa, funcionalidade);
}

export function pode(pessoa, funcionalidade) {
  return pessoa?.permissoes.includes(funcionalidade) ?? false;
}

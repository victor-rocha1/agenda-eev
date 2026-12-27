import { createContext, use } from 'react';

/**
 * Quem está usando o site e o que ela pode fazer com a conta. Vem de SessaoDoGoogle.
 * "situacao" é 'carregando' ou 'erro' enquanto não se sabe quem é, como em useLeitura.
 */
export const ContextoDaSessao = createContext(null);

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

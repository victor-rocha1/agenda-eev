import { createContext, use } from 'react';

/** Enquanto o login com Google não está ligado, a versão publicada só tem visitante. */
const semLogin = () => Promise.reject(new Error('O login ainda não está ligado.'));

export const VISITANTE = {
  pessoa: null,
  entrar: semLogin,
  sair: () => Promise.resolve(),
  mudarNome: semLogin,
  excluirConta: semLogin,
};

export const ContextoDaSessao = createContext(VISITANTE);

export function useSessao() {
  return use(ContextoDaSessao);
}

export function usePodeAbrir(area) {
  return podeAbrir(area, useSessao().pessoa);
}

/**
 * O papel vazio é usuário comum. "conta" abre para qualquer pessoa que entrou, e a liderança abre
 * tudo, inclusive a Música.
 */
export function podeAbrir(area, pessoa) {
  if (pessoa === null) return false;
  if (area === 'conta' || pessoa.papel === 'eevadm') return true;
  return area === 'musica' && pessoa.papel === 'eev02';
}

/** Nome do acesso na tela. Os códigos do banco nunca aparecem. */
export function nomeDoPapel(papel) {
  if (papel === 'eevadm') return 'Liderança';
  return papel === 'eev02' ? 'Músico' : 'Membro';
}

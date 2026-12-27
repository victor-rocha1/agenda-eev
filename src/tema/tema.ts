export type Tema = 'escuro' | 'claro';

/** A mesma chave é lida no index.html, antes da primeira pintura. */
export const CHAVE_DO_TEMA = 'agenda-eev:tema';

export function temaAtual(): Tema {
  return document.documentElement.dataset.tema === 'claro' ? 'claro' : 'escuro';
}

/**
 * Troca o tema aos poucos: o navegador mistura a imagem da página antes e depois. "trocar" precisa
 * deixar a tela pronta na hora. Sem suporte, ou para quem pede menos movimento, troca direto.
 */
export function comTransicaoDeTema(trocar: () => void): void {
  const semMovimento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!('startViewTransition' in document) || semMovimento) {
    trocar();
    return;
  }
  const { classList } = document.documentElement;
  classList.add('trocando-tema');
  const transicao = document.startViewTransition(trocar);
  void transicao.finished.finally(() => classList.remove('trocando-tema'));
}

export function aplicarTema(tema: Tema): void {
  document.documentElement.dataset.tema = tema;
  try {
    localStorage.setItem(CHAVE_DO_TEMA, tema);
  } catch {
    // Navegação privada ou armazenamento bloqueado: o tema vale só até fechar a página.
  }
}

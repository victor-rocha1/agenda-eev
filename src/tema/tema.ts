export type Tema = 'escuro' | 'claro';

/** A mesma chave é lida no index.html, antes da primeira pintura. */
export const CHAVE_DO_TEMA = 'agenda-eev:tema';

export function temaAtual(): Tema {
  return document.documentElement.dataset.tema === 'claro' ? 'claro' : 'escuro';
}

export function aplicarTema(tema: Tema): void {
  document.documentElement.dataset.tema = tema;
  try {
    localStorage.setItem(CHAVE_DO_TEMA, tema);
  } catch {
    // Navegação privada ou armazenamento bloqueado: o tema vale só até fechar a página.
  }
}

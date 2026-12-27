import { useEffect, useRef, useState } from 'react';
import { useBlocker } from 'react-router';

/**
 * Segura a pessoa na tela enquanto há mudança não salva: em links do site, no "voltar" do aparelho e
 * ao fechar a aba. "pedir" faz o mesmo com uma ação da própria tela.
 */
export function useMudancasNaoSalvas(mudou: boolean) {
  const liberado = useRef(false);
  const [pendente, setPendente] = useState<(() => void) | null>(null);
  const bloqueio = useBlocker(() => mudou && !liberado.current);

  useEffect(() => {
    if (!mudou) return;
    liberado.current = false;
    const avisar = (evento: BeforeUnloadEvent) => evento.preventDefault();
    window.addEventListener('beforeunload', avisar);
    return () => window.removeEventListener('beforeunload', avisar);
  }, [mudou]);

  /** Deixa sair sem perguntar. A proteção volta na próxima mudança. */
  const liberar = () => {
    liberado.current = true;
  };

  return {
    perguntando: pendente !== null || bloqueio.state === 'blocked',
    pedir: (acao: () => void) => {
      if (mudou) setPendente(() => acao);
      else acao();
    },
    /** Para "podeFechar" de uma janela: se houver mudanças, segura e pergunta. */
    podeSair: (acao: () => void) => {
      if (!mudou || liberado.current) return true;
      setPendente(() => acao);
      return false;
    },
    ficar: () => {
      setPendente(null);
      bloqueio.reset?.();
    },
    sair: () => {
      liberar();
      setPendente(null);
      pendente?.();
      bloqueio.proceed?.();
    },
    liberar,
  };
}

export type MudancasNaoSalvas = ReturnType<typeof useMudancasNaoSalvas>;

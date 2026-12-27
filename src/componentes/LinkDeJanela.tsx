import type { ComponentProps } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';

/** Marca que a pessoa veio de outra página do site, para o "fechar" poder voltar. */
const DO_SITE = { doSite: true };

/** Link que abre uma janela com endereço próprio, por cima da página atual. */
export function LinkDeJanela(props: Omit<ComponentProps<typeof Link>, 'state'>) {
  return <Link {...props} state={DO_SITE} />;
}

/** O mesmo que o link, para quando a janela abre por uma ação. */
export function useAbrirJanela(): (endereco: string) => void {
  const navegar = useNavigate();
  return (endereco) => void navegar(endereco, { state: DO_SITE });
}

/** Fecha a janela voltando no histórico. Quem abriu o link direto vai para "saida". */
export function useFecharJanela(saida: string): () => void {
  const navegar = useNavigate();
  const { state } = useLocation() as { state: Partial<typeof DO_SITE> | null };
  return () => void (state?.doSite ? navegar(-1) : navegar(saida, { replace: true }));
}

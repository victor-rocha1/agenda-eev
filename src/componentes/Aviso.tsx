import type { ReactNode } from 'react';
import { Botao } from './Botao';

interface Props {
  children: ReactNode;
  /** Com uma saída, o aviso é um erro e o leitor de tela anuncia na hora. */
  aoTentarDeNovo?: () => void;
}

/** Ocupa o lugar do conteúdo quando não há nada para mostrar ou quando algo falhou. */
export function Aviso({ children, aoTentarDeNovo }: Props) {
  return (
    <div
      role={aoTentarDeNovo ? 'alert' : undefined}
      className={`animate-entrar flex flex-col items-center gap-5 rounded-card border border-borda-sutil bg-fundo-superficie px-6 py-8 text-center ${aoTentarDeNovo ? '' : 'text-texto-secundario'}`}
    >
      <p>{children}</p>
      {aoTentarDeNovo && (
        <Botao variante="secundario" onClick={aoTentarDeNovo}>
          Tentar de novo
        </Botao>
      )}
    </div>
  );
}

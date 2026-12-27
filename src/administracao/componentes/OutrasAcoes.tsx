import type { ReactNode } from 'react';

/** Parte de baixo da edição, separada do "Salvar" por uma linha. */
export function OutrasAcoes({
  children,
  erro,
}: {
  children: ReactNode;
  erro?: string | undefined;
}) {
  return (
    <div className="flex flex-col gap-2 border-t border-borda-sutil pt-5">
      {children}
      {erro && (
        <p role="alert" className="animate-entrar tipo-apoio text-estado-erro">
          {erro}
        </p>
      )}
    </div>
  );
}

/** Botão com uma linha embaixo que diz o que ele faz. */
export function AcaoExplicada({ children, texto }: { children: ReactNode; texto: string }) {
  return (
    <>
      {children}
      <p className="tipo-apoio text-texto-secundario">{texto}</p>
    </>
  );
}

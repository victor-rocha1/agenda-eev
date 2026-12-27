import type { ReactNode, Ref } from 'react';

interface Props {
  titulo: string;
  /** Recebe o foco quando o que a pessoa usou some da tela. */
  ref?: Ref<HTMLHeadingElement>;
  children: ReactNode;
}

/** Parte da coluna lateral. No celular é só o conteúdo, e no computador vira um cartão. */
export function Cartao({ titulo, ref, children }: Props) {
  return (
    <section className="flex flex-col gap-3 lg:gap-4 lg:rounded-card lg:border lg:border-borda-sutil lg:bg-fundo-superficie lg:p-5">
      <h2 ref={ref} tabIndex={-1} className="tipo-secao outline-none">
        {titulo}
      </h2>
      {children}
    </section>
  );
}

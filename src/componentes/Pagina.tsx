import type { ReactNode } from 'react';

/** Corpo de toda página, com as margens do Figma. */
export function CorpoDaPagina({ children }: { children: ReactNode }) {
  return (
    <main className="flex flex-col gap-4 px-5 pt-1 pb-10 lg:gap-8 lg:px-20 lg:pt-2 lg:pb-18">
      {children}
    </main>
  );
}

/** Cartão estreito e centralizado das telas com uma ação só. */
export function CartaoCentral({ children }: { children: ReactNode }) {
  return (
    <div className="animate-entrar mx-auto flex w-full max-w-115 flex-col gap-5 rounded-modal border border-borda-sutil bg-fundo-superficie px-5 pt-6 pb-4 lg:px-9 lg:pt-9 lg:pb-6">
      {children}
    </div>
  );
}

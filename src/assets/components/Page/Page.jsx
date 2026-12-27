import Icon from '../Icon/Icon';

/** Corpo de toda página, com as margens do Figma. */
export default function Page({ children }) {
  return (
    <main className="flex flex-col gap-4 px-5 pt-1 pb-10 lg:gap-8 lg:px-20 lg:pt-2 lg:pb-18">
      {children}
    </main>
  );
}

/** Cartão estreito e centralizado das telas com uma ação só. */
export function CenterCard({ children }) {
  return (
    <div className="animate-entrar mx-auto flex w-full max-w-115 flex-col gap-5 rounded-modal border border-borda-sutil bg-fundo-superficie px-5 pt-6 pb-4 lg:px-9 lg:pt-9 lg:pb-6">
      {children}
    </div>
  );
}

/** Parte da coluna lateral. No celular é só o conteúdo, e no computador vira um cartão. */
export function SideCard({ titulo, ref, children }) {
  return (
    <section className="flex flex-col gap-3 lg:gap-4 lg:rounded-card lg:border lg:border-borda-sutil lg:bg-fundo-superficie lg:p-5">
      <h2 ref={ref} tabIndex={-1} className="tipo-secao outline-none">
        {titulo}
      </h2>
      {children}
    </section>
  );
}

export function InfoList({ children }) {
  return <ul className="flex flex-col gap-3">{children}</ul>;
}

export function InfoItem({ icone, children }) {
  return (
    <li className="flex gap-2.5">
      <Icon nome={icone} className="mt-0.5 size-5 text-texto-secundario" />
      <span className="min-w-0 break-words">{children}</span>
    </li>
  );
}

/** Título de uma parte da página, com uma linha que explica. */
export function SectionTitle({ titulo, children }) {
  return (
    <div className="flex flex-col gap-1">
      <h2 className="tipo-secao">{titulo}</h2>
      <p className="tipo-apoio text-texto-secundario">{children}</p>
    </div>
  );
}

/** Título e texto. Some por inteiro quando não há texto. */
export function TextBlock({ titulo, texto }) {
  if (!texto?.trim()) return null;
  return (
    <div className="flex flex-col gap-1">
      <h3 className="tipo-rotulo">{titulo}</h3>
      <p className="break-words whitespace-pre-line text-texto-secundario">{texto}</p>
    </div>
  );
}

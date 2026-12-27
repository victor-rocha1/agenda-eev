import type { ReactNode } from 'react';
import { CabecalhoDoSite } from '../sessao/CabecalhoDoSite';

interface Props {
  cabecalho: ReactNode;
  /** Título e apoio da tela. */
  children: ReactNode;
}

/** Imagem do topo atrás do cabeçalho e do título. Nos 30% finais ela se dissolve no fundo. */
export function Topo({ cabecalho, children }: Props) {
  return (
    <div className="bg-[linear-gradient(to_bottom,var(--fundo-base-transparente)_70%,var(--fundo-base)),var(--imagem-topo)] bg-size-[100%_100%,cover] bg-top bg-no-repeat text-topo-texto [--foco:var(--topo-texto)]">
      {cabecalho}
      <div className="flex flex-col items-center gap-1 px-5 pt-3 pb-14 text-center lg:gap-2.5 lg:px-20 lg:pt-5 lg:pb-22">
        {children}
      </div>
    </div>
  );
}

export function TituloDaAgenda() {
  return (
    <h1 className="flex items-baseline justify-center gap-2 lg:gap-5">
      <span className="tipo-cartaz-italico">agenda</span>{' '}
      <span className="tipo-cartaz">Espírito em Verdade</span>
    </h1>
  );
}

/** Topo das páginas de dentro, com o cabeçalho do site, o título e uma linha de apoio. */
export function TopoDaPagina({
  titulo,
  children,
  riscado,
}: {
  titulo: string;
  children: ReactNode;
  riscado?: boolean;
}) {
  return (
    <Topo cabecalho={<CabecalhoDoSite />}>
      <TituloDaTela>{riscado ? <s>{titulo}</s> : titulo}</TituloDaTela>
      <ApoioDoTopo>{children}</ApoioDoTopo>
    </Topo>
  );
}

export function TituloDaTela({ children }: { children: ReactNode }) {
  return <h1 className="tipo-pagina">{children}</h1>;
}

export function ApoioDoTopo({ children }: { children: ReactNode }) {
  return <p className="tipo-apoio text-topo-apoio lg:text-base/6">{children}</p>;
}

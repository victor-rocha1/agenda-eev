import NavBar from '../NavBar/NavBar';

/**
 * Menu e título de toda página, com a imagem atrás. Nos 30% finais a imagem se dissolve no fundo.
 */
export default function Topo({ children }) {
  return (
    <div className="bg-[linear-gradient(to_bottom,var(--fundo-base-transparente)_70%,var(--fundo-base)),var(--imagem-topo)] bg-size-[100%_100%,cover] bg-top bg-no-repeat text-topo-texto [--foco:var(--topo-texto)]">
      <NavBar />
      <div className="flex flex-col items-center gap-1 px-5 pt-3 pb-14 text-center lg:gap-2.5 lg:px-20 lg:pt-5 lg:pb-22">
        {children}
      </div>
    </div>
  );
}

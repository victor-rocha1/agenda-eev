import { Link } from 'react-router';
import { AlternadorDeTema } from './AlternadorDeTema';

interface Item {
  rotulo: string;
  href: string;
  ativo?: boolean;
}

interface Props {
  /** Sem conta, mostra "Entrar". Com conta, mostra o nome, o menu e "Sair". */
  conta?: { nome: string; menu: readonly Item[]; aoSair: () => void; saindo?: boolean };
  hrefDeEntrar?: string;
}

const BOTAO =
  'toque transition-colors duration-200 hover:border-topo-texto flex h-8 shrink-0 items-center rounded-controle border border-topo-borda px-2.5 tipo-rotulo text-topo-texto lg:h-9 lg:px-3.5';

export function Cabecalho({ conta, hrefDeEntrar }: Props) {
  return (
    <header className="flex flex-wrap items-center gap-x-2 px-5 pt-4 lg:min-h-28 lg:gap-x-4 lg:px-20 lg:pt-6">
      <div
        role="img"
        aria-label="Ministério Em Espírito e em Verdade"
        className="mr-auto h-[46.3px] w-20 shrink-0 bg-(image:--imagem-logo) bg-size-[100%_100%] lg:h-[71.8px] lg:w-31"
      />
      {conta && (
        <nav
          aria-label="Principal"
          className="order-last flex w-full gap-5 lg:order-none lg:mr-8 lg:w-auto lg:gap-7"
        >
          {conta.menu.map(({ rotulo, href, ativo }) => (
            <Link
              key={href}
              to={href}
              aria-current={ativo ? 'page' : undefined}
              className="toque transition-colors duration-200 flex h-10 items-center border-b-3 border-transparent px-1 pt-[3px] tipo-rotulo text-topo-apoio hover:text-topo-texto aria-[current]:border-topo-realce aria-[current]:pt-0 aria-[current]:text-topo-texto lg:h-12"
            >
              {rotulo}
            </Link>
          ))}
        </nav>
      )}
      <div className={`flex min-w-0 items-center gap-2 ${conta ? 'lg:gap-3' : 'lg:gap-4'}`}>
        {conta && (
          <span className="max-w-24 truncate tipo-rotulo text-topo-texto lg:max-w-48">
            {conta.nome}
          </span>
        )}
        <AlternadorDeTema />
        {conta ? (
          <button
            type="button"
            onClick={conta.aoSair}
            disabled={conta.saindo}
            aria-busy={conta.saindo || undefined}
            className={`${BOTAO} disabled:opacity-60`}
          >
            Sair
          </button>
        ) : (
          hrefDeEntrar && (
            <Link to={hrefDeEntrar} className={BOTAO}>
              Entrar
            </Link>
          )
        )}
      </div>
    </header>
  );
}

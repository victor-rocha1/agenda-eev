import { Filtro } from '../../componentes/Filtro';
import { CaixaDeSelecao } from '../../componentes/Marcadores';
import { OPCOES_DE_TIPO } from '../../componentes/Tag';
import type { Filtros } from '../filtros';

const TIPOS_DO_FILTRO = [{ valor: 'todos', rotulo: 'Todos' } as const, ...OPCOES_DE_TIPO];
const STATUS = [
  { valor: 'todos', rotulo: 'Todos' },
  { valor: 'ativo', rotulo: 'Ativos' },
  { valor: 'cancelado', rotulo: 'Cancelados' },
] as const;

interface Props {
  filtros: Filtros;
  aoMudar: (novos: Partial<Filtros>) => void;
}

export function SecaoDeFiltros({ filtros, aoMudar }: Props) {
  return (
    <div
      role="search"
      aria-label="Filtros"
      className="flex flex-col gap-1 lg:flex-row lg:flex-wrap lg:items-center lg:gap-x-5 lg:gap-y-3"
    >
      <div className="flex gap-3 lg:contents">
        <Filtro
          rotulo="Tipo"
          opcoes={TIPOS_DO_FILTRO}
          valor={filtros.tipo}
          aoMudar={(tipo) => aoMudar({ tipo })}
        />
        <Filtro
          rotulo="Status"
          opcoes={STATUS}
          valor={filtros.status}
          aoMudar={(status) => aoMudar({ status })}
        />
      </div>
      <CaixaDeSelecao
        rotulo="Exige preparo"
        marcado={filtros.soComPreparo}
        aoMudar={(soComPreparo) => aoMudar({ soComPreparo })}
      />
    </div>
  );
}

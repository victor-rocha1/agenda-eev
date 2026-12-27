import { Filtro } from '../../componentes/Filtro';
import { OPCOES_DE_TIPO } from '../../componentes/Tag';
import type { Filtros } from '../controladores/useControladorDaMusica';

const TIPOS_DO_FILTRO = [
  { valor: 'todos', rotulo: 'Todos' } as const,
  // A Intercessão não envolve a equipe de música.
  ...OPCOES_DE_TIPO.filter(({ valor }) => valor !== 'intercessao'),
];
const PERIODOS = [
  { valor: 'proximos', rotulo: 'Próximos' },
  { valor: 'anteriores', rotulo: 'Anteriores' },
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
      className="flex gap-3 lg:flex-wrap lg:justify-between lg:gap-x-5"
    >
      <Filtro
        rotulo="Tipo de compromisso"
        opcoes={TIPOS_DO_FILTRO}
        valor={filtros.tipo}
        aoMudar={(tipo) => aoMudar({ tipo })}
      />
      <Filtro
        rotulo="Período"
        opcoes={PERIODOS}
        valor={filtros.periodo}
        aoMudar={(periodo) => aoMudar({ periodo })}
      />
    </div>
  );
}

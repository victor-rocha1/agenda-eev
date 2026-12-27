import { Aviso } from '../../componentes/Aviso';
import type { PropsDosCartoes } from '../../compromissos/componentes/CartoesDeCompromisso';
import { ListaPorMes } from '../../compromissos/componentes/ListaPorMes';
import type { Filtros } from '../controladores/useControladorDaMusica';

export function SecaoDaLista({ filtros, ...lista }: PropsDosCartoes & { filtros: Filtros }) {
  if (lista.compromissos.length > 0) return <ListaPorMes {...lista} />;
  if (filtros.tipo !== 'todos') return <Aviso>Nenhum compromisso com esses filtros</Aviso>;
  return (
    <Aviso>
      {filtros.periodo === 'anteriores'
        ? 'Nenhum compromisso anterior'
        : 'Nenhum compromisso marcado'}
    </Aviso>
  );
}

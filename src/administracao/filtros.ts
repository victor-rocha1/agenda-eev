import type { Compromisso, TipoDeCompromisso } from '../compromissos/compromisso';

export interface Filtros {
  tipo: TipoDeCompromisso | 'todos';
  status: Compromisso['status'] | 'todos';
  soComPreparo: boolean;
}

export const SEM_FILTRO: Filtros = { tipo: 'todos', status: 'todos', soComPreparo: false };

/** Os três filtros valem juntos. */
export function filtrar(compromissos: readonly Compromisso[], filtros: Filtros): Compromisso[] {
  return compromissos.filter(
    ({ tipo, status, exige_preparo }) =>
      (filtros.tipo === 'todos' || filtros.tipo === tipo) &&
      (filtros.status === 'todos' || filtros.status === status) &&
      (!filtros.soComPreparo || exige_preparo),
  );
}

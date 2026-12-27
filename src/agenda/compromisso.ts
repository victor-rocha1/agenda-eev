import type { Database } from '../banco/tipos';

type Coluna = Database['public']['Tables']['compromissos']['Row'];

/** O que a visão agenda_publica entrega. Nunca traz exige_preparo. */
export type CompromissoPublico = Pick<
  Coluna,
  | 'id'
  | 'titulo'
  | 'tipo'
  | 'data'
  | 'hora_inicio'
  | 'hora_fim'
  | 'local'
  | 'descricao'
  | 'status'
  | 'motivo_cancelamento'
>;

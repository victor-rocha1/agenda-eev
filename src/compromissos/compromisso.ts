import type { Database } from '../banco/tipos';

type Tabelas = Database['public']['Tables'];
type Tipos = Database['public']['Enums'];

export type TipoDeCompromisso = Tipos['tipo_de_compromisso'];
export type Participantes = Tipos['participantes_da_reuniao'];

/** O compromisso inteiro. Só a equipe de música e o admin leem. */
export type Compromisso = Omit<Tabelas['compromissos']['Row'], 'criado_em' | 'atualizado_em'>;

/** O que a visão agenda_publica entrega. Nunca traz exige_preparo nem quem participa. */
export type CompromissoPublico = Omit<Compromisso, 'exige_preparo' | 'participantes'>;

/** O que a pessoa preenche no cadastro. O status muda por outros botões. */
export type DadosDoCompromisso = Omit<Compromisso, 'id' | 'status' | 'motivo_cancelamento'>;

/** Item de lista. A marca de preparo só chega para a equipe. */
export type CompromissoNaLista = CompromissoPublico & Partial<Pick<Compromisso, 'exige_preparo'>>;

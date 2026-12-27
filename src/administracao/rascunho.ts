import type {
  Compromisso,
  DadosDoCompromisso,
  Participantes,
  TipoDeCompromisso,
} from '../compromissos/compromisso';
import { temRepertorio } from '../compromissos/visibilidade';
import { hojeEmBrasilia } from '../datas/brasilia';

/** O que está nos campos do cadastro. Campo vazio é texto vazio, como na tela. */
export interface Rascunho {
  titulo: string;
  tipo: TipoDeCompromisso;
  participantes: Participantes | null;
  data: string;
  hora_inicio: string;
  hora_fim: string;
  local: string;
  descricao: string;
  exige_preparo: boolean;
}

export type Erros = Partial<Record<keyof Rascunho, string>>;

export function rascunhoVazio(data = ''): Rascunho {
  return {
    titulo: '',
    tipo: 'missa',
    participantes: null,
    data,
    hora_inicio: '',
    hora_fim: '',
    local: '',
    descricao: '',
    exige_preparo: false,
  };
}

export function rascunhoDe(compromisso: Compromisso): Rascunho {
  const { titulo, tipo, participantes, data, hora_inicio, hora_fim, local, descricao } =
    compromisso;
  return {
    titulo,
    tipo,
    participantes,
    data,
    // O banco guarda os segundos, e o campo de hora só usa horas e minutos.
    hora_inicio: hora_inicio.slice(0, 5),
    hora_fim: hora_fim?.slice(0, 5) ?? '',
    local,
    descricao: descricao ?? '',
    exige_preparo: compromisso.exige_preparo,
  };
}

/** Mesmos dados e data vazia. A cópia nasce ativa, sem escala e sem repertório. */
export function copiaDe(compromisso: Compromisso): Rascunho {
  return { ...rascunhoDe(compromisso), data: '' };
}

/** Trocar o tipo limpa quem participa, que só existe em reunião. */
export function trocarTipo(rascunho: Rascunho, tipo: TipoDeCompromisso): Rascunho {
  return tipo === rascunho.tipo ? rascunho : { ...rascunho, tipo, participantes: null };
}

export function validar(rascunho: Rascunho): Erros {
  const erros: Erros = {};
  if (!rascunho.titulo.trim()) erros.titulo = 'Preencha o título.';
  if (rascunho.tipo === 'reuniao' && !rascunho.participantes) {
    erros.participantes = 'Escolha quem participa.';
  }
  if (!rascunho.data) erros.data = 'Preencha a data.';
  if (!rascunho.hora_inicio) erros.hora_inicio = 'Preencha o início.';
  if (!rascunho.local.trim()) erros.local = 'Preencha o local.';
  return erros;
}

/** Recados que não impedem de salvar. */
export function avisos(rascunho: Rascunho, tipoSalvo: TipoDeCompromisso | null, agora: Date) {
  const { data, hora_inicio, hora_fim, tipo } = rascunho;
  return {
    data: data && data < hojeEmBrasilia(agora) ? 'Esta data já passou.' : undefined,
    hora_fim:
      hora_inicio && hora_fim && hora_fim < hora_inicio ? 'Termina no dia seguinte.' : undefined,
    tipo:
      tipoSalvo && temRepertorio(tipoSalvo) && !temRepertorio(tipo)
        ? 'A escala e o repertório ficam escondidos. Eles voltam se você voltar ao tipo anterior.'
        : undefined,
  };
}

export function paraSalvar(rascunho: Rascunho): DadosDoCompromisso {
  return {
    ...rascunho,
    titulo: rascunho.titulo.trim(),
    local: rascunho.local.trim(),
    descricao: rascunho.descricao.trim() || null,
    hora_fim: rascunho.hora_fim || null,
  };
}

import { temRepertorio } from './compromissos';
import { hojeEmBrasilia } from './datas';

/* O rascunho é o que está nos campos do cadastro. Campo vazio é texto vazio, como na tela. */

export function rascunhoVazio(data = '') {
  return {
    titulo: '',
    tipo: 'missa',
    participantes: participantesDe('missa'),
    data,
    hora_inicio: '',
    hora_fim: '',
    local: '',
    descricao: '',
    exige_preparo: false,
  };
}

export function rascunhoDe(compromisso) {
  const { titulo, tipo, participantes, data, hora_inicio, hora_fim, local, descricao } =
    compromisso;
  return {
    titulo,
    tipo,
    participantes,
    data,
    // O banco guarda os segundos, e o campo de hora só usa horas e minutos.
    hora_inicio: hora_inicio?.slice(0, 5) ?? '',
    hora_fim: hora_fim?.slice(0, 5) ?? '',
    local: local ?? '',
    descricao: descricao ?? '',
    exige_preparo: compromisso.exige_preparo,
  };
}

/** Mesmos dados e data vazia. A cópia nasce ativa, sem escala e sem repertório. */
export function copiaDe(compromisso) {
  return { ...rascunhoDe(compromisso), data: '' };
}

/** A missa começa só para a equipe de música, e a pessoa abre para todos se quiser. */
function participantesDe(tipo) {
  return tipo === 'missa' ? 'musica' : null;
}

/** Trocar o tipo recomeça a escolha de quem participa. */
export function trocarTipo(rascunho, tipo) {
  return tipo === rascunho.tipo
    ? rascunho
    : { ...rascunho, tipo, participantes: participantesDe(tipo) };
}

export function validar(rascunho) {
  const erros = {};
  if (!rascunho.titulo.trim()) erros.titulo = 'Preencha o título.';
  if (rascunho.tipo === 'reuniao' && !rascunho.participantes) {
    erros.participantes = 'Escolha quem participa.';
  }
  if (!rascunho.data) erros.data = 'Preencha a data.';
  if (rascunho.hora_fim && !rascunho.hora_inicio) {
    erros.hora_inicio = 'Preencha o início ou tire o fim.';
  }
  return erros;
}

/** Recados que não impedem de salvar. */
export function avisos(rascunho, tipoSalvo, agora) {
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

export function paraSalvar(rascunho) {
  return {
    ...rascunho,
    titulo: rascunho.titulo.trim(),
    local: rascunho.local.trim() || null,
    descricao: rascunho.descricao.trim() || null,
    hora_inicio: rascunho.hora_inicio || null,
    hora_fim: rascunho.hora_fim || null,
  };
}

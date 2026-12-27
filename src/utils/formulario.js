import { hojeEmBrasilia } from './datas';

/* O rascunho é o que está nos campos do cadastro. Campo vazio é texto vazio, como na tela. */

export function rascunhoVazio(tag, data = '') {
  return {
    titulo: '',
    tipo: tag.codigo,
    quem_ve: quemVeNoComeco(tag),
    data,
    hora_inicio: '',
    hora_fim: '',
    local: '',
    descricao: '',
    exige_preparo: false,
  };
}

export function rascunhoDe(compromisso) {
  const { titulo, tipo, quem_ve, data, hora_inicio, hora_fim, local, descricao } = compromisso;
  return {
    titulo,
    tipo,
    quem_ve,
    data,
    // O banco guarda os segundos, e o campo de hora só usa horas e minutos.
    hora_inicio: hora_inicio?.slice(0, 5) ?? '',
    hora_fim: hora_fim?.slice(0, 5) ?? '',
    local: local ?? '',
    descricao: descricao ?? '',
    exige_preparo: compromisso.exige_preparo,
  };
}

/** Mesmos dados e data vazia. A cópia é uma só, nasce ativa, sem escala e sem repertório. */
export function copiaDe(compromisso) {
  return { ...rascunhoDe(compromisso), data: '', com_intercessao: false };
}

/** O que tem escala começa só para a equipe de música, e a pessoa abre para todos se quiser. */
function quemVeNoComeco({ quem_ve, tem_repertorio }) {
  return !quem_ve && tem_repertorio ? 'musica' : null;
}

/** Trocar a tag recomeça a escolha de quem vê. */
export function trocarTag(rascunho, tag) {
  return tag.codigo === rascunho.tipo
    ? rascunho
    : { ...rascunho, tipo: tag.codigo, quem_ve: quemVeNoComeco(tag) };
}

export function validar(rascunho, tag) {
  const erros = {};
  if (!rascunho.titulo.trim()) erros.titulo = 'Preencha o título.';
  if (!tag.quem_ve && !rascunho.quem_ve) erros.quem_ve = 'Escolha quem vê.';
  if (!rascunho.data) erros.data = 'Preencha a data.';
  if (rascunho.hora_fim && !rascunho.hora_inicio) {
    erros.hora_inicio = 'Preencha o início ou tire o fim.';
  }
  return erros;
}

/** Recados que não impedem de salvar. */
export function avisos({ data, hora_inicio, hora_fim }, { tag, tagSalva }, agora) {
  return {
    data: data && data < hojeEmBrasilia(agora) ? 'Esta data já passou.' : undefined,
    hora_fim:
      hora_inicio && hora_fim && hora_fim < hora_inicio ? 'Termina no dia seguinte.' : undefined,
    tipo:
      tagSalva?.tem_repertorio && !tag.tem_repertorio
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

import { formatarPeriodo, jaTerminou, posicaoNaSemana, somarDias } from './datas';

export function ordenar(compromissos) {
  // Sem horário, fica antes dos outros do mesmo dia.
  const chave = (c) => `${c.data} ${c.hora_inicio?.slice(0, 5) ?? ''} ${c.titulo}`;
  return [...compromissos].sort((a, b) => chave(a).localeCompare(chave(b), 'pt-BR'));
}

/** O compromisso com a tag inteira e com o endereço do lugar, se ele estiver salvo. */
export function completar(compromisso, { tags, enderecos }) {
  return {
    ...compromisso,
    tag: tags.find(({ codigo }) => codigo === compromisso.tipo),
    endereco: enderecos.find(({ nome }) => nome === compromisso.local)?.endereco ?? null,
  };
}

/** "19h00 às 21h00, Matriz", para o meio de uma frase. Diz o que falta confirmar. */
export function horarioELocal({ hora_inicio, hora_fim, local }) {
  if (!hora_inicio && !local) return 'horário e local a confirmar';
  const horario = hora_inicio ? formatarPeriodo(hora_inicio, hora_fim) : 'horário a confirmar';
  return `${horario}, ${local ?? 'local a confirmar'}`;
}

/** O que ainda não terminou, em ordem. Os cancelados continuam. */
export function futuros(compromissos, agora) {
  return ordenar(compromissos.filter((compromisso) => !jaTerminou(compromisso, agora)));
}

/** O que já terminou, do mais recente para o mais antigo. */
export function anteriores(compromissos, agora) {
  return ordenar(compromissos.filter((compromisso) => jaTerminou(compromisso, agora))).reverse();
}

/** Primeiro compromisso que vai mesmo acontecer. Recebe a lista de futuros já em ordem. */
export function proximo(emOrdem) {
  return emOrdem.find((compromisso) => compromisso.status === 'ativo');
}

export function agruparPorMes(emOrdem) {
  const grupos = [];
  for (const compromisso of emOrdem) {
    const mes = compromisso.data.slice(0, 7);
    const ultimo = grupos.at(-1);
    if (ultimo?.mes === mes) ultimo.compromissos.push(compromisso);
    else grupos.push({ mes, compromissos: [compromisso] });
  }
  return grupos;
}

/** Soma meses a um mês AAAA-MM. */
export function mudarMes(mes, quantos) {
  const inicio = new Date(`${mes}-01T00:00:00Z`);
  inicio.setUTCMonth(inicio.getUTCMonth() + quantos);
  return inicio.toISOString().slice(0, 7);
}

/** Todos os dias das semanas do mês, de domingo a sábado, com as sobras dos meses vizinhos. */
export function diasDoCalendario(mes) {
  const primeiro = `${mes}-01`;
  const ultimo = somarDias(`${mudarMes(mes, 1)}-01`, -1);
  const fim = somarDias(ultimo, 6 - posicaoNaSemana(ultimo));
  const dias = [somarDias(primeiro, -posicaoNaSemana(primeiro))];
  for (let dia = dias[0]; dia && dia < fim; dias.push(dia)) dia = somarDias(dia, 1);
  return dias;
}

/*
 * Quem vê cada compromisso. A tag decide, ou manda escolher em cada um. Quem protege de verdade é o
 * banco. Aqui a mesma regra só explica e organiza as telas.
 */

const visibilidade = ({ tag, quem_ve }) => tag.quem_ve ?? quem_ve;

export function ehPublico(compromisso) {
  return visibilidade(compromisso) === 'todos';
}

export function ehDaMusica(compromisso) {
  const quem = visibilidade(compromisso);
  return quem === 'musica' || (compromisso.tag.tem_repertorio && quem !== 'lideranca');
}

/** O que aparece na agenda de quem pode ver_internos. Os outros só recebem o que é público. */
export function ehDosMembros(compromisso) {
  return ['todos', 'membros'].includes(visibilidade(compromisso));
}

/** Diz se algum compromisso da tag pode aparecer para a equipe de música. */
export function tagEhDaMusica(tag) {
  return ['todos', 'musica'].some((quem_ve) => ehDaMusica({ tag, quem_ve }));
}

const NOMES_DE_QUEM_VE = {
  todos: 'Todos',
  membros: 'Membros',
  musica: 'Música e liderança',
  lideranca: 'Só liderança',
};

export function quemVe(compromisso) {
  return NOMES_DE_QUEM_VE[visibilidade(compromisso)];
}

export function quemVeATag(tag) {
  return NOMES_DE_QUEM_VE[tag.quem_ve] ?? 'Escolhido em cada compromisso';
}

/** Frase do cadastro, que muda com a tag escolhida. */
export function explicarTag({ quem_ve, tem_repertorio }) {
  if (!quem_ve)
    return `${tem_repertorio ? 'Tem escala e repertório. ' : ''}Escolha abaixo quem vê.`;
  if (quem_ve === 'todos' && tem_repertorio)
    return 'Aparece para todos na agenda e para a equipe de música.';
  return QUEM_VE.find(({ valor }) => valor === quem_ve).explicacao;
}

export const QUEM_VE = [
  { valor: 'todos', rotulo: 'Todos', explicacao: 'Aparece para todos na agenda.' },
  {
    valor: 'membros',
    rotulo: 'Membros',
    explicacao: 'Aparece para os membros, a equipe de música e a liderança.',
  },
  {
    valor: 'musica',
    rotulo: 'Equipe de música',
    explicacao: 'Aparece para a equipe de música e a liderança.',
  },
  { valor: 'lideranca', rotulo: 'Liderança', explicacao: 'Aparece só para a liderança.' },
];

export const SEM_FILTRO = { tipo: 'todos', status: 'todos', soComPreparo: false };

/** Os três filtros valem juntos. */
export function filtrar(compromissos, filtros) {
  return compromissos.filter(
    ({ tipo, status, exige_preparo }) =>
      (filtros.tipo === 'todos' || filtros.tipo === tipo) &&
      (filtros.status === 'todos' || filtros.status === status) &&
      (!filtros.soComPreparo || exige_preparo),
  );
}

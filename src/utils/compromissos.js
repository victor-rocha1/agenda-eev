import { jaTerminou, posicaoNaSemana, somarDias } from './datas';

export function ordenar(compromissos) {
  const chave = (c) => `${c.data} ${c.hora_inicio.slice(0, 5)} ${c.titulo}`;
  return [...compromissos].sort((a, b) => chave(a).localeCompare(chave(b), 'pt-BR'));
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
 * Quem vê cada compromisso, como na tabela "Tipos de compromisso" dos requisitos. Quem protege de
 * verdade é o banco. Aqui a mesma regra só explica e organiza as telas.
 */

/** Só estes têm escala e repertório. */
export function temRepertorio(tipo) {
  return tipo === 'missa' || tipo === 'noite_louvor' || tipo === 'missao';
}

export function ehPublico({ tipo, participantes }) {
  return temRepertorio(tipo) || tipo === 'intercessao' || participantes === 'todos';
}

export function ehDaMusica({ tipo, participantes }) {
  return temRepertorio(tipo) || tipo === 'ensaio' || participantes === 'musica';
}

export function quemVe(compromisso) {
  if (ehPublico(compromisso)) return 'Todos';
  return ehDaMusica(compromisso) ? 'Música e administração' : 'Só administração';
}

/** Frase do cadastro, que muda com o tipo escolhido. */
export function explicarTipo(tipo) {
  if (temRepertorio(tipo)) return 'Aparece para todos na agenda e para a equipe de música.';
  if (tipo === 'reuniao') return 'Quem vê depende de quem participa.';
  return tipo === 'ensaio'
    ? 'Aparece para músicos e administradores.'
    : 'Aparece para todos na agenda.';
}

export const PARTICIPANTES = [
  { valor: 'todos', rotulo: 'Todos os membros', explicacao: 'Aparece para todos na agenda.' },
  {
    valor: 'musica',
    rotulo: 'Equipe de música',
    explicacao: 'Aparece para músicos e administradores.',
  },
  {
    valor: 'administracao',
    rotulo: 'Administração',
    explicacao: 'Aparece só para administradores.',
  },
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

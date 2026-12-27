import { jaTerminou, posicaoNaSemana, somarDias } from '../datas/brasilia';
import type { CompromissoPublico } from './compromisso';

export function ordenar<T extends CompromissoPublico>(compromissos: readonly T[]): T[] {
  const chave = (c: T) => `${c.data} ${c.hora_inicio.slice(0, 5)} ${c.titulo}`;
  return [...compromissos].sort((a, b) => chave(a).localeCompare(chave(b), 'pt-BR'));
}

/** O que ainda não terminou, em ordem. Os cancelados continuam. */
export function futuros<T extends CompromissoPublico>(
  compromissos: readonly T[],
  agora: Date,
): T[] {
  return ordenar(compromissos.filter((compromisso) => !jaTerminou(compromisso, agora)));
}

/** O que já terminou, do mais recente para o mais antigo. */
export function anteriores<T extends CompromissoPublico>(
  compromissos: readonly T[],
  agora: Date,
): T[] {
  return ordenar(compromissos.filter((compromisso) => jaTerminou(compromisso, agora))).reverse();
}

/** Primeiro compromisso que vai mesmo acontecer. Recebe a lista de futuros já em ordem. */
export function proximo<T extends CompromissoPublico>(emOrdem: readonly T[]): T | undefined {
  return emOrdem.find((compromisso) => compromisso.status === 'ativo');
}

export function agruparPorMes<T extends CompromissoPublico>(emOrdem: readonly T[]) {
  const grupos: { mes: string; compromissos: T[] }[] = [];
  for (const compromisso of emOrdem) {
    const mes = compromisso.data.slice(0, 7);
    const ultimo = grupos.at(-1);
    if (ultimo?.mes === mes) ultimo.compromissos.push(compromisso);
    else grupos.push({ mes, compromissos: [compromisso] });
  }
  return grupos;
}

/** Soma meses a um mês AAAA-MM. */
export function mudarMes(mes: string, quantos: number): string {
  const inicio = new Date(`${mes}-01T00:00:00Z`);
  inicio.setUTCMonth(inicio.getUTCMonth() + quantos);
  return inicio.toISOString().slice(0, 7);
}

/** Todos os dias das semanas do mês, de domingo a sábado, com as sobras dos meses vizinhos. */
export function diasDoCalendario(mes: string): string[] {
  const primeiro = `${mes}-01`;
  const ultimo = somarDias(`${mudarMes(mes, 1)}-01`, -1);
  const fim = somarDias(ultimo, 6 - posicaoNaSemana(ultimo));
  const dias = [somarDias(primeiro, -posicaoNaSemana(primeiro))];
  for (let dia = dias[0]; dia && dia < fim; dias.push(dia)) dia = somarDias(dia, 1);
  return dias;
}

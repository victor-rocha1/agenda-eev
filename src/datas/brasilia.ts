/**
 * Regra única de datas e horários do sistema (HT06).
 *
 * O banco guarda data e hora já em Brasília, sem fuso. Por isso a comparação é feita entre textos
 * no formato AAAA-MM-DDTHH:MM:SS, e o fuso do aparelho nunca entra na conta.
 */

export interface Horario {
  /** AAAA-MM-DD */
  data: string;
  /** HH:MM ou HH:MM:SS */
  hora_inicio: string;
  /** Vazia quando não há fim. Menor que o início significa que termina no dia seguinte. */
  hora_fim: string | null;
}

const relogioDeBrasilia = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'America/Sao_Paulo',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
});

const DIAS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

/** Data e hora de Brasília em AAAA-MM-DDTHH:MM:SS. */
export function agoraEmBrasilia(agora: Date = new Date()): string {
  const partes = Object.fromEntries(
    relogioDeBrasilia.formatToParts(agora).map(({ type, value }) => [type, value]),
  );
  return `${partes.year}-${partes.month}-${partes.day}T${partes.hour}:${partes.minute}:${partes.second}`;
}

function comSegundos(hora: string): string {
  return hora.length === 5 ? `${hora}:00` : hora;
}

function diaSeguinte(data: string): string {
  const dia = new Date(`${data}T00:00:00Z`);
  dia.setUTCDate(dia.getUTCDate() + 1);
  return dia.toISOString().slice(0, 10);
}

/** Momento em que o compromisso acaba. Sem horário de fim, é a virada do dia. */
export function fimDoCompromisso({ data, hora_inicio, hora_fim }: Horario): string {
  if (hora_fim === null) return `${diaSeguinte(data)}T00:00:00`;
  const fim = comSegundos(hora_fim);
  const dia = fim < comSegundos(hora_inicio) ? diaSeguinte(data) : data;
  return `${dia}T${fim}`;
}

/** Decide se o compromisso já acabou. Vale para a lista, o "Próximo" e o resumo. */
export function jaTerminou(horario: Horario, agora: Date = new Date()): boolean {
  return fimDoCompromisso(horario) <= agoraEmBrasilia(agora);
}

/** "2025-12-27" vira "Sáb, 27/12". */
export function formatarData(data: string): string {
  return `${diaDaSemana(data)}, ${diaEMes(data)}`;
}

/** "2025-12-27" vira "Sáb". */
export function diaDaSemana(data: string): string {
  return DIAS[new Date(`${data}T00:00:00Z`).getUTCDay()] ?? '';
}

/** "2025-12-27" vira "27/12". */
export function diaEMes(data: string): string {
  return `${data.slice(8, 10)}/${data.slice(5, 7)}`;
}

/** "19:00" vira "19h00". */
export function formatarHora(hora: string): string {
  return `${hora.slice(0, 2)}h${hora.slice(3, 5)}`;
}

/** "19h00 às 21h00" ou, sem horário de fim, "19h00". */
export function formatarPeriodo(inicio: string, fim: string | null): string {
  return fim === null ? formatarHora(inicio) : `${formatarHora(inicio)} às ${formatarHora(fim)}`;
}

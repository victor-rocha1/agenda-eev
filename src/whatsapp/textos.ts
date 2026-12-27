import type { CompromissoPublico } from '../compromissos/compromisso';
import { futuros } from '../compromissos/regras';
import { formatarData, formatarPeriodo, hojeEmBrasilia, somarDias } from '../datas/brasilia';

/*
 * Textos para colar no WhatsApp, onde *texto* sai em negrito e ~texto~ sai riscado.
 * O sistema só gera o texto. Nada é enviado.
 */

export type Periodo = '7' | '30' | 'tudo';

const negrito = (texto: string) => `*${texto}*`;
const cancelado = (titulo: string) => `[CANCELADO] ~${titulo}~`;
const horarioELocal = ({ hora_inicio, hora_fim, local }: CompromissoPublico) =>
  `${formatarPeriodo(hora_inicio, hora_fim)}, ${local}`;
/** Junta as partes com uma linha em branco, sem deixar buraco no lugar das vazias. */
const juntar = (partes: (string | null)[]) => partes.filter(Boolean).join('\n\n');

/** Título, data, horário e local. É o começo do compromisso único e da escala. */
function abertura(compromisso: CompromissoPublico): string {
  const { titulo, status, data } = compromisso;
  const linha = status === 'cancelado' ? cancelado(titulo) : negrito(titulo);
  return `${linha}\n${formatarData(data)}, ${horarioELocal(compromisso)}`;
}

/** Resumo agrupado por dia. Devolve null quando não há nada no período. */
export function textoDaAgenda(
  compromissos: readonly CompromissoPublico[],
  periodo: Periodo,
  agora: Date,
): string | null {
  const limite = periodo === 'tudo' ? null : somarDias(hojeEmBrasilia(agora), Number(periodo));
  const noPeriodo = futuros(compromissos, agora).filter(
    ({ data }) => limite === null || data <= limite,
  );
  if (noPeriodo.length === 0) return null;

  const partes = noPeriodo.map((compromisso, posicao) => {
    const { titulo, status, data } = compromisso;
    const novoDia = data !== noPeriodo[posicao - 1]?.data;
    return [
      ...(novoDia ? [negrito(formatarData(data))] : []),
      status === 'cancelado' ? cancelado(titulo) : titulo,
      horarioELocal(compromisso),
    ].join('\n');
  });
  return juntar([negrito('Agenda do Ministério'), ...partes]);
}

export function textoDoCompromisso(compromisso: CompromissoPublico): string {
  return juntar([abertura(compromisso), compromisso.descricao?.trim() ?? null]);
}

export interface Musica {
  nome: string | null;
  link: string | null;
}

export interface EscalaERepertorio {
  escala: readonly string[];
  /** Na ordem salva. */
  blocos: readonly { nome: string; pulado: boolean; musicas: readonly Musica[] }[];
  linkDaCifra: string | null;
}

export function textoDaMusica(
  compromisso: CompromissoPublico,
  { escala, blocos, linkDaCifra }: EscalaERepertorio,
): string {
  const linhas = blocos
    .filter((bloco) => !bloco.pulado)
    .flatMap(({ nome, musicas }) =>
      musicas.map((musica) => `${nome}: ${[musica.nome, musica.link].filter(Boolean).join(' - ')}`),
    );
  return juntar([
    abertura(compromisso),
    escala.length > 0 ? `${negrito('Escala:')} ${escala.join(', ')}` : null,
    linhas.length > 0 ? [negrito('Repertório'), ...linhas].join('\n') : null,
    linkDaCifra ? `${negrito('Cifras:')} ${linkDaCifra}` : null,
  ]);
}

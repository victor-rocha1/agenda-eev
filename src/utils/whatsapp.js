import { futuros } from './compromissos';
import { formatarData, formatarPeriodo, hojeEmBrasilia, somarDias } from './datas';

/*
 * Textos para colar no WhatsApp, com a formatação dele: *negrito*, _itálico_, ~riscado~, "> " para
 * citação e "- " para lista. O sistema só gera o texto. Nada é enviado.
 */

const negrito = (texto) => `*${texto}*`;
const italico = (texto) => `_${texto}_`;
const citacao = (texto) => `> ${texto}`;
const lista = (itens) => itens.map((item) => `- ${item}`).join('\n');
/** Junta as partes com uma linha em branco, sem deixar buraco no lugar das vazias. */
const juntar = (partes) => partes.filter(Boolean).join('\n\n');

/** Título, data quando pedida, horário e local, um em cada linha. */
function abertura({ titulo, status, data, hora_inicio, hora_fim, local }, comData = true) {
  const horario = formatarPeriodo(hora_inicio, hora_fim);
  return [
    status === 'cancelado' ? `❌ ${negrito('[CANCELADO]')} ~${titulo}~` : negrito(titulo),
    ...(comData ? [`📅 ${formatarData(data)}`] : []),
    `🕒 ${hora_inicio ? horario : italico(horario)}`,
    `📍 ${local ?? italico('Local a confirmar')}`,
  ].join('\n');
}

const NOME_DO_PERIODO = { 7: 'semanal', 30: 'mensal', tudo: 'anual' };

/** "Agenda do Ministério" vira "Agenda semanal do Ministério". O título vem da tela Textos. */
function tituloDoPeriodo(titulo, periodo) {
  const nome = NOME_DO_PERIODO[periodo];
  return /^agenda\b/i.test(titulo)
    ? titulo.replace(/^agenda/i, `$& ${nome}`)
    : `${titulo}: agenda ${nome}`;
}

/**
 * Resumo agrupado por dia. Recebe só o que aparece na agenda, então as missas da escala ficam de fora.
 * Devolve null quando não há nada no período.
 */
export function textoDaAgenda(compromissos, periodo, agora, titulo) {
  const limite = periodo === 'tudo' ? null : somarDias(hojeEmBrasilia(agora), Number(periodo));
  const noPeriodo = futuros(compromissos, agora).filter(
    ({ data }) => limite === null || data <= limite,
  );
  if (noPeriodo.length === 0) return null;

  const partes = noPeriodo.flatMap((compromisso, posicao) => {
    const { data } = compromisso;
    const novoDia = data !== noPeriodo[posicao - 1]?.data;
    return [novoDia ? citacao(negrito(formatarData(data))) : null, abertura(compromisso, false)];
  });
  return juntar([`📅 ${negrito(tituloDoPeriodo(titulo, periodo))}`, ...partes]);
}

export function textoDoCompromisso(compromisso) {
  return juntar([abertura(compromisso), compromisso.descricao?.trim() ?? null]);
}

export function textoDaMusica(compromisso, { escala, blocos, linkDaCifra }) {
  const partes = blocos
    .filter(({ pulado, musicas }) => !pulado && musicas.length > 0)
    .map(({ nome, musicas }) => {
      const itens = musicas.map((musica) => [musica.nome, musica.link].filter(Boolean).join(': '));
      return `${negrito(nome)}\n${lista(itens)}`;
    });
  return juntar([
    abertura(compromisso),
    escala.length > 0 ? `👥 ${negrito('Escala')}\n${lista(escala)}` : null,
    ...(partes.length > 0 ? [`🎤 ${negrito('Repertório')}`, ...partes] : []),
    linkDaCifra ? `🎸 ${negrito('Cifras')}\n${linkDaCifra}` : null,
  ]);
}

import { futuros, horarioELocal } from './compromissos';
import { formatarData, hojeEmBrasilia, somarDias } from './datas';

/*
 * Textos para colar no WhatsApp, onde *texto* sai em negrito e ~texto~ sai riscado.
 * O sistema só gera o texto. Nada é enviado.
 */

const negrito = (texto) => `*${texto}*`;
const cancelado = (titulo) => `[CANCELADO] ~${titulo}~`;
const comMaiuscula = (texto) => texto.charAt(0).toUpperCase() + texto.slice(1);
/** Junta as partes com uma linha em branco, sem deixar buraco no lugar das vazias. */
const juntar = (partes) => partes.filter(Boolean).join('\n\n');

/** Título, data, horário e local. É o começo do compromisso único e da escala. */
function abertura(compromisso) {
  const { titulo, status, data } = compromisso;
  const linha = status === 'cancelado' ? cancelado(titulo) : negrito(titulo);
  return `${linha}\n${formatarData(data)}, ${horarioELocal(compromisso)}`;
}

/** Resumo agrupado por dia. Devolve null quando não há nada no período. */
export function textoDaAgenda(compromissos, periodo, agora, titulo) {
  const limite = periodo === 'tudo' ? null : somarDias(hojeEmBrasilia(agora), Number(periodo));
  const noPeriodo = futuros(compromissos, agora).filter(
    ({ data }) => limite === null || data <= limite,
  );
  if (noPeriodo.length === 0) return null;

  const partes = noPeriodo.map((compromisso, posicao) => {
    const { status, data } = compromisso;
    const novoDia = data !== noPeriodo[posicao - 1]?.data;
    return [
      ...(novoDia ? [negrito(formatarData(data))] : []),
      status === 'cancelado' ? cancelado(compromisso.titulo) : compromisso.titulo,
      comMaiuscula(horarioELocal(compromisso)),
    ].join('\n');
  });
  return juntar([negrito(titulo), ...partes]);
}

export function textoDoCompromisso(compromisso) {
  return juntar([abertura(compromisso), compromisso.descricao?.trim() ?? null]);
}

export function textoDaMusica(compromisso, { escala, blocos, linkDaCifra }) {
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

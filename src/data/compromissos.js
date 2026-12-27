import { lerBanco, mudarBanco } from './bancoLocal';
import { ehPublico } from '../utils/compromissos';

/**
 * Lê a agenda pública. No Supabase, lê a visão agenda_publica, e nunca a tabela compromissos, para
 * que nem a liderança copie algo que não é público.
 */
export async function lerAgendaPublica() {
  return lerBanco()
    .compromissos.filter(ehPublico)
    .map(({ id, titulo, tipo, data, hora_inicio, hora_fim, local, descricao, ...resto }) => ({
      id,
      titulo,
      tipo,
      data,
      hora_inicio,
      hora_fim,
      local,
      descricao,
      status: resto.status,
      motivo_cancelamento: resto.motivo_cancelamento,
    }));
}

/** Quais exigem preparo. Só a equipe pode perguntar. */
export async function lerQuaisExigemPreparo() {
  return lerBanco()
    .compromissos.filter((compromisso) => compromisso.exige_preparo)
    .map(({ id }) => id);
}

/** Todos os compromissos, de todos os tipos. No Supabase, só a liderança recebe tudo. */
export async function lerCompromissos() {
  return lerBanco().compromissos;
}

export async function criarCompromisso(dados) {
  mudarBanco(({ compromissos }) =>
    compromissos.push({
      id: crypto.randomUUID(),
      status: 'ativo',
      motivo_cancelamento: null,
      ...dados,
    }),
  );
}

export async function alterarCompromisso(id, dados) {
  mudarCompromisso(id, dados);
}

export async function cancelarCompromisso(id, motivo) {
  mudarCompromisso(id, { status: 'cancelado', motivo_cancelamento: motivo });
}

export async function reativarCompromisso(id) {
  mudarCompromisso(id, { status: 'ativo', motivo_cancelamento: null });
}

/** Leva junto a escala e o repertório. */
export async function excluirCompromisso(id) {
  mudarBanco((banco) => {
    banco.compromissos = banco.compromissos.filter((compromisso) => compromisso.id !== id);
    banco.musica = Object.fromEntries(
      Object.entries(banco.musica).filter(([compromisso]) => compromisso !== id),
    );
  });
}

function mudarCompromisso(id, dados) {
  mudarBanco(({ compromissos }) => {
    const alvo = compromissos.find((compromisso) => compromisso.id === id);
    if (!alvo) throw new Error('Compromisso não encontrado.');
    Object.assign(alvo, dados);
  });
}

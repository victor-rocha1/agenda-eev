import { lerBanco } from '../../banco/local';
import type { CompromissoPublico } from '../../compromissos/compromisso';
import { ehPublico } from '../../compromissos/visibilidade';

/**
 * Lê a agenda pública. No Supabase, lê a visão agenda_publica, e nunca a tabela compromissos, para
 * que nem o admin copie algo que não é público.
 */
export async function lerAgendaPublica(): Promise<CompromissoPublico[]> {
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
export async function lerQuaisExigemPreparo(): Promise<string[]> {
  return lerBanco()
    .compromissos.filter((compromisso) => compromisso.exige_preparo)
    .map(({ id }) => id);
}

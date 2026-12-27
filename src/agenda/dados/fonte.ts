import type { CompromissoPublico } from '../compromisso';
import { compromissosDeExemplo } from './exemplos';

/**
 * Lê a agenda pública. Na etapa 4, passa a ler a visão agenda_publica do Supabase, e nunca a tabela
 * compromissos, para que nem o admin copie algo que não é público.
 */
export async function lerAgendaPublica(): Promise<CompromissoPublico[]> {
  return compromissosDeExemplo();
}

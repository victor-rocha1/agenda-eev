import type { Compromisso } from '../compromissos/compromisso';
import type { MusicaSalva } from '../musica/repertorio';
import { compromissosDeExemplo, musicaDeExemplo } from './exemplos';

/*
 * Banco de mentira, só para usar as telas antes do Supabase. Fica guardado neste navegador e não
 * protege nada: as permissões de verdade estão em supabase/migrations. Só os arquivos "fonte.ts" de
 * cada área falam com ele, e são eles que passam para o Supabase na etapa do login.
 */

const CHAVE = 'agenda-eev:exemplo';

interface Banco {
  compromissos: Compromisso[];
  musica: Record<string, MusicaSalva>;
}

export function lerBanco(): Banco {
  const guardado = localStorage.getItem(CHAVE);
  if (guardado) return JSON.parse(guardado) as Banco;
  return { compromissos: compromissosDeExemplo(), musica: musicaDeExemplo() };
}

export function mudarBanco<T>(mudar: (banco: Banco) => T): T {
  const banco = lerBanco();
  const resultado = mudar(banco);
  localStorage.setItem(CHAVE, JSON.stringify(banco));
  return resultado;
}

export function recomecarBanco(): void {
  localStorage.removeItem(CHAVE);
}

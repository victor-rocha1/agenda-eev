import { compromissosDeExemplo, musicaDeExemplo } from './exemplos';

/*
 * Banco de mentira, só para usar as telas antes do Supabase. Fica guardado neste navegador e não
 * protege nada: as permissões de verdade estão em supabase/migrations. Só compromissos.js e musica.js
 * falam com ele, e são eles que passam para o Supabase na etapa do login.
 */

const CHAVE = 'agenda-eev:exemplo';

export function lerBanco() {
  const guardado = localStorage.getItem(CHAVE);
  if (guardado) return JSON.parse(guardado);
  return { compromissos: compromissosDeExemplo(), musica: musicaDeExemplo() };
}

export function mudarBanco(mudar) {
  const banco = lerBanco();
  const resultado = mudar(banco);
  localStorage.setItem(CHAVE, JSON.stringify(banco));
  return resultado;
}

export function recomecarBanco() {
  localStorage.removeItem(CHAVE);
}

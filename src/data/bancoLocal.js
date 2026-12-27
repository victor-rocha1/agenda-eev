import { PERMISSOES, PESSOAS } from './acessosIniciais';
import { calendarioDe2027 } from './calendario2027';

/*
 * Banco de mentira, só para usar as telas antes do Supabase. Fica guardado neste navegador e não
 * protege nada: as permissões de verdade estão em supabase/migrations. Só compromissos.js e musica.js
 * falam com ele, e são eles que passam para o Supabase na etapa do login.
 */

const CHAVE = 'agenda-eev:calendario-2027';

export function lerBanco() {
  const guardado = localStorage.getItem(CHAVE);
  if (guardado) {
    const banco = { ...comecoDosAcessos(), ...JSON.parse(guardado) };
    // Quem já usava antes tem um papel só guardado no navegador.
    for (const pessoa of banco.pessoas) pessoa.papeis ??= pessoa.papel ? [pessoa.papel] : [];
    return banco;
  }
  return { ...comecoDosAcessos(), compromissos: calendarioDe2027(), musica: {} };
}

export function mudarBanco(mudar) {
  const banco = lerBanco();
  const resultado = mudar(banco);
  localStorage.setItem(CHAVE, JSON.stringify(banco));
  return resultado;
}

/** Uma cópia nova a cada vez, para ninguém mudar a original sem querer. */
function comecoDosAcessos() {
  return structuredClone({ pessoas: PESSOAS, permissoes: PERMISSOES });
}

export function recomecarBanco() {
  localStorage.removeItem(CHAVE);
}

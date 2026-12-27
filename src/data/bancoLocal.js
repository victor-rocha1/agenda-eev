import { PERMISSOES, PESSOAS } from './acessosIniciais';
import { LUGARES, MODELOS, TAGS, TEXTOS } from './cadastrosIniciais';
import { calendarioDe2027 } from './calendario2027';

/*
 * Banco de mentira, só para usar as telas antes do Supabase. Fica guardado neste navegador e não
 * protege nada: as permissões de verdade estão em supabase/migrations. Só os outros arquivos desta
 * pasta falam com ele, e são eles que passam para o Supabase na etapa do login.
 */

const CHAVE = 'agenda-eev:calendario-2027';

export function lerBanco() {
  const guardado = localStorage.getItem(CHAVE);
  if (guardado) return atualizar({ ...comeco(), ...JSON.parse(guardado) });
  return { ...comeco(), compromissos: calendarioDe2027(), musica: {} };
}

export function mudarBanco(mudar) {
  const banco = lerBanco();
  const resultado = mudar(banco);
  localStorage.setItem(CHAVE, JSON.stringify(banco));
  return resultado;
}

/** Uma cópia nova a cada vez, para ninguém mudar a original sem querer. */
function comeco() {
  return structuredClone({
    pessoas: PESSOAS,
    permissoes: PERMISSOES,
    tags: TAGS,
    modelos: MODELOS,
    enderecos: LUGARES,
    textos: TEXTOS,
  });
}

/** O navegador de quem já usava antes pode ter os dados no formato antigo. */
function atualizar(banco) {
  for (const pessoa of banco.pessoas) pessoa.papeis ??= pessoa.papel ? [pessoa.papel] : [];
  for (const compromisso of banco.compromissos) {
    if (!('participantes' in compromisso)) continue;
    const { participantes, tipo } = compromisso;
    const antes = participantes === 'administracao' ? 'lideranca' : participantes;
    compromisso.quem_ve = antes ?? (tipo === 'missa' ? 'todos' : null);
    delete compromisso.participantes;
  }
  return banco;
}

export function recomecarBanco() {
  localStorage.removeItem(CHAVE);
}

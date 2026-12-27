import { LUGARES, MODELOS, TAGS } from '../../../supabase/dados/cadastrosIniciais';
import { calendarioDe2027 } from '../../../supabase/dados/calendario2027';
import { TEXTOS } from '../../utils/cadastros';
import { PERMISSOES, PESSOAS } from './acessosIniciais';

/*
 * Banco de mentira dos testes das telas, na memória. Só os outros arquivos desta pasta e os testes
 * falam com ele. As permissões de verdade são testadas em supabase/testes, em um Postgres.
 */

let guardado = null;

/** Sempre uma cópia, como a resposta de um banco. */
export function lerBanco() {
  return structuredClone(guardado ?? comeco());
}

export function mudarBanco(mudar) {
  const banco = lerBanco();
  const resultado = mudar(banco);
  guardado = banco;
  return resultado;
}

export function recomecarBanco() {
  guardado = null;
}

function comeco() {
  return {
    pessoas: PESSOAS,
    permissoes: PERMISSOES,
    tags: TAGS,
    modelos: MODELOS,
    enderecos: LUGARES,
    textos: TEXTOS,
    compromissos: calendarioDe2027(),
    musica: {},
  };
}

import { readFile } from 'node:fs/promises';
import { LUGARES } from '../supabase/dados/cadastrosIniciais.js';
import { calendarioDe2027 } from '../supabase/dados/calendario2027.js';
import { listarMigracoes } from '../supabase/testes/banco.js';

const COLUNAS = [
  'titulo',
  'tipo',
  'quem_ve',
  'data',
  'hora_inicio',
  'hora_fim',
  'local',
  'descricao',
];

/** Tudo o que um Supabase novo precisa, em um texto só, para colar no SQL Editor. */
export async function montarInstalacao() {
  const migracoes = await Promise.all((await listarMigracoes()).map(comTitulo));
  return `-- Monta o banco inteiro em um projeto novo do Supabase, já com o calendário de 2027.
-- Cole tudo no SQL Editor e clique em Run, uma vez só. Gerado por "npm run banco". Não edite à mão.

do $$
begin
  if to_regclass('public.compromissos') is not null then
    raise exception 'Este banco já foi montado. Nada mudou.';
  end if;
end;
$$;

${migracoes.join('\n')}
-- Lugares e calendário de 2027

${inserir('enderecos', ['nome'], LUGARES)}

${inserir('compromissos', COLUNAS, calendarioDe2027())}
`;
}

async function comTitulo(nome) {
  const texto = await readFile(new URL(`../supabase/migrations/${nome}`, import.meta.url), 'utf8');
  // Um valor novo em uma lista só pode ser usado depois de gravado.
  const gravar = /add value/i.test(texto) ? '\ncommit;\n' : '';
  return `-- ${nome}\n\n${texto.replaceAll('\r\n', '\n').trim()}\n${gravar}`;
}

function inserir(tabela, colunas, linhas) {
  const valores = linhas.map(
    (linha) => `  (${colunas.map((coluna) => escrever(linha[coluna])).join(', ')})`,
  );
  return `insert into public.${tabela} (${colunas.join(', ')}) values\n${valores.join(',\n')};`;
}

function escrever(valor) {
  return valor === null ? 'null' : `'${valor.replaceAll("'", "''")}'`;
}

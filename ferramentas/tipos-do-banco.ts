import type { PGlite } from '@electric-sql/pglite';
import { format, resolveConfig } from 'prettier';

interface Coluna {
  tabela: string;
  visao: boolean;
  nome: string;
  tipo: string;
  enumerado: boolean;
  aceita_vazio: boolean;
  tem_padrao: boolean;
  automatica: boolean;
}

interface Ligacao {
  tabela: string;
  nome: string;
  colunas: string[];
  destino: string;
  colunas_do_destino: string[];
  um_para_um: boolean;
}

const TIPOS: Record<string, string> = {
  bool: 'boolean',
  int4: 'number',
  int8: 'number',
  date: 'string',
  text: 'string',
  time: 'string',
  timestamptz: 'string',
  uuid: 'string',
};

const COLUNAS = `
  select c.relname as tabela, c.relkind = 'v' as visao, a.attname as nome, t.typname as tipo,
    t.typtype = 'e' as enumerado, not a.attnotnull as aceita_vazio, a.atthasdef as tem_padrao,
    a.attidentity = 'a' as automatica
  from pg_class c
  join pg_attribute a on a.attrelid = c.oid and a.attnum > 0 and not a.attisdropped
  join pg_type t on t.oid = a.atttypid
  where c.relnamespace = 'public'::regnamespace and c.relkind in ('r', 'v')
  order by c.relname, a.attname`;

const LIGACOES = `
  select c.conrelid::regclass::text as tabela, c.conname as nome, c.confrelid::regclass::text as destino,
    array(select a.attname::text from unnest(c.conkey) with ordinality k(n, i)
      join pg_attribute a on a.attrelid = c.conrelid and a.attnum = k.n order by k.i) as colunas,
    array(select a.attname::text from unnest(c.confkey) with ordinality k(n, i)
      join pg_attribute a on a.attrelid = c.confrelid and a.attnum = k.n order by k.i) as colunas_do_destino,
    exists (select from pg_constraint u where u.conrelid = c.conrelid and u.contype in ('p', 'u')
      and u.conkey = c.conkey) as um_para_um
  from pg_constraint c
  join pg_class destino on destino.oid = c.confrelid
  where c.contype = 'f' and c.connamespace = 'public'::regnamespace
    and destino.relnamespace = 'public'::regnamespace
  order by 1, 2`;

const ENUMERADOS = `
  select t.typname as nome, array_agg(e.enumlabel::text order by e.enumsortorder) as valores
  from pg_type t join pg_enum e on e.enumtypid = t.oid
  where t.typnamespace = 'public'::regnamespace group by t.typname order by t.typname`;

const FUNCOES = `
  select p.proname as nome, t.typname as retorno, p.pronargs as argumentos
  from pg_proc p join pg_type t on t.oid = p.prorettype
  where p.pronamespace = 'public'::regnamespace and t.typname <> 'trigger'
    and has_function_privilege('authenticated', p.oid, 'execute')
  order by p.proname`;

function tipoDoTypeScript(nome: string, enumerado = false): string {
  if (enumerado) return `Database['public']['Enums']['${nome}']`;
  const tipo = TIPOS[nome];
  // Melhor parar do que gerar um tipo errado em silêncio.
  if (!tipo) throw new Error(`Falta dizer em TIPOS qual é o tipo do TypeScript para "${nome}".`);
  return tipo;
}

const objeto = (linhas: string[]) => (linhas.length ? `{ ${linhas.join('; ')} }` : '{}');

function descreverTabela(colunas: Coluna[], ligacoes: Ligacao[]): string {
  const campo = (coluna: Coluna, opcional: boolean) => {
    const tipo =
      coluna.automatica && opcional ? 'never' : tipoDoTypeScript(coluna.tipo, coluna.enumerado);
    const vazio = coluna.aceita_vazio ? ' | null' : '';
    return `${coluna.nome}${opcional ? '?' : ''}: ${tipo}${vazio}`;
  };
  const partes = [`Row: ${objeto(colunas.map((coluna) => campo(coluna, false)))}`];
  if (!colunas[0]?.visao) {
    const naInclusao = (c: Coluna) => c.aceita_vazio || c.tem_padrao || c.automatica;
    partes.push(
      `Insert: ${objeto(colunas.map((coluna) => campo(coluna, naInclusao(coluna))))}`,
      `Update: ${objeto(colunas.map((coluna) => campo(coluna, true)))}`,
    );
  }
  const relacoes = ligacoes.map(
    (l) => `{ foreignKeyName: '${l.nome}'; columns: ${JSON.stringify(l.colunas)};
      isOneToOne: ${l.um_para_um}; referencedRelation: '${l.destino}';
      referencedColumns: ${JSON.stringify(l.colunas_do_destino)} }`,
  );
  return objeto([...partes, `Relationships: [${relacoes.join(', ')}]`]);
}

/** Descreve o banco no formato que o cliente do Supabase espera. */
export async function gerarTipos(banco: PGlite, destino: string): Promise<string> {
  const colunas = (await banco.query<Coluna>(COLUNAS)).rows;
  const ligacoes = (await banco.query<Ligacao>(LIGACOES)).rows;
  const enumerados = (await banco.query<{ nome: string; valores: string[] }>(ENUMERADOS)).rows;
  const funcoes = (
    await banco.query<{ nome: string; retorno: string; argumentos: number }>(FUNCOES)
  ).rows;

  const comArgumentos = funcoes.find((funcao) => funcao.argumentos > 0);
  if (comArgumentos) {
    throw new Error(`Falta ensinar o gerador a descrever os argumentos de ${comArgumentos.nome}.`);
  }

  const descrever = (visao: boolean) => {
    const nomes = new Set(colunas.filter((c) => c.visao === visao).map((c) => c.tabela));
    return objeto(
      [...nomes].map((nome) => {
        const daTabela = colunas.filter((c) => c.tabela === nome);
        return `${nome}: ${descreverTabela(
          daTabela,
          ligacoes.filter((l) => l.tabela === nome),
        )}`;
      }),
    );
  };

  const codigo = `
    // Gerado a partir do banco por "npm run tipos". Não edite à mão.
    export interface Database {
      public: {
        Tables: ${descrever(false)};
        Views: ${descrever(true)};
        Functions: ${objeto(funcoes.map((f) => `${f.nome}: { Args: never; Returns: ${tipoDoTypeScript(f.retorno)} }`))};
        Enums: ${objeto(enumerados.map((e) => `${e.nome}: ${e.valores.map((v) => `'${v}'`).join(' | ')}`))};
        CompositeTypes: Record<never, never>;
      };
    }`;
  return format(codigo, { ...(await resolveConfig(destino)), filepath: destino });
}

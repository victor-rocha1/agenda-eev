import { format } from 'prettier';

/*
 * Escreve o documento do banco a partir do próprio banco. Assim ele nunca diz algo que o banco não
 * tem. Os textos vêm dos comentários gravados pelas migrações ("comment on").
 */

const COLUNAS = `
  select c.relname as tabela, a.attname as nome, format_type(a.atttypid, a.atttypmod) as tipo,
    a.attnotnull as obrigatoria, pg_get_expr(d.adbin, d.adrelid) as padrao,
    a.attidentity <> '' as automatica, col_description(c.oid, a.attnum) as descricao
  from pg_class c
  join pg_attribute a on a.attrelid = c.oid and a.attnum > 0 and not a.attisdropped
  left join pg_attrdef d on d.adrelid = c.oid and d.adnum = a.attnum
  where c.relnamespace = 'public'::regnamespace and c.relkind in ('r', 'v')
  order by c.relname, a.attnum`;

const TABELAS = `
  select relname as nome, relkind = 'v' as visao, relrowsecurity as protegida,
    obj_description(oid, 'pg_class') as descricao,
    case when relkind = 'v' then pg_get_viewdef(oid, true) end as consulta
  from pg_class where relnamespace = 'public'::regnamespace and relkind in ('r', 'v')
  order by relname`;

const REGRAS = `
  select conrelid::regclass::text as tabela, conname as nome, contype as tipo,
    pg_get_constraintdef(oid, true) as texto
  from pg_constraint
  where connamespace = 'public'::regnamespace and contype in ('p', 'f', 'u', 'c')
  order by 1, position(contype in 'pfuc'), conname`;

const INDICES = `
  select tablename as tabela, indexname as nome, indexdef as texto from pg_indexes
  where schemaname = 'public'
    and indexname not in (select conname from pg_constraint where contype in ('p', 'u'))
  order by 1, 2`;

const POLITICAS = `
  select tablename as tabela, policyname as nome, cmd as acao, array_to_string(roles, ', ') as quem,
    qual as leitura, with_check as gravacao
  from pg_policies where schemaname = 'public' order by 1, 2`;

/* "colunas" fica vazio quando a permissão vale para a tabela inteira. */
const PERMISSOES = `
  select table_name as tabela, grantee as quem, privilege_type as acao, null as colunas
  from information_schema.role_table_grants
  where table_schema = 'public' and grantee in ('anon', 'authenticated')
  union all
  select g.table_name, g.grantee, g.privilege_type, string_agg(g.column_name, ', ' order by g.column_name)
  from information_schema.column_privileges g
  where g.table_schema = 'public' and g.grantee in ('anon', 'authenticated')
    and not exists (select from information_schema.role_table_grants t
      where t.table_schema = 'public' and t.table_name = g.table_name
        and t.grantee = g.grantee and t.privilege_type = g.privilege_type)
  group by 1, 2, 3
  order by 1, 2, 3`;

const GATILHOS = `
  select t.tgrelid::regclass::text as tabela, t.tgname as nome, p.proname as funcao
  from pg_trigger t join pg_proc p on p.oid = t.tgfoid
  where not t.tgisinternal and p.pronamespace = 'public'::regnamespace order by 1, 2`;

const FUNCOES = `
  select p.proname as nome, pg_get_function_identity_arguments(p.oid) as argumentos,
    pg_get_function_result(p.oid) as retorno, p.prosecdef as como_dono,
    has_function_privilege('anon', p.oid, 'execute') as visitante,
    has_function_privilege('authenticated', p.oid, 'execute') as logado,
    obj_description(p.oid, 'pg_proc') as descricao
  from pg_proc p where p.pronamespace = 'public'::regnamespace order by p.proname`;

const VALORES = `
  select t.typname as nome, string_agg(e.enumlabel, ', ' order by e.enumsortorder) as valores
  from pg_type t join pg_enum e on e.enumtypid = t.oid
  where t.typnamespace = 'public'::regnamespace group by t.typname order by t.typname`;

const PESSOAS = { anon: 'Visitante', authenticated: 'Quem entrou', public: 'Todos' };
const ACOES = { SELECT: 'ler', INSERT: 'criar', UPDATE: 'alterar', DELETE: 'excluir', ALL: 'tudo' };
const REGRA = { p: 'Chave primária', f: 'Ligação', u: 'Não repete', c: 'Conferência' };

const codigo = (texto) =>
  texto ? `\`${texto.replace(/\s+/g, ' ').trim().replaceAll('|', '\\|')}\`` : '';
const tabelaDe = (titulos, linhas) =>
  [titulos, titulos.map(() => '---'), ...linhas].map((l) => `| ${l.join(' | ')} |`).join('\n');

export async function descreverBanco(banco, migracoes) {
  const ler = async (sql) => (await banco.query(sql)).rows;
  const colunas = await ler(COLUNAS);
  const regras = await ler(REGRAS);
  const indices = await ler(INDICES);
  const politicas = await ler(POLITICAS);
  const permissoes = await ler(PERMISSOES);
  const gatilhos = await ler(GATILHOS);

  const partes = (await ler(TABELAS)).map(({ nome, visao, protegida, descricao, consulta }) => {
    const da = (lista) => lista.filter(({ tabela }) => tabela === nome);
    const bloco = (titulo, titulos, linhas) =>
      linhas.length > 0 && `**${titulo}**\n\n${tabelaDe(titulos, linhas)}`;
    return [
      `### ${nome}${visao ? ' (visão)' : ''}`,
      descricao,
      bloco(
        'Colunas',
        ['Coluna', 'Tipo', 'Obrigatória', 'Padrão', 'Para que serve'],
        da(colunas).map((c) => [
          codigo(c.nome),
          c.tipo,
          visao ? '' : c.obrigatoria ? 'Sim' : 'Não',
          c.automatica ? 'Numeração automática' : codigo(c.padrao),
          c.descricao ?? '',
        ]),
      ),
      bloco(
        'Chaves e regras',
        ['O que é', 'Nome', 'Regra'],
        da(regras).map((r) => [REGRA[r.tipo], codigo(r.nome), codigo(r.texto)]),
      ),
      bloco(
        'Índices',
        ['Nome', 'Definição'],
        da(indices).map((i) => [codigo(i.nome), codigo(i.texto)]),
      ),
      bloco(
        'O que cada um pode tentar',
        ['Quem', 'Ação', 'Só nestas colunas'],
        da(permissoes).map((p) => [PESSOAS[p.quem], ACOES[p.acao] ?? p.acao, codigo(p.colunas)]),
      ),
      bloco(
        'Em quais linhas vale',
        ['Regra', 'Quem', 'Ação', 'Condição para ler', 'Condição para gravar'],
        da(politicas).map((p) => [
          p.nome,
          PESSOAS[p.quem],
          ACOES[p.acao],
          codigo(p.leitura),
          codigo(p.gravacao),
        ]),
      ),
      !visao && !protegida && '**Atenção:** esta tabela está sem proteção por linha.',
      protegida &&
        da(politicas).length === 0 &&
        'A proteção por linha está ligada e não há nenhuma regra: o site não lê nem altera.',
      bloco(
        'Gatilhos',
        ['Nome', 'Função'],
        da(gatilhos).map((g) => [codigo(g.nome), codigo(g.funcao)]),
      ),
      consulta && `**Consulta**\n\n\`\`\`sql\n${consulta.trim()}\n\`\`\``,
    ]
      .filter(Boolean)
      .join('\n\n');
  });

  const funcoes = (await ler(FUNCOES)).map((f) => [
    codigo(`${f.nome}(${f.argumentos})`),
    codigo(f.retorno),
    f.visitante ? 'Todos' : f.logado ? 'Quem entrou' : 'Só o banco',
    f.como_dono ? 'Do dono do banco' : 'De quem chama',
    f.descricao ?? '',
  ]);
  const valores = (await ler(VALORES)).map((v) => [codigo(v.nome), v.valores]);

  const texto = [
    '# Banco de dados',
    'Gerado a partir do próprio banco por `npm run banco`. Não edite à mão: um teste falha quando este documento fica diferente do banco.',
    '## Tabelas e visões',
    ...partes,
    '## Funções',
    tabelaDe(
      ['Função', 'Devolve', 'Quem pode chamar', 'Com a permissão', 'Para que serve'],
      funcoes,
    ),
    '## Listas de valores',
    tabelaDe(['Nome', 'Valores'], valores),
    '## Migrações',
    'Rodam nesta ordem, em um banco vazio.',
    migracoes.map((nome, i) => `${i + 1}. \`${nome}\``).join('\n'),
  ].join('\n\n');
  return format(texto, { parser: 'markdown' });
}

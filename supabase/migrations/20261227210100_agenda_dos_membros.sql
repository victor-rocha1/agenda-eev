-- Intercessão e Reunião deixam de aparecer para o visitante. Só vê quem a Liderança marcou.
-- Entrar com o Google não basta: Membro vira um papel guardado, como Músico e Liderança.

/* Membro passa a ser o papel eev01 */

alter table public.usuarios_papeis drop constraint if exists todos_sao_membros;

insert into public.papeis (codigo, nome, explicacao, ordem) values
  ('eev01', 'Papel novo', 'Vê os compromissos internos, como Intercessão e Reunião.', 1)
  on conflict (codigo) do nothing;
insert into public.permissoes (papel, funcionalidade)
  select 'eev01', funcionalidade from public.permissoes where papel = 'membro'
  on conflict do nothing;
delete from public.papeis where codigo = 'membro';
update public.papeis set nome = 'Membro' where codigo = 'eev01';

comment on table public.usuarios_papeis is
  'Os papéis de cada pessoa. Quem não tem nenhum vê o mesmo que o visitante. Só muda por mudar_papeis ou no painel do banco.';
comment on column public.papeis.codigo is
  'Usado só pelo sistema: eev01 é Membro, eev02 é Músico e eevadm é Liderança.';

/* A permissão de ver os compromissos internos */

with nova as (
  insert into public.funcionalidades (codigo, nome, explicacao, ordem) values
    ('ver_internos', 'Ver compromissos dos membros', 'Como Intercessão e Reunião.', 0)
    on conflict (codigo) do nothing
    returning codigo
)
insert into public.permissoes (papel, funcionalidade)
  select p.papel, nova.codigo from nova, (values ('eev01'), ('eev02'), ('eevadm')) as p (papel);

create or replace function public.permissoes_de(p_usuario uuid) returns setof text
language sql stable security definer set search_path = '' as $$
  select distinct p.funcionalidade
  from public.usuarios_papeis up
  join public.permissoes p on p.papel = up.papel
  where up.usuario_id = p_usuario;
$$;

create or replace function public.meu_acesso() returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'id', u.id,
    'nome', u.nome,
    'email', u.email,
    'acessos', coalesce(
      (
        select jsonb_agg(p.nome order by p.ordem)
        from public.usuarios_papeis up join public.papeis p on p.codigo = up.papel
        where up.usuario_id = u.id
      ),
      '[]'
    ),
    'permissoes', coalesce(
      (select jsonb_agg(f order by f) from public.permissoes_de(u.id) as f),
      '[]'
    )
  )
  from public.usuarios u
  where u.id = auth.uid();
$$;

/* A agenda */

-- A visão pergunta pela permissão de quem lê. Para o visitante a resposta é sempre não.
grant execute on function public.pode(text) to anon;

create or replace view public.agenda_publica with (security_barrier = true) as
  select c.id, c.titulo, c.tipo, t.nome as nome_da_tag, t.cor as cor_da_tag, c.data, c.hora_inicio,
    c.hora_fim, c.local, e.endereco, c.descricao, c.status, c.motivo_cancelamento
  from public.compromissos c
  join public.tags t on t.codigo = c.tipo
  left join public.enderecos e on e.nome = c.local
  where coalesce(t.quem_ve, c.quem_ve) = 'todos'
    or (coalesce(t.quem_ve, c.quem_ve) = 'membros' and (select public.pode('ver_internos')));
comment on view public.agenda_publica is
  'O que aparece na agenda. Todo mundo recebe o que é para todos, e quem pode ver_internos recebe também o que é dos membros. Nunca inclua exige_preparo.';

update public.tags set quem_ve = 'membros' where codigo = 'intercessao' and quem_ve = 'todos';
update public.compromissos set quem_ve = 'membros' where tipo = 'reuniao' and quem_ve = 'todos';

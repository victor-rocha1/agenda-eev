-- Uma pessoa pode ter mais de um papel, como Liderança e Músico, e pode tudo o que eles podem.
-- Membro não é guardado: todo mundo que entrou é, e o que Membro pode vale para todos.

create table public.usuarios_papeis (
  usuario_id uuid not null references public.usuarios (id) on delete cascade,
  papel text not null references public.papeis (codigo) constraint todos_sao_membros check (papel <> 'membro'),
  primary key (usuario_id, papel)
);
comment on table public.usuarios_papeis is
  'Os papéis de cada pessoa. Quem não tem nenhum é Membro. Só muda por mudar_papeis ou no painel do banco.';
comment on column public.usuarios_papeis.usuario_id is 'A pessoa. Se ela sair, os papéis saem junto.';
comment on column public.usuarios_papeis.papel is 'Um dos papéis dela.';
comment on column public.papeis.codigo is
  'Usado só pelo sistema. membro é todo mundo que entrou, e por isso não aparece em usuarios_papeis.';

insert into public.usuarios_papeis (usuario_id, papel)
  select id, papel from public.usuarios where papel is not null;

drop trigger proteger_ultimo_admin on public.usuarios;
drop function public.mudar_papel(uuid, text);
alter table public.usuarios drop column papel;

/* Permissões */

create function public.permissoes_de(p_usuario uuid) returns setof text
language sql stable security definer set search_path = '' as $$
  select distinct p.funcionalidade
  from public.usuarios u
  join public.permissoes p
    on p.papel = 'membro'
    or p.papel in (select papel from public.usuarios_papeis where usuario_id = u.id)
  where u.id = p_usuario;
$$;
comment on function public.permissoes_de(uuid) is
  'Tudo o que uma pessoa pode, somando os papéis dela. Só para as outras funções.';

create or replace function public.pode(p_funcionalidade text) returns boolean
language sql stable security definer set search_path = '' as $$
  select p_funcionalidade in (select public.permissoes_de(auth.uid()));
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
      (select jsonb_build_array(nome) from public.papeis where codigo = 'membro')
    ),
    'permissoes', coalesce(
      (select jsonb_agg(f order by f) from public.permissoes_de(u.id) as f),
      '[]'
    )
  )
  from public.usuarios u
  where u.id = auth.uid();
$$;
comment on function public.meu_acesso() is 'Quem chama: nome, e-mail, nomes dos acessos e permissões.';

create or replace function public.listar_musicos() returns table (id uuid, nome text)
language sql stable security definer set search_path = '' as $$
  select u.id, u.nome from public.usuarios u
  where public.pode('ver_musica') and 'ver_musica' in (select public.permissoes_de(u.id))
  order by u.nome;
$$;

/* Mudar os papéis */

create or replace function public.proteger_ultimo_admin() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if old.papel = 'eevadm' and (tg_op = 'DELETE' or new is distinct from old) then
    -- Uma mudança por vez. Sem isso, duas pessoas saindo juntas deixariam o sistema sem ninguém.
    perform pg_advisory_xact_lock(hashtext('proteger_ultimo_admin'));
    if not exists (
      select from public.usuarios_papeis where papel = 'eevadm' and usuario_id <> old.usuario_id
    ) then
      raise exception 'A última pessoa da liderança não pode perder o acesso nem ser apagada.'
        using errcode = 'P0001', hint = 'ultimo_admin';
    end if;
  end if;
  return case when tg_op = 'DELETE' then old else new end;
end;
$$;
-- Apagar a pessoa também passa por aqui, porque os papéis dela saem junto.
create trigger proteger_ultimo_admin before update or delete on public.usuarios_papeis
  for each row execute function public.proteger_ultimo_admin();

-- "p_papeis" é a lista inteira. O que não vier deixa de valer, e a lista vazia deixa só Membro.
create function public.mudar_papeis(p_usuario uuid, p_papeis text[]) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.pode('gerenciar_acessos') then
    raise exception 'Você não pode mudar acessos.' using errcode = '42501';
  end if;
  if not exists (select from public.usuarios where id = p_usuario) then
    raise exception 'Pessoa não encontrada.' using errcode = 'P0002';
  end if;
  delete from public.usuarios_papeis where usuario_id = p_usuario and papel <> all (p_papeis);
  insert into public.usuarios_papeis (usuario_id, papel)
    select p_usuario, unnest(p_papeis)
    on conflict do nothing;
end;
$$;
comment on function public.mudar_papeis(uuid, text[]) is
  'Troca os papéis de uma pessoa. Só para quem gerencia acessos.';

/* Quem pode o quê */

revoke all on table public.usuarios_papeis from public, anon, authenticated;
revoke all on function public.permissoes_de(uuid), public.mudar_papeis(uuid, text[])
  from public, anon, authenticated;
grant select on table public.usuarios_papeis to authenticated;
grant execute on function public.mudar_papeis(uuid, text[]) to authenticated;

alter table public.usuarios_papeis enable row level security;
create policy "Lê os próprios papéis, ou todos se gerencia acessos" on public.usuarios_papeis
  for select to authenticated
  using (usuario_id = (select auth.uid()) or (select public.pode('gerenciar_acessos')));

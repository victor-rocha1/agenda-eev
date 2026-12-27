-- Endereços salvos, para escolher no cadastro em vez de digitar de novo.
-- O compromisso continua guardando só o nome do lugar. Quando ele é igual ao de um endereço salvo, a
-- agenda mostra o endereço junto.

create table public.enderecos (
  id uuid primary key default gen_random_uuid(),
  nome text not null constraint nome_preenchido check (btrim(nome) <> ''),
  endereco text constraint endereco_preenchido check (btrim(endereco) <> '')
);
create unique index enderecos_nome_unico on public.enderecos (lower(btrim(nome)));
comment on table public.enderecos is 'Lugares que aparecem para escolher no cadastro de compromissos.';
comment on column public.enderecos.id is 'Identificação do endereço.';
comment on column public.enderecos.nome is 'Nome do lugar, igual ao que fica em compromissos.local.';
comment on column public.enderecos.endereco is 'Rua, número e bairro. Vazio: ainda não preenchido.';

create function public.trocar_nome_do_local() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  update public.compromissos set local = new.nome where local = old.nome;
  return null;
end;
$$;
comment on function public.trocar_nome_do_local() is
  'Quando o nome de um lugar muda, os compromissos marcados nele acompanham.';
create trigger trocar_nome_do_local after update of nome on public.enderecos
  for each row when (old.nome <> new.nome) execute function public.trocar_nome_do_local();

revoke all on table public.enderecos from public, anon, authenticated;
revoke all on function public.trocar_nome_do_local() from public, anon, authenticated;
grant select, insert, update, delete on table public.enderecos to authenticated;
alter table public.enderecos enable row level security;

-- Pode ter a casa de alguém, então a lista não é para todos os membros.
create policy "Quem trabalha com a agenda lê" on public.enderecos
  for select to authenticated
  using (
    (select public.pode('ver_musica'))
    or (select public.pode('cadastrar_compromissos'))
    or (select public.pode('gerenciar_cadastros'))
  );
create policy "Quem gerencia cadastros cria" on public.enderecos
  for insert to authenticated with check ((select public.pode('gerenciar_cadastros')));
create policy "Quem gerencia cadastros altera" on public.enderecos
  for update to authenticated using ((select public.pode('gerenciar_cadastros')))
  with check ((select public.pode('gerenciar_cadastros')));
create policy "Quem gerencia cadastros exclui" on public.enderecos
  for delete to authenticated using ((select public.pode('gerenciar_cadastros')));

create view public.agenda_publica with (security_barrier = true) as
  select c.id, c.titulo, c.tipo, t.nome as nome_da_tag, t.cor as cor_da_tag, c.data, c.hora_inicio,
    c.hora_fim, c.local, e.endereco, c.descricao, c.status, c.motivo_cancelamento
  from public.compromissos c
  join public.tags t on t.codigo = c.tipo
  left join public.enderecos e on e.nome = c.local
  where coalesce(t.quem_ve, c.quem_ve) = 'todos';
comment on view public.agenda_publica is
  'Única leitura de compromissos do público. Nunca inclua exige_preparo nem compromissos internos.';
revoke all on public.agenda_publica from public, anon, authenticated;
grant select on public.agenda_publica to anon, authenticated;

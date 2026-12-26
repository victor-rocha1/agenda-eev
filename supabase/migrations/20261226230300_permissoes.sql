-- HT03: quem pode o quê.
-- anon é o visitante. authenticated é qualquer pessoa logada, e o papel dela decide o resto.

create function public.eh_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select from public.usuarios where id = auth.uid() and papel = 'eevadm');
$$;

-- O admin abre tudo, inclusive a Música.
create function public.eh_musico() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select from public.usuarios where id = auth.uid() and papel in ('eev02', 'eevadm'));
$$;

-- Lê com a permissão do dono, porque o público não tem acesso à tabela compromissos.
create view public.agenda_publica with (security_barrier = true) as
  select id, titulo, tipo, data, hora_inicio, hora_fim, local, descricao, status, motivo_cancelamento
  from public.compromissos
  where tipo in ('missa', 'noite_louvor', 'missao')
    or (tipo = 'reuniao' and participantes = 'todos');

comment on view public.agenda_publica is
  'Única leitura do público. Nunca inclua exige_preparo nem compromissos internos.';

-- O Supabase libera tudo para anon e authenticated ao criar uma tabela, visão ou função.
-- Aqui tudo é fechado, e só o necessário volta a abrir.
revoke all on all tables in schema public from anon, authenticated;
revoke all on all sequences in schema public from anon, authenticated;
revoke all on all functions in schema public from public, anon, authenticated;

grant select on public.agenda_publica to anon, authenticated;
grant select, update (nome) on public.usuarios to authenticated;
grant select, insert, update, delete
  on public.compromissos, public.escala, public.repertorios, public.blocos, public.musicas
  to authenticated;
grant execute on function public.eh_admin(), public.eh_musico() to authenticated;

alter table public.usuarios enable row level security;
alter table public.compromissos enable row level security;
alter table public.escala enable row level security;
alter table public.repertorios enable row level security;
alter table public.blocos enable row level security;
alter table public.musicas enable row level security;
-- Sem nenhuma regra de acesso: o site não lê nem altera o histórico.
alter table public.registros enable row level security;

create policy "Cada pessoa lê a própria linha" on public.usuarios
  for select to authenticated using (id = (select auth.uid()));
create policy "Cada pessoa altera a própria linha" on public.usuarios
  for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));

create policy "Música lê, menos reunião da administração" on public.compromissos
  for select to authenticated
  using (
    (select public.eh_admin())
    or ((select public.eh_musico()) and participantes is distinct from 'administracao')
  );
create policy "Admin cria" on public.compromissos
  for insert to authenticated with check ((select public.eh_admin()));
create policy "Admin altera" on public.compromissos
  for update to authenticated
  using ((select public.eh_admin())) with check ((select public.eh_admin()));
create policy "Admin exclui" on public.compromissos
  for delete to authenticated using ((select public.eh_admin()));

-- Escala e repertório só existem em Missa, Noite de Louvor e Missão. Se o tipo mudar para outro,
-- ficam guardados e escondidos até o tipo voltar.
create policy "Música lê e altera" on public.escala
  for all to authenticated
  using (
    (select public.eh_musico())
    and exists (
      select from public.compromissos c
      where c.id = compromisso_id and c.tipo in ('missa', 'noite_louvor', 'missao')
    )
  );
create policy "Música lê e altera" on public.repertorios
  for all to authenticated
  using (
    (select public.eh_musico())
    and exists (
      select from public.compromissos c
      where c.id = compromisso_id and c.tipo in ('missa', 'noite_louvor', 'missao')
    )
  );
-- Blocos e músicas seguem a regra do repertório a que pertencem.
create policy "Música lê e altera" on public.blocos
  for all to authenticated
  using (exists (select from public.repertorios r where r.compromisso_id = blocos.compromisso_id));
create policy "Música lê e altera" on public.musicas
  for all to authenticated
  using (exists (select from public.blocos b where b.id = bloco_id));

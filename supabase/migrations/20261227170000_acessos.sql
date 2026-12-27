-- Acessos pelo banco: papeis diz quais existem, e permissoes diz o que cada um pode fazer.
-- Todas as regras passam a perguntar pode('permissão'), no lugar de eh_admin e eh_musico.

-- Saem antes, porque usam as funções e a coluna que mudam.
drop policy "Música lê, menos reunião da administração" on public.compromissos;
drop policy "Admin cria" on public.compromissos;
drop policy "Admin altera" on public.compromissos;
drop policy "Admin exclui" on public.compromissos;
drop policy "Música lê e altera" on public.escala;
drop policy "Música lê e altera" on public.repertorios;
drop policy "Música lê e altera" on public.blocos;
drop policy "Música lê e altera" on public.musicas;
drop policy "Cada pessoa lê a própria linha" on public.usuarios;
drop trigger proteger_ultimo_admin on public.usuarios;

create table public.papeis (
  codigo text primary key,
  nome text not null unique constraint nome_preenchido check (btrim(nome) <> ''),
  explicacao text not null,
  ordem int not null
);
comment on table public.papeis is 'Os acessos que uma pessoa pode ter.';
comment on column public.papeis.codigo is 'Usado só pelo sistema. membro é quem tem o papel vazio em usuarios.';
comment on column public.papeis.nome is 'Nome que aparece na tela.';
comment on column public.papeis.explicacao is 'Frase que ajuda a escolher o acesso.';
comment on column public.papeis.ordem is 'Posição na tela.';

insert into public.papeis (codigo, nome, explicacao, ordem) values
  ('membro', 'Membro', 'Vê só a agenda pública.', 1),
  ('eev02', 'Músico', 'Vê a Música e monta a escala e o repertório.', 2),
  ('eevadm', 'Liderança', 'Faz tudo: cadastra compromissos e muda os acessos.', 3);

create table public.funcionalidades (
  codigo text primary key,
  nome text not null unique,
  explicacao text not null,
  ordem int not null
);
comment on table public.funcionalidades is
  'O que dá para permitir. Só muda junto com o código, porque cada linha é uma parte do site.';
comment on column public.funcionalidades.codigo is 'O nome usado em pode().';
comment on column public.funcionalidades.nome is 'Nome que aparece na tela.';
comment on column public.funcionalidades.explicacao is 'O que a permissão libera.';
comment on column public.funcionalidades.ordem is 'Posição na tela.';

insert into public.funcionalidades (codigo, nome, explicacao, ordem) values
  ('ver_musica', 'Ver a Música', 'Lista, escala e repertório dos compromissos.', 1),
  ('montar_musica', 'Montar escala e repertório', 'Colocar nomes, músicas e links.', 2),
  ('cadastrar_compromissos', 'Cadastrar e editar compromissos', 'Criar, mudar, cancelar e excluir.', 3),
  ('gerenciar_cadastros', 'Gerenciar tags, endereços e modelos', 'O que aparece para escolher no cadastro.', 4),
  ('mudar_textos', 'Mudar os textos do site', 'Títulos e avisos das telas.', 5),
  ('gerenciar_acessos', 'Gerenciar acessos', 'Mudar o acesso das pessoas e esta tabela.', 6);

create table public.permissoes (
  papel text not null references public.papeis (codigo) on delete cascade,
  funcionalidade text not null references public.funcionalidades (codigo) on delete cascade,
  primary key (papel, funcionalidade)
);
comment on table public.permissoes is 'O que cada acesso pode fazer. Se a linha existe, pode.';
comment on column public.permissoes.papel is 'Quem pode.';
comment on column public.permissoes.funcionalidade is 'O que pode.';

-- Começa igual ao que já valia.
insert into public.permissoes (papel, funcionalidade)
select 'eevadm', codigo from public.funcionalidades
union all values ('eev02', 'ver_musica'), ('eev02', 'montar_musica');

-- O papel deixa de ser lista fixa. Vazio continua sendo Membro.
alter table public.usuarios alter column papel type text using papel::text;
alter table public.usuarios
  add constraint usuarios_papel_fkey foreign key (papel) references public.papeis (codigo),
  add constraint membro_e_vazio check (papel <> 'membro');
comment on column public.usuarios.papel is 'Vazio é Membro. Só muda por mudar_papel ou no painel do banco.';
drop type public.papel_de_usuario;

create function public.pode(p_funcionalidade text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select from public.usuarios u
    join public.permissoes p on p.papel = coalesce(u.papel, 'membro')
    where u.id = auth.uid() and p.funcionalidade = p_funcionalidade
  );
$$;
comment on function public.pode(text) is 'Diz se quem chama tem a permissão. Todas as regras usam esta função.';

/* Proteções */

create or replace function public.proteger_ultimo_admin() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if old.papel = 'eevadm' and (tg_op = 'DELETE' or new.papel is distinct from 'eevadm') then
    -- Uma mudança por vez. Sem isso, duas pessoas saindo juntas deixariam o sistema sem ninguém.
    perform pg_advisory_xact_lock(hashtext('proteger_ultimo_admin'));
    if not exists (select from public.usuarios where papel = 'eevadm' and id <> old.id) then
      raise exception 'A última pessoa da liderança não pode perder o acesso nem ser apagada.'
        using errcode = 'P0001', hint = 'ultimo_admin';
    end if;
  end if;
  return case when tg_op = 'DELETE' then old else new end;
end;
$$;
comment on function public.proteger_ultimo_admin() is 'Impede que o sistema fique sem ninguém na liderança.';
create trigger proteger_ultimo_admin before update of papel or delete on public.usuarios
  for each row execute function public.proteger_ultimo_admin();

-- Junto com a proteção acima, garante que sempre há alguém que cuida dos acessos.
create function public.proteger_acesso_da_lideranca() returns trigger
language plpgsql set search_path = '' as $$
begin
  if old.papel = 'eevadm' and old.funcionalidade = 'gerenciar_acessos' then
    raise exception 'A liderança sempre gerencia os acessos.'
      using errcode = 'P0001', hint = 'lideranca_gerencia_acessos';
  end if;
  return case when tg_op = 'DELETE' then old else new end;
end;
$$;
comment on function public.proteger_acesso_da_lideranca() is 'Impede tirar da liderança a permissão de gerenciar acessos.';
create trigger proteger_acesso_da_lideranca before update or delete on public.permissoes
  for each row execute function public.proteger_acesso_da_lideranca();

/* Funções do site */

create function public.meu_acesso() returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'id', u.id,
    'nome', u.nome,
    'email', u.email,
    'papel', p.codigo,
    'nome_do_papel', p.nome,
    'permissoes', coalesce(
      (select jsonb_agg(funcionalidade order by funcionalidade) from public.permissoes where papel = p.codigo),
      '[]'
    )
  )
  from public.usuarios u
  join public.papeis p on p.codigo = coalesce(u.papel, 'membro')
  where u.id = auth.uid();
$$;
comment on function public.meu_acesso() is 'Quem chama: nome, e-mail, acesso e permissões.';

create function public.mudar_papel(p_usuario uuid, p_papel text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.pode('gerenciar_acessos') then
    raise exception 'Você não pode mudar acessos.' using errcode = '42501';
  end if;
  update public.usuarios set papel = nullif(p_papel, 'membro') where id = p_usuario;
  if not found then
    raise exception 'Pessoa não encontrada.' using errcode = 'P0002';
  end if;
end;
$$;
comment on function public.mudar_papel(uuid, text) is 'Muda o acesso de uma pessoa. Só para quem gerencia acessos.';

-- "p_permissoes" é a tabela inteira: [{"papel", "funcionalidade"}]. O que não vier deixa de valer.
create function public.salvar_permissoes(p_permissoes jsonb) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.pode('gerenciar_acessos') then
    raise exception 'Você não pode mudar permissões.' using errcode = '42501';
  end if;
  delete from public.permissoes p where not exists (
    select from jsonb_to_recordset(p_permissoes) as nova (papel text, funcionalidade text)
    where nova.papel = p.papel and nova.funcionalidade = p.funcionalidade
  );
  insert into public.permissoes (papel, funcionalidade)
    select papel, funcionalidade
    from jsonb_to_recordset(p_permissoes) as nova (papel text, funcionalidade text)
    on conflict do nothing;
  -- Quem monta a escala também precisa ver a Música.
  insert into public.permissoes (papel, funcionalidade)
    select papel, 'ver_musica' from public.permissoes where funcionalidade = 'montar_musica'
    on conflict do nothing;
end;
$$;
comment on function public.salvar_permissoes(jsonb) is
  'Troca a tabela inteira de permissões, ou nada. Só para quem gerencia acessos.';

create or replace function public.listar_musicos() returns table (id uuid, nome text)
language sql stable security definer set search_path = '' as $$
  select u.id, u.nome from public.usuarios u
  join public.permissoes p on p.papel = coalesce(u.papel, 'membro') and p.funcionalidade = 'ver_musica'
  where public.pode('ver_musica')
  order by u.nome;
$$;

-- Igual à anterior, agora com pode().
create or replace function public.salvar_musica(p_compromisso uuid, p_versao int, p_dados jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_tipo public.tipo_de_compromisso;
  v_atual public.repertorios;
  v_versao int;
  v_bloco record;
  v_bloco_id uuid;
begin
  if not public.pode('montar_musica') then
    raise exception 'Você não pode mudar escala e repertório.' using errcode = '42501';
  end if;

  -- A trava faz duas pessoas salvarem uma depois da outra, mesmo na primeira vez.
  select tipo into v_tipo from public.compromissos where id = p_compromisso for update;
  if not found then
    raise exception 'Compromisso não encontrado.' using errcode = 'P0002';
  end if;
  if v_tipo not in ('missa', 'noite_louvor', 'missao') then
    raise exception 'Este tipo de compromisso não tem escala nem repertório.' using errcode = '22023';
  end if;

  select * into v_atual from public.repertorios where compromisso_id = p_compromisso;
  if coalesce(v_atual.versao, 0) is distinct from p_versao then
    return jsonb_build_object(
      'salvo', false,
      'versao', coalesce(v_atual.versao, 0),
      'salvo_por', (select nome from public.usuarios where id = v_atual.atualizado_por),
      'salvo_em', v_atual.atualizado_em
    );
  end if;

  v_versao := p_versao + 1;
  insert into public.repertorios
    (compromisso_id, modelo, link_cifra, versao, atualizado_por, atualizado_em)
  values (
    p_compromisso,
    (p_dados ->> 'modelo')::public.modelo_de_repertorio,
    p_dados ->> 'link_cifra',
    v_versao,
    auth.uid(),
    now()
  )
  on conflict (compromisso_id) do update set
    modelo = excluded.modelo,
    link_cifra = excluded.link_cifra,
    versao = excluded.versao,
    atualizado_por = excluded.atualizado_por,
    atualizado_em = excluded.atualizado_em;

  delete from public.escala where compromisso_id = p_compromisso;
  insert into public.escala (compromisso_id, usuario_id, nome, ordem)
  -- Se a conta foi excluída enquanto a tela estava aberta, fica só o nome.
  select p_compromisso, u.id, item.valor ->> 'nome', item.ordem
  from jsonb_array_elements(p_dados -> 'escala') with ordinality as item (valor, ordem)
  left join public.usuarios u on u.id = (item.valor ->> 'usuario_id')::uuid;

  -- As músicas saem junto com os blocos.
  delete from public.blocos where compromisso_id = p_compromisso;
  for v_bloco in
    select item.valor, item.ordem
    from jsonb_array_elements(p_dados -> 'blocos') with ordinality as item (valor, ordem)
  loop
    insert into public.blocos (compromisso_id, nome, ordem, extra, pulado)
    values (
      p_compromisso,
      v_bloco.valor ->> 'nome',
      v_bloco.ordem,
      (v_bloco.valor ->> 'extra')::boolean,
      (v_bloco.valor ->> 'pulado')::boolean
    )
    returning id into v_bloco_id;

    insert into public.musicas (bloco_id, nome, link, ordem)
    select v_bloco_id, item.valor ->> 'nome', item.valor ->> 'link', item.ordem
    from jsonb_array_elements(v_bloco.valor -> 'musicas') with ordinality as item (valor, ordem);
  end loop;

  return jsonb_build_object('salvo', true, 'versao', v_versao);
end;
$$;

/* Quem pode o quê */

drop function public.eh_admin(), public.eh_musico();

revoke all on table public.papeis, public.funcionalidades, public.permissoes from public, anon, authenticated;
revoke all on function
  public.pode(text), public.meu_acesso(), public.mudar_papel(uuid, text), public.salvar_permissoes(jsonb),
  public.proteger_acesso_da_lideranca()
  from public, anon, authenticated;
grant select on table public.papeis, public.funcionalidades, public.permissoes to authenticated;
grant execute on function
  public.pode(text), public.meu_acesso(), public.mudar_papel(uuid, text), public.salvar_permissoes(jsonb)
  to authenticated;
-- A Música só grava por salvar_musica, então ninguém precisa escrever direto nestas tabelas.
revoke insert, update, delete on public.escala, public.repertorios, public.blocos, public.musicas
  from authenticated;

alter table public.papeis enable row level security;
alter table public.funcionalidades enable row level security;
alter table public.permissoes enable row level security;

create policy "Quem entrou lê" on public.papeis for select to authenticated using (true);
create policy "Quem entrou lê" on public.funcionalidades for select to authenticated using (true);
create policy "Quem entrou lê" on public.permissoes for select to authenticated using (true);

create policy "Lê a própria linha, ou todas se gerencia acessos" on public.usuarios
  for select to authenticated
  using (id = (select auth.uid()) or (select public.pode('gerenciar_acessos')));

create policy "Quem vê a Música lê, menos reunião da liderança" on public.compromissos
  for select to authenticated
  using (
    (select public.pode('cadastrar_compromissos'))
    or ((select public.pode('ver_musica')) and participantes is distinct from 'administracao')
  );
create policy "Quem cadastra cria" on public.compromissos
  for insert to authenticated with check ((select public.pode('cadastrar_compromissos')));
create policy "Quem cadastra altera" on public.compromissos
  for update to authenticated
  using ((select public.pode('cadastrar_compromissos')))
  with check ((select public.pode('cadastrar_compromissos')));
create policy "Quem cadastra exclui" on public.compromissos
  for delete to authenticated using ((select public.pode('cadastrar_compromissos')));

-- Escala e repertório só existem em Missa, Noite de Louvor e Missão. Se o tipo mudar para outro,
-- ficam guardados e escondidos até o tipo voltar.
create policy "Quem vê a Música lê" on public.escala
  for select to authenticated
  using (
    (select public.pode('ver_musica'))
    and exists (
      select from public.compromissos c
      where c.id = compromisso_id and c.tipo in ('missa', 'noite_louvor', 'missao')
    )
  );
create policy "Quem vê a Música lê" on public.repertorios
  for select to authenticated
  using (
    (select public.pode('ver_musica'))
    and exists (
      select from public.compromissos c
      where c.id = compromisso_id and c.tipo in ('missa', 'noite_louvor', 'missao')
    )
  );
-- Blocos e músicas seguem a regra do repertório a que pertencem.
create policy "Quem vê a Música lê" on public.blocos
  for select to authenticated
  using (exists (select from public.repertorios r where r.compromisso_id = blocos.compromisso_id));
create policy "Quem vê a Música lê" on public.musicas
  for select to authenticated
  using (exists (select from public.blocos b where b.id = bloco_id));

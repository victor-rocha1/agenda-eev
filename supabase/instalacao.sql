-- Monta o banco inteiro em um projeto novo do Supabase, já com o calendário de 2027.
-- Cole tudo no SQL Editor e clique em Run, uma vez só. Gerado por "npm run banco". Não edite à mão.

do $$
begin
  if to_regclass('public.compromissos') is not null then
    raise exception 'Este banco já foi montado. Nada mudou.';
  end if;
end;
$$;

-- 20261226230000_tabelas.sql

-- HT02: tipos, tabelas e ligações.
-- Regras completas em docs/requisitos/01-requisitos-e-banco.md.

create type public.papel_de_usuario as enum ('eev02', 'eevadm');
create type public.tipo_de_compromisso as enum ('missa', 'noite_louvor', 'missao', 'ensaio', 'reuniao');
create type public.participantes_da_reuniao as enum ('todos', 'musica', 'administracao');
create type public.status_do_compromisso as enum ('ativo', 'cancelado');
create type public.modelo_de_repertorio as enum ('missa', 'noite_louvor');

create table public.usuarios (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null unique,
  nome text not null constraint nome_preenchido check (btrim(nome) <> ''),
  papel public.papel_de_usuario,
  criado_em timestamptz not null default now()
);

comment on column public.usuarios.papel is
  'Vazio: usuário comum. eev02: música. eevadm: admin, que abre tudo. Só muda aqui no banco.';

create table public.compromissos (
  id uuid primary key default gen_random_uuid(),
  titulo text not null constraint titulo_preenchido check (btrim(titulo) <> ''),
  tipo public.tipo_de_compromisso not null,
  participantes public.participantes_da_reuniao,
  data date not null,
  hora_inicio time not null,
  hora_fim time,
  local text not null constraint local_preenchido check (btrim(local) <> ''),
  descricao text,
  exige_preparo boolean not null default false,
  status public.status_do_compromisso not null default 'ativo',
  motivo_cancelamento text,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now(),
  constraint participantes_so_em_reuniao check ((tipo = 'reuniao') = (participantes is not null)),
  constraint motivo_so_em_cancelado check (motivo_cancelamento is null or status = 'cancelado')
);

comment on column public.compromissos.data is 'Data em Brasília.';
comment on column public.compromissos.hora_fim is
  'Vazia: sem horário de fim. Menor que o início: termina no dia seguinte.';

create index compromissos_por_data on public.compromissos (data, hora_inicio);

create table public.escala (
  id uuid primary key default gen_random_uuid(),
  compromisso_id uuid not null references public.compromissos (id) on delete cascade,
  usuario_id uuid references public.usuarios (id) on delete set null,
  nome text not null constraint nome_preenchido check (btrim(nome) <> ''),
  ordem int not null,
  constraint conta_uma_vez_por_compromisso unique (compromisso_id, usuario_id)
);

comment on column public.escala.nome is 'Cópia do nome, para a escala antiga não mudar.';

create index escala_por_usuario on public.escala (usuario_id);

create table public.repertorios (
  compromisso_id uuid primary key references public.compromissos (id) on delete cascade,
  modelo public.modelo_de_repertorio not null,
  link_cifra text constraint link_cifra_valido check (link_cifra ~* '^https?://[^[:space:]]+$'),
  versao int not null default 1,
  atualizado_por uuid references public.usuarios (id) on delete set null,
  atualizado_em timestamptz not null default now()
);

create table public.blocos (
  id uuid primary key default gen_random_uuid(),
  compromisso_id uuid not null references public.repertorios (compromisso_id) on delete cascade,
  nome text not null constraint nome_preenchido check (btrim(nome) <> ''),
  ordem int not null,
  extra boolean not null default false,
  pulado boolean not null default false
);

create index blocos_por_compromisso on public.blocos (compromisso_id);

create table public.musicas (
  id uuid primary key default gen_random_uuid(),
  bloco_id uuid not null references public.blocos (id) on delete cascade,
  nome text constraint nome_preenchido check (btrim(nome) <> ''),
  link text constraint link_valido check (link ~* '^https?://[^[:space:]]+$'),
  ordem int not null,
  constraint nome_ou_link check (nome is not null or link is not null)
);

create index musicas_por_bloco on public.musicas (bloco_id);

create table public.registros (
  id bigint generated always as identity primary key,
  usuario_id uuid references public.usuarios (id) on delete set null,
  acao text not null
    constraint acao_conhecida check (acao in ('criou', 'alterou', 'cancelou', 'reativou', 'excluiu')),
  -- Sem ligação, para o registro sobreviver à exclusão do compromisso.
  compromisso_id uuid not null,
  titulo text not null,
  criado_em timestamptz not null default now()
);

create function public.marcar_atualizacao() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.atualizado_em := now();
  return new;
end;
$$;

create trigger marcar_atualizacao before update on public.compromissos
  for each row execute function public.marcar_atualizacao();
create trigger marcar_atualizacao before update on public.repertorios
  for each row execute function public.marcar_atualizacao();

-- 20261226230100_usuarios.sql

-- HT02 e HU09: a pessoa nasce como usuário comum, e o último admin fica protegido.

create function public.criar_usuario() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  -- O papel nunca vem do login, nem se alguém mandar um nos dados da conta.
  insert into public.usuarios (id, email, nome)
  values (
    new.id,
    new.email,
    coalesce(
      nullif(btrim(new.raw_user_meta_data ->> 'full_name'), ''),
      nullif(btrim(new.raw_user_meta_data ->> 'name'), ''),
      split_part(new.email, '@', 1)
    )
  );
  return new;
end;
$$;

create trigger criar_usuario after insert on auth.users
  for each row execute function public.criar_usuario();

create function public.proteger_ultimo_admin() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if old.papel = 'eevadm' and (tg_op = 'DELETE' or new.papel is distinct from 'eevadm') then
    -- Uma mudança por vez. Sem isso, dois admins saindo juntos deixariam o sistema sem nenhum.
    perform pg_advisory_xact_lock(hashtext('proteger_ultimo_admin'));
    if not exists (select from public.usuarios where papel = 'eevadm' and id <> old.id) then
      raise exception 'O último admin não pode perder o papel nem ser apagado.'
        using errcode = 'P0001', hint = 'ultimo_admin';
    end if;
  end if;
  return case when tg_op = 'DELETE' then old else new end;
end;
$$;

create trigger proteger_ultimo_admin before update of papel or delete on public.usuarios
  for each row execute function public.proteger_ultimo_admin();

-- 20261226230200_registros.sql

-- HT09: histórico interno de mudanças em compromissos, sem tela na primeira versão.

create function public.registrar_acao() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  acao text;
begin
  if tg_op = 'INSERT' then
    acao := 'criou';
  elsif tg_op = 'DELETE' then
    acao := 'excluiu';
  elsif to_jsonb(old) - 'atualizado_em' = to_jsonb(new) - 'atualizado_em' then
    return null; -- Salvou sem mudar nada.
  elsif old.status = 'ativo' and new.status = 'cancelado' then
    acao := 'cancelou';
  elsif old.status = 'cancelado' and new.status = 'ativo' then
    acao := 'reativou';
  else
    acao := 'alterou';
  end if;

  insert into public.registros (usuario_id, acao, compromisso_id, titulo)
  values (
    -- Fica vazio quando a mudança é feita direto no painel do banco.
    (select id from public.usuarios where id = auth.uid()),
    acao,
    coalesce(new.id, old.id),
    coalesce(new.titulo, old.titulo)
  );
  return null;
end;
$$;

create trigger registrar_acao after insert or update or delete on public.compromissos
  for each row execute function public.registrar_acao();

-- 20261226230300_permissoes.sql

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

-- 20261227121500_tipo_intercessao.sql

-- Pedido do Victor em 27/12/2026: Intercessão é um tipo de compromisso e aparece para todos.
-- Fica sozinho no arquivo porque o Postgres só deixa usar um valor novo depois de gravado.

alter type public.tipo_de_compromisso add value 'intercessao' before 'missao';

commit;

-- 20261227121600_agenda_publica_com_intercessao.sql

-- Mesma visão, agora com Intercessão. "create or replace" mantém as permissões que ela já tinha.

create or replace view public.agenda_publica with (security_barrier = true) as
  select id, titulo, tipo, data, hora_inicio, hora_fim, local, descricao, status, motivo_cancelamento
  from public.compromissos
  where tipo in ('missa', 'noite_louvor', 'intercessao', 'missao')
    or (tipo = 'reuniao' and participantes = 'todos');

-- 20261227130000_salvar_musica.sql

-- HT07: salva escala, link e repertório de uma vez, e recusa quando outra pessoa salvou antes.

-- Quem pode entrar na escala. A sugestão só precisa do nome, então o e-mail não sai do banco.
create function public.listar_musicos() returns table (id uuid, nome text)
language sql stable security definer set search_path = '' as $$
  select u.id, u.nome from public.usuarios u
  where public.eh_musico() and u.papel in ('eev02', 'eevadm')
  order by u.nome;
$$;

-- "p_versao" é a versão que a pessoa abriu, ou 0 quando ainda não havia nada salvo.
-- "p_dados": {
--   "modelo", "link_cifra",
--   "escala": [{"usuario_id", "nome"}],
--   "blocos": [{"nome", "extra", "pulado", "musicas": [{"nome", "link"}]}]
-- }, tudo na ordem em que aparece na tela.
-- Devolve {"salvo": true, "versao"} ou {"salvo": false, "versao", "salvo_por", "salvo_em"}.
create function public.salvar_musica(p_compromisso uuid, p_versao int, p_dados jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_tipo public.tipo_de_compromisso;
  v_atual public.repertorios;
  v_versao int;
  v_bloco record;
  v_bloco_id uuid;
begin
  if not public.eh_musico() then
    raise exception 'Só a equipe de música salva escala e repertório.' using errcode = '42501';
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

revoke all on function public.listar_musicos(), public.salvar_musica(uuid, int, jsonb)
  from public, anon, authenticated;
grant execute on function public.listar_musicos(), public.salvar_musica(uuid, int, jsonb)
  to authenticated;

-- 20261227140000_excluir_minha_conta.sql

-- HT10 e HU10: a pessoa apaga a própria conta, e ninguém apaga a de outra.

create function public.excluir_minha_conta() returns void
language sql security definer set search_path = '' as $$
  -- A linha em usuarios sai junto. Se for o último admin, proteger_ultimo_admin recusa e nada muda.
  delete from auth.users where id = auth.uid();
$$;

revoke all on function public.excluir_minha_conta() from public, anon, authenticated;
grant execute on function public.excluir_minha_conta() to authenticated;

-- 20261227150000_descricoes.sql

-- Diz para que serve cada tabela, coluna e função. O documento docs/banco.md é gerado daqui.

comment on table public.usuarios is 'Quem entrou com o Google. Nasce como usuário comum.';
comment on column public.usuarios.id is 'A mesma identificação da conta no login do Supabase.';
comment on column public.usuarios.email is 'E-mail da conta Google.';
comment on column public.usuarios.nome is 'Nome que a pessoa pode mudar em Minha conta.';
comment on column public.usuarios.criado_em is 'Quando entrou pela primeira vez.';

comment on table public.compromissos is 'Tudo que entra na agenda, público ou interno.';
comment on column public.compromissos.id is 'Identificação do compromisso. Vai no link dele.';
comment on column public.compromissos.titulo is 'Nome que aparece na agenda.';
comment on column public.compromissos.tipo is 'Missa, Noite de Louvor, Intercessão, Missão, Ensaio ou Reunião. Decide a cor e quem vê.';
comment on column public.compromissos.participantes is 'Só em reunião: quem participa e, por isso, quem vê.';
comment on column public.compromissos.hora_inicio is 'Hora de início em Brasília.';
comment on column public.compromissos.local is 'Onde acontece.';
comment on column public.compromissos.descricao is 'Texto livre que aparece no detalhe.';
comment on column public.compromissos.exige_preparo is 'Marca interna. O público nunca recebe.';
comment on column public.compromissos.status is 'O cancelado continua na agenda, riscado.';
comment on column public.compromissos.motivo_cancelamento is 'Aparece para todos. Só existe em cancelado.';
comment on column public.compromissos.criado_em is 'Quando foi cadastrado.';
comment on column public.compromissos.atualizado_em is 'Última mudança. O banco preenche sozinho.';

comment on table public.escala is 'Quem serve em cada compromisso.';
comment on column public.escala.id is 'Identificação da linha.';
comment on column public.escala.compromisso_id is 'Compromisso desta escala.';
comment on column public.escala.usuario_id is 'Conta da pessoa. Vazia quando ela não tem conta ou a excluiu.';
comment on column public.escala.ordem is 'Posição na tela e no texto copiado.';

comment on table public.repertorios is 'Repertório de um compromisso. Cada compromisso tem no máximo um.';
comment on column public.repertorios.compromisso_id is 'Compromisso deste repertório.';
comment on column public.repertorios.modelo is 'Modelo usado para começar: Missa ou Noite de Louvor.';
comment on column public.repertorios.link_cifra is 'Lista do Cifra Club.';
comment on column public.repertorios.versao is 'Sobe a cada salvamento. Impede uma pessoa de apagar o que outra salvou.';
comment on column public.repertorios.atualizado_por is 'Quem salvou por último.';
comment on column public.repertorios.atualizado_em is 'Quando foi salvo por último. O banco preenche sozinho.';

comment on table public.blocos is 'Partes do repertório, como Entrada e Comunhão.';
comment on column public.blocos.id is 'Identificação do bloco.';
comment on column public.blocos.compromisso_id is 'Repertório a que o bloco pertence.';
comment on column public.blocos.nome is 'Nome da parte.';
comment on column public.blocos.ordem is 'Posição na tela e no texto copiado.';
comment on column public.blocos.extra is 'Criado pela pessoa, fora do modelo.';
comment on column public.blocos.pulado is 'Não será usado desta vez. Guarda as músicas para se voltar.';

comment on table public.musicas is 'Músicas de cada bloco. Tem nome, link ou os dois.';
comment on column public.musicas.id is 'Identificação da música.';
comment on column public.musicas.bloco_id is 'Bloco a que a música pertence.';
comment on column public.musicas.nome is 'Nome da música.';
comment on column public.musicas.link is 'Vídeo ou cifra.';
comment on column public.musicas.ordem is 'Posição dentro do bloco.';

comment on table public.registros is 'Histórico interno das mudanças em compromissos. Nenhuma tela lê.';
comment on column public.registros.id is 'Número do registro, em ordem.';
comment on column public.registros.usuario_id is 'Quem mudou. Vazio quando a mudança foi feita direto no painel do banco.';
comment on column public.registros.acao is 'O que foi feito.';
comment on column public.registros.compromisso_id is 'Compromisso mudado. Sem ligação, para o registro continuar depois da exclusão.';
comment on column public.registros.titulo is 'Título na hora da mudança.';
comment on column public.registros.criado_em is 'Quando aconteceu.';

comment on function public.eh_admin() is 'Diz se quem chama é admin.';
comment on function public.eh_musico() is 'Diz se quem chama é da música. O admin também conta.';
comment on function public.listar_musicos() is 'Nomes para sugerir na escala, sem mostrar e-mails.';
comment on function public.salvar_musica(uuid, int, jsonb) is
  'Salva escala e repertório de uma vez, ou nada. Recusa se outra pessoa salvou antes.';
comment on function public.excluir_minha_conta() is 'Apaga a conta de quem chama.';
comment on function public.criar_usuario() is 'Cria a linha em usuarios quando alguém entra pela primeira vez.';
comment on function public.proteger_ultimo_admin() is 'Impede que o sistema fique sem nenhum admin.';
comment on function public.registrar_acao() is 'Anota em registros cada mudança em compromissos.';
comment on function public.marcar_atualizacao() is 'Preenche atualizado_em.';

-- 20261227160000_tipo_evento.sql

-- Pedido do Victor em 27/12/2026: o calendário de 2027 tem retiros, encontros e festas.
-- Fica sozinho no arquivo porque o Postgres só deixa usar um valor novo depois de gravado.

alter type public.tipo_de_compromisso add value 'evento' before 'missao';

commit;

-- 20261227160100_horario_e_local_a_confirmar.sql

-- O calendário é montado antes de definir tudo: horário e local podem ficar para depois.

alter table public.compromissos
  alter column hora_inicio drop not null,
  alter column local drop not null,
  add constraint fim_so_com_inicio check (hora_fim is null or hora_inicio is not null);

comment on column public.compromissos.hora_inicio is 'Hora de início em Brasília. Vazia: a confirmar.';
comment on column public.compromissos.local is 'Onde acontece. Vazio: a confirmar.';

-- Mesma visão, agora com Evento.
create or replace view public.agenda_publica with (security_barrier = true) as
  select id, titulo, tipo, data, hora_inicio, hora_fim, local, descricao, status, motivo_cancelamento
  from public.compromissos
  where tipo in ('missa', 'noite_louvor', 'intercessao', 'evento', 'missao')
    or (tipo = 'reuniao' and participantes = 'todos');

-- 20261227163000_missa_so_da_musica.sql

-- Pedido do Victor em 27/12/2026: as missas da escala são só da equipe de música. As de todos, como
-- Páscoa e tríduos, continuam na agenda pública. A coluna participantes já dizia isso nas reuniões.

alter table public.compromissos
  drop constraint participantes_so_em_reuniao,
  add constraint participantes_so_em_reuniao check (
    case tipo
      when 'reuniao' then participantes is not null
      when 'missa' then participantes is null or participantes = 'musica'
      else participantes is null
    end
  );

comment on column public.compromissos.participantes is
  'Quem participa e, por isso, quem vê. Em reunião é obrigatório. Em missa, vazio é para todos e musica é só para a equipe. Nos outros tipos fica vazio.';

create or replace view public.agenda_publica with (security_barrier = true) as
  select id, titulo, tipo, data, hora_inicio, hora_fim, local, descricao, status, motivo_cancelamento
  from public.compromissos
  where (tipo in ('missa', 'noite_louvor', 'intercessao', 'evento', 'missao') and participantes is null)
    or (tipo = 'reuniao' and participantes = 'todos');

-- 20261227170000_acessos.sql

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

-- 20261227180000_mais_de_um_papel.sql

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

-- 20261227190000_tags_e_modelos.sql

-- Tags e modelos de repertório passam a ser cadastros da liderança, no lugar das listas fixas.
-- A tag é o tipo do compromisso: decide a cor, quem vê e se tem escala e repertório.

-- Saem antes, porque usam a coluna que muda.
drop view public.agenda_publica;
drop policy "Quem vê a Música lê, menos reunião da liderança" on public.compromissos;
drop policy "Quem vê a Música lê" on public.escala;
drop policy "Quem vê a Música lê" on public.repertorios;
alter table public.compromissos drop constraint participantes_so_em_reuniao;

create table public.modelos (
  codigo text primary key default gen_random_uuid()::text,
  nome text not null constraint nome_preenchido check (btrim(nome) <> ''),
  blocos text[] not null,
  -- Nenhuma linha em branco quando as partes ficam uma embaixo da outra.
  constraint partes_preenchidas check (array_to_string(blocos, E'\n', '') !~ '(^|\n)\s*(\n|$)')
);
create unique index modelos_nome_unico on public.modelos (lower(btrim(nome)));
comment on table public.modelos is
  'Partes que já vêm prontas ao abrir um repertório. Mudar um modelo não muda os repertórios montados.';
comment on column public.modelos.codigo is 'Usado só pelo sistema.';
comment on column public.modelos.nome is 'Nome que aparece na tela.';
comment on column public.modelos.blocos is 'Nomes das partes, na ordem.';

insert into public.modelos (codigo, nome, blocos) values
  ('missa', 'Missa', array[
    'Acendimento da Vela', 'Entrada', 'Ato Penitencial', 'Hino de Louvor', 'Ofertório', 'Santo',
    'Cordeiro', 'Antífona de comunhão', 'Comunhão', 'Final'
  ]),
  ('noite_louvor', 'Noite de Louvor', array['Marianas', 'Animadas', 'Oração']);

-- Os mesmos três grupos de antes, com o nome que as telas usam.
alter type public.participantes_da_reuniao rename to quem_pode_ver;
alter type public.quem_pode_ver rename value 'administracao' to 'lideranca';

create table public.tags (
  codigo text primary key default gen_random_uuid()::text,
  nome text not null constraint nome_preenchido check (btrim(nome) <> ''),
  cor text not null constraint cor_da_paleta check (
    cor in ('azul', 'rosa', 'vermelho', 'cinza', 'verde', 'turquesa', 'marrom', 'roxo', 'dourado')
  ),
  quem_ve public.quem_pode_ver,
  tem_repertorio boolean not null default false,
  modelo text references public.modelos (codigo) on delete set null,
  arquivada boolean not null default false,
  ordem int not null generated by default as identity (start with 8)
);
create unique index tags_nome_unico on public.tags (lower(btrim(nome)));
comment on table public.tags is 'Os tipos de compromisso. Cada compromisso tem uma.';
comment on column public.tags.codigo is 'Usado só pelo sistema. Não muda quando o nome muda.';
comment on column public.tags.nome is 'Nome que aparece na tela.';
comment on column public.tags.cor is 'Uma cor da paleta do site, que já tem contraste nos dois temas.';
comment on column public.tags.quem_ve is
  'Quem vê todos os compromissos da tag. Vazio: a pessoa escolhe em cada compromisso.';
comment on column public.tags.tem_repertorio is 'A equipe de música monta escala e repertório.';
comment on column public.tags.modelo is 'Modelo que já vem escolhido no repertório. Vazio: a pessoa escolhe.';
comment on column public.tags.arquivada is 'Some do cadastro, e os compromissos antigos continuam iguais.';
comment on column public.tags.ordem is 'Posição na tela. A nova vai para o fim.';

insert into public.tags (codigo, nome, cor, quem_ve, tem_repertorio, modelo, ordem) values
  ('missa', 'Missa', 'azul', null, true, 'missa', 1),
  ('noite_louvor', 'Noite de Louvor', 'rosa', 'todos', true, 'noite_louvor', 2),
  ('intercessao', 'Intercessão', 'vermelho', 'todos', false, null, 3),
  ('evento', 'Evento', 'cinza', 'todos', false, null, 4),
  ('missao', 'Missão', 'verde', 'todos', true, null, 5),
  ('ensaio', 'Ensaio', 'turquesa', 'musica', false, null, 6),
  ('reuniao', 'Reunião', 'marrom', null, false, null, 7);

/* Compromissos e repertórios passam a apontar para os cadastros */

alter table public.compromissos rename column participantes to quem_ve;
alter table public.compromissos alter column tipo type text using tipo::text;
alter table public.compromissos
  add constraint compromissos_tipo_fkey foreign key (tipo) references public.tags (codigo) on delete restrict;
create index compromissos_por_tag on public.compromissos (tipo);
drop type public.tipo_de_compromisso;
update public.compromissos set quem_ve = 'todos' where tipo = 'missa' and quem_ve is null;
comment on column public.compromissos.tipo is 'A tag do compromisso.';
comment on column public.compromissos.quem_ve is
  'Só quando a tag manda escolher em cada compromisso. Nas outras fica vazio, porque a tag decide.';

alter table public.repertorios alter column modelo drop not null;
alter table public.repertorios alter column modelo type text using modelo::text;
alter table public.repertorios
  add constraint repertorios_modelo_fkey foreign key (modelo) references public.modelos (codigo) on delete set null;
create index repertorios_por_modelo on public.repertorios (modelo);
create index tags_por_modelo on public.tags (modelo);
drop type public.modelo_de_repertorio;
comment on column public.repertorios.modelo is 'Modelo usado para começar. Vazio se ele foi apagado.';

create function public.conferir_quem_ve() returns trigger
language plpgsql set search_path = '' as $$
begin
  if exists (select from public.tags where codigo = new.tipo and quem_ve is not null) then
    new.quem_ve := null;
  elsif new.quem_ve is null then
    raise exception 'Escolha quem vê este compromisso.' using errcode = '23514', hint = 'quem_ve';
  end if;
  return new;
end;
$$;
comment on function public.conferir_quem_ve() is
  'Obriga a escolher quem vê quando a tag não decide, e limpa a escolha quando ela decide.';
create trigger conferir_quem_ve before insert or update of tipo, quem_ve on public.compromissos
  for each row execute function public.conferir_quem_ve();

create function public.manter_quem_ve() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  update public.compromissos set quem_ve = old.quem_ve where tipo = new.codigo;
  return null;
end;
$$;
comment on function public.manter_quem_ve() is
  'Quando a tag deixa de decidir quem vê, os compromissos antigos continuam como estavam.';
create trigger manter_quem_ve after update of quem_ve on public.tags
  for each row when (old.quem_ve is not null and new.quem_ve is null)
  execute function public.manter_quem_ve();

-- Igual à anterior, agora com a tag e os modelos cadastrados.
create or replace function public.salvar_musica(p_compromisso uuid, p_versao int, p_dados jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_tem_repertorio boolean;
  v_atual public.repertorios;
  v_versao int;
  v_bloco record;
  v_bloco_id uuid;
begin
  if not public.pode('montar_musica') then
    raise exception 'Você não pode mudar escala e repertório.' using errcode = '42501';
  end if;

  -- A trava faz duas pessoas salvarem uma depois da outra, mesmo na primeira vez.
  select t.tem_repertorio into v_tem_repertorio
  from public.compromissos c join public.tags t on t.codigo = c.tipo
  where c.id = p_compromisso
  for update of c;
  if not found then
    raise exception 'Compromisso não encontrado.' using errcode = 'P0002';
  end if;
  if not v_tem_repertorio then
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
    -- Se o modelo foi apagado enquanto a tela estava aberta, fica vazio.
    (select codigo from public.modelos where codigo = p_dados ->> 'modelo'),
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

revoke all on table public.tags, public.modelos from public, anon, authenticated;
revoke all on function public.conferir_quem_ve(), public.manter_quem_ve() from public, anon, authenticated;
grant select, insert, update, delete on table public.tags, public.modelos to authenticated;
alter table public.tags enable row level security;
alter table public.modelos enable row level security;

create policy "Quem entrou lê" on public.tags for select to authenticated using (true);
create policy "Quem gerencia cadastros cria" on public.tags
  for insert to authenticated with check ((select public.pode('gerenciar_cadastros')));
create policy "Quem gerencia cadastros altera" on public.tags
  for update to authenticated using ((select public.pode('gerenciar_cadastros')))
  with check ((select public.pode('gerenciar_cadastros')));
create policy "Quem gerencia cadastros exclui" on public.tags
  for delete to authenticated using ((select public.pode('gerenciar_cadastros')));

create policy "Quem entrou lê" on public.modelos for select to authenticated using (true);
create policy "Quem gerencia cadastros cria" on public.modelos
  for insert to authenticated with check ((select public.pode('gerenciar_cadastros')));
create policy "Quem gerencia cadastros altera" on public.modelos
  for update to authenticated using ((select public.pode('gerenciar_cadastros')))
  with check ((select public.pode('gerenciar_cadastros')));
create policy "Quem gerencia cadastros exclui" on public.modelos
  for delete to authenticated using ((select public.pode('gerenciar_cadastros')));

create policy "Quem vê a Música lê, menos o que é só da liderança" on public.compromissos
  for select to authenticated
  using (
    (select public.pode('cadastrar_compromissos'))
    or (
      (select public.pode('ver_musica'))
      and coalesce((select t.quem_ve from public.tags t where t.codigo = tipo), quem_ve) <> 'lideranca'
    )
  );

-- Se a tag deixar de ter repertório, ele fica guardado e escondido até ela voltar a ter.
create policy "Quem vê a Música lê" on public.escala
  for select to authenticated
  using (
    (select public.pode('ver_musica'))
    and exists (
      select from public.compromissos c join public.tags t on t.codigo = c.tipo
      where c.id = compromisso_id and t.tem_repertorio
    )
  );
create policy "Quem vê a Música lê" on public.repertorios
  for select to authenticated
  using (
    (select public.pode('ver_musica'))
    and exists (
      select from public.compromissos c join public.tags t on t.codigo = c.tipo
      where c.id = compromisso_id and t.tem_repertorio
    )
  );

-- 20261227190100_enderecos.sql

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

-- 20261227190200_textos.sql

-- Textos que a liderança muda sem mexer no código. Cada linha é um lugar do site.

create table public.textos (
  codigo text primary key,
  valor text not null constraint valor_preenchido check (btrim(valor) <> '')
);
comment on table public.textos is 'Títulos do site. As linhas só mudam junto com o código.';
comment on column public.textos.codigo is 'Onde o texto aparece.';
comment on column public.textos.valor is 'O texto.';

insert into public.textos (codigo, valor) values
  ('agenda_leve', 'agenda'),
  ('agenda_forte', 'Espírito em Verdade'),
  ('whatsapp_titulo', 'Agenda do Ministério');

revoke all on table public.textos from public, anon, authenticated;
grant select on table public.textos to anon, authenticated;
grant update (valor) on table public.textos to authenticated;
alter table public.textos enable row level security;
create policy "Todo mundo lê" on public.textos for select to anon, authenticated using (true);
create policy "Quem muda os textos altera" on public.textos
  for update to authenticated using ((select public.pode('mudar_textos')))
  with check ((select public.pode('mudar_textos')));

-- 20261227200000_uma_permissao_para_os_cadastros.sql

-- Uma permissão só para o que a liderança escolhe: tags, endereços, modelos e textos.

insert into public.permissoes (papel, funcionalidade)
select papel, 'mudar_textos' from public.permissoes where funcionalidade = 'gerenciar_cadastros'
on conflict do nothing;

alter policy "Quem gerencia cadastros cria" on public.tags
  with check ((select public.pode('mudar_textos')));
alter policy "Quem gerencia cadastros altera" on public.tags
  using ((select public.pode('mudar_textos')))
  with check ((select public.pode('mudar_textos')));
alter policy "Quem gerencia cadastros exclui" on public.tags
  using ((select public.pode('mudar_textos')));

alter policy "Quem gerencia cadastros cria" on public.enderecos
  with check ((select public.pode('mudar_textos')));
alter policy "Quem gerencia cadastros altera" on public.enderecos
  using ((select public.pode('mudar_textos')))
  with check ((select public.pode('mudar_textos')));
alter policy "Quem gerencia cadastros exclui" on public.enderecos
  using ((select public.pode('mudar_textos')));

alter policy "Quem gerencia cadastros cria" on public.modelos
  with check ((select public.pode('mudar_textos')));
alter policy "Quem gerencia cadastros altera" on public.modelos
  using ((select public.pode('mudar_textos')))
  with check ((select public.pode('mudar_textos')));
alter policy "Quem gerencia cadastros exclui" on public.modelos
  using ((select public.pode('mudar_textos')));

alter policy "Quem trabalha com a agenda lê" on public.enderecos
  using (
    (select public.pode('ver_musica'))
    or (select public.pode('cadastrar_compromissos'))
    or (select public.pode('mudar_textos'))
  );

-- As permissões guardadas com o nome antigo saem junto.
delete from public.funcionalidades where codigo = 'gerenciar_cadastros';
update public.funcionalidades
  set nome = 'Alterar tags, endereços, etc', explicacao = 'Títulos e compromissos'
  where codigo = 'mudar_textos';

-- 20261227210000_quem_ve_membros.sql

-- Pedido do Victor em 27/12/2026: os membros veem também os compromissos internos.
-- Fica sozinho no arquivo porque o Postgres só deixa usar um valor novo depois de gravado.

alter type public.quem_pode_ver add value if not exists 'membros' after 'todos';

commit;

-- 20261227210100_agenda_dos_membros.sql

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

-- Lugares e calendário de 2027

insert into public.enderecos (nome) values
  ('Igreja Nossa Senhora da Conceição'),
  ('Associação Família de Caná');

insert into public.compromissos (titulo, tipo, quem_ve, data, hora_inicio, hora_fim, local, descricao) values
  ('Noite de Louvor Em Espírito e em Verdade', 'noite_louvor', null, '2027-01-23', '19:30', null, 'Igreja Nossa Senhora da Conceição', null),
  ('Encontro pastorais e movimento Nossa Senhora da Conceição', 'evento', null, '2027-01-30', '14:00', null, 'Igreja Nossa Senhora da Conceição', null),
  ('Encontro de Carnaval (Em Espírito e em Verdade)', 'evento', null, '2027-02-08', '09:00', null, 'Igreja Nossa Senhora da Conceição', null),
  ('Noite de Louvor – Pós-Retiro', 'noite_louvor', null, '2027-02-27', null, null, 'Igreja Nossa Senhora da Conceição', null),
  ('Noite de Louvor Em Espírito e em Verdade', 'noite_louvor', null, '2027-03-20', '19:00', null, 'Igreja Nossa Senhora da Conceição', null),
  ('Domingo de Ramos', 'missa', 'todos', '2027-03-21', null, null, 'Igreja Nossa Senhora da Conceição', null),
  ('Quinta-feira Santa', 'missa', 'todos', '2027-03-25', null, null, 'Igreja Nossa Senhora da Conceição', null),
  ('Paixão de Cristo', 'missa', 'todos', '2027-03-26', null, null, 'Igreja Nossa Senhora da Conceição', null),
  ('Vigília Pascal', 'missa', 'todos', '2027-03-27', null, null, 'Igreja Nossa Senhora da Conceição', null),
  ('Páscoa', 'missa', 'todos', '2027-03-28', null, null, 'Igreja Nossa Senhora da Conceição', null),
  ('Formação para novos membros', 'evento', null, '2027-04-10', null, null, null, null),
  ('Noite de Louvor Em Espírito e em Verdade', 'noite_louvor', null, '2027-04-24', null, null, 'Igreja Nossa Senhora da Conceição', null),
  ('Encontro das Mulheres', 'evento', null, '2027-05-08', null, null, null, null),
  ('Solenidade de Pentecostes', 'missa', 'todos', '2027-05-16', null, null, null, null),
  ('Tríduo Santíssima Trindade', 'missa', 'todos', '2027-05-21', null, null, null, null),
  ('Tríduo Santíssima Trindade (LOUVOR)', 'missa', 'todos', '2027-05-22', null, null, null, null),
  ('Solenidade da Santíssima Trindade', 'missa', 'todos', '2027-05-23', null, null, null, null),
  ('Noite de Louvor Em Espírito e em Verdade', 'noite_louvor', null, '2027-05-29', null, null, 'Igreja Nossa Senhora da Conceição', null),
  ('Noite de Louvor Em Espírito e em Verdade', 'noite_louvor', null, '2027-06-26', null, null, 'Igreja Nossa Senhora da Conceição', null),
  ('Noite de Louvor Em Espírito e em Verdade', 'noite_louvor', null, '2027-07-17', null, null, 'Igreja Nossa Senhora da Conceição', null),
  ('Retiro Em Espírito e em Verdade', 'evento', null, '2027-08-06', null, null, 'Associação Família de Caná', null),
  ('Retiro Em Espírito e em Verdade', 'evento', null, '2027-08-07', null, null, 'Associação Família de Caná', null),
  ('Retiro Em Espírito e em Verdade', 'evento', null, '2027-08-08', null, null, 'Associação Família de Caná', null),
  ('Arraiá das Chapéus de Palha', 'evento', null, '2027-08-14', '17:00', null, 'Igreja Nossa Senhora da Conceição', null),
  ('Noite de Louvor Em Espírito e em Verdade (Pós-Retiro)', 'noite_louvor', null, '2027-08-28', '19:30', null, 'Igreja Nossa Senhora da Conceição', null),
  ('Encontro de Mulheres (Em Espírito e em Verdade)', 'evento', null, '2027-09-25', '08:00', null, 'Igreja Nossa Senhora da Conceição', null),
  ('Tríduo Festa São Vicente de Paulo', 'missa', 'todos', '2027-09-25', null, null, null, 'Possibilidade de realizar em 24/09.'),
  ('Tríduo Festa São Vicente de Paulo', 'missa', 'todos', '2027-09-26', null, null, null, null),
  ('Tríduo Festa São Vicente de Paulo', 'missa', 'todos', '2027-09-27', null, null, null, null),
  ('Festa São Vicente de Paulo', 'missa', 'todos', '2027-09-28', null, null, null, null),
  ('DNJ Verbo Divino', 'evento', null, '2027-10-16', null, null, 'Igreja Nossa Senhora da Conceição', null),
  ('Luau Em Espírito e em Verdade', 'evento', null, '2027-10-23', null, null, 'Igreja Nossa Senhora da Conceição', null),
  ('Tríduo Festa de São Judas Tadeu', 'missa', 'todos', '2027-10-25', null, null, null, 'Aniversário de sacerdócio do Padre Marcos.'),
  ('Tríduo Festa de São Judas Tadeu', 'missa', 'todos', '2027-10-26', null, null, null, null),
  ('Tríduo Festa de São Judas Tadeu', 'missa', 'todos', '2027-10-27', null, null, null, null),
  ('Festa de São Judas Tadeu', 'missa', 'todos', '2027-10-28', null, null, null, null),
  ('Noite de Louvor Em Espírito e em Verdade', 'noite_louvor', null, '2027-11-27', null, null, null, null),
  ('Tríduo da Imaculada Conceição – 1º dia', 'missa', 'todos', '2027-12-05', null, null, null, null),
  ('Tríduo da Imaculada Conceição – 2º dia', 'missa', 'todos', '2027-12-06', null, null, null, null),
  ('Tríduo da Imaculada Conceição – 3º dia', 'missa', 'todos', '2027-12-07', null, null, null, null),
  ('Solenidade da Imaculada Conceição', 'missa', 'todos', '2027-12-08', null, null, null, null),
  ('Aniversário do Ministério Em Espírito e em Verdade', 'evento', null, '2027-12-18', null, null, null, null),
  ('Intercessão', 'intercessao', null, '2027-01-22', '19:30', '22:00', null, null),
  ('Intercessão', 'intercessao', null, '2027-02-26', '19:30', '22:00', null, null),
  ('Intercessão', 'intercessao', null, '2027-03-19', '19:30', '22:00', null, null),
  ('Intercessão', 'intercessao', null, '2027-04-23', '19:30', '22:00', null, null),
  ('Intercessão', 'intercessao', null, '2027-05-28', '19:30', '22:00', null, null),
  ('Intercessão', 'intercessao', null, '2027-06-25', '19:30', '22:00', null, null),
  ('Intercessão', 'intercessao', null, '2027-07-16', '19:30', '22:00', null, null),
  ('Intercessão', 'intercessao', null, '2027-08-27', '19:30', '22:00', null, null),
  ('Intercessão', 'intercessao', null, '2027-11-26', '19:30', '22:00', null, null),
  ('Missa', 'missa', 'musica', '2027-01-10', '07:00', null, null, null),
  ('Reunião do Ministério Em Espírito e em Verdade', 'reuniao', 'membros', '2027-01-10', '08:30', null, null, null),
  ('Missa', 'missa', 'musica', '2027-01-10', '19:00', null, null, null),
  ('Missa', 'missa', 'musica', '2027-01-24', '07:00', null, null, null),
  ('Missa', 'missa', 'musica', '2027-01-24', '10:30', null, null, null),
  ('Missa', 'missa', 'musica', '2027-02-14', '07:00', null, null, null),
  ('Reunião do Ministério Em Espírito e em Verdade', 'reuniao', 'membros', '2027-02-14', '08:30', null, null, null),
  ('Missa', 'missa', 'musica', '2027-02-14', '19:00', null, null, null),
  ('Missa', 'missa', 'musica', '2027-02-28', '07:00', null, null, null),
  ('Missa', 'missa', 'musica', '2027-02-28', '10:30', null, null, null),
  ('Missa', 'missa', 'musica', '2027-03-14', '07:00', null, null, null),
  ('Reunião do Ministério Em Espírito e em Verdade', 'reuniao', 'membros', '2027-03-14', '08:30', null, null, null),
  ('Missa', 'missa', 'musica', '2027-03-14', '19:00', null, null, null),
  ('Missa', 'missa', 'musica', '2027-03-28', '07:00', null, null, null),
  ('Missa', 'missa', 'musica', '2027-03-28', '10:30', null, null, null),
  ('Missa', 'missa', 'musica', '2027-04-11', '07:00', null, null, null),
  ('Reunião do Ministério Em Espírito e em Verdade', 'reuniao', 'membros', '2027-04-11', '08:30', null, null, null),
  ('Missa', 'missa', 'musica', '2027-04-11', '19:00', null, null, null),
  ('Missa', 'missa', 'musica', '2027-04-25', '07:00', null, null, null),
  ('Missa', 'missa', 'musica', '2027-04-25', '10:30', null, null, null),
  ('Missa', 'missa', 'musica', '2027-05-09', '07:00', null, null, null),
  ('Reunião do Ministério Em Espírito e em Verdade', 'reuniao', 'membros', '2027-05-09', '08:30', null, null, null),
  ('Missa', 'missa', 'musica', '2027-05-09', '19:00', null, null, null),
  ('Missa', 'missa', 'musica', '2027-05-23', '07:00', null, null, null),
  ('Missa', 'missa', 'musica', '2027-05-23', '10:30', null, null, null),
  ('Missa', 'missa', 'musica', '2027-06-13', '07:00', null, null, null),
  ('Reunião do Ministério Em Espírito e em Verdade', 'reuniao', 'membros', '2027-06-13', '08:30', null, null, null),
  ('Missa', 'missa', 'musica', '2027-06-13', '19:00', null, null, null),
  ('Missa', 'missa', 'musica', '2027-06-27', '07:00', null, null, null),
  ('Missa', 'missa', 'musica', '2027-06-27', '10:30', null, null, null),
  ('Missa', 'missa', 'musica', '2027-07-11', '07:00', null, null, null),
  ('Reunião do Ministério Em Espírito e em Verdade', 'reuniao', 'membros', '2027-07-11', '08:30', null, null, null),
  ('Missa', 'missa', 'musica', '2027-07-11', '19:00', null, null, null),
  ('Missa', 'missa', 'musica', '2027-07-25', '07:00', null, null, null),
  ('Missa', 'missa', 'musica', '2027-07-25', '10:30', null, null, null),
  ('Missa', 'missa', 'musica', '2027-08-22', '07:00', null, null, null),
  ('Missa', 'missa', 'musica', '2027-08-22', '10:30', null, null, null),
  ('Missa', 'missa', 'musica', '2027-09-12', '07:00', null, null, null),
  ('Reunião do Ministério Em Espírito e em Verdade', 'reuniao', 'membros', '2027-09-12', '08:30', null, null, null),
  ('Missa', 'missa', 'musica', '2027-09-12', '19:00', null, null, null),
  ('Missa', 'missa', 'musica', '2027-09-26', '07:00', null, null, null),
  ('Missa', 'missa', 'musica', '2027-09-26', '10:30', null, null, null),
  ('Missa', 'missa', 'musica', '2027-10-10', '07:00', null, null, null),
  ('Reunião do Ministério Em Espírito e em Verdade', 'reuniao', 'membros', '2027-10-10', '08:30', null, null, null),
  ('Missa', 'missa', 'musica', '2027-10-10', '19:00', null, null, null),
  ('Missa', 'missa', 'musica', '2027-10-24', '07:00', null, null, null),
  ('Missa', 'missa', 'musica', '2027-10-24', '10:30', null, null, null),
  ('Missa', 'missa', 'musica', '2027-11-14', '07:00', null, null, null),
  ('Reunião do Ministério Em Espírito e em Verdade', 'reuniao', 'membros', '2027-11-14', '08:30', null, null, null),
  ('Missa', 'missa', 'musica', '2027-11-14', '19:00', null, null, null),
  ('Missa', 'missa', 'musica', '2027-11-28', '07:00', null, null, null),
  ('Missa', 'missa', 'musica', '2027-11-28', '10:30', null, null, null),
  ('Missa', 'missa', 'musica', '2027-12-12', '07:00', null, null, null),
  ('Reunião do Ministério Em Espírito e em Verdade', 'reuniao', 'membros', '2027-12-12', '08:30', null, null, null),
  ('Missa', 'missa', 'musica', '2027-12-12', '19:00', null, null, null),
  ('Missa', 'missa', 'musica', '2027-12-26', '07:00', null, null, null),
  ('Missa', 'missa', 'musica', '2027-12-26', '10:30', null, null, null);

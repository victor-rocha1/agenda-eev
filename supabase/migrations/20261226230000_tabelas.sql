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
